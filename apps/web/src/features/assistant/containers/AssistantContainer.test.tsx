import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SessionContext, type Session } from '@/app/auth/useSession';
import { setActiveDemoRole } from '@/app/auth/demoRole';
import { assistantService } from '@/services/assistantService';
import { useAssistantPanelStore } from '@/stores/assistantPanelStore';
import { AssistantContainer } from './AssistantContainer';

vi.mock('@/components/shared', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/components/shared')>()),
  toast: { error: vi.fn(), success: vi.fn(), warning: vi.fn() },
}));

const SESSION: Session = {
  userId: 'u1',
  organizationId: 'o1',
  roles: ['project_manager'],
  permissions: ['projects.view', 'tickets.view', 'assistant.use'],
};

const SESSION_ID = '22222222-2222-4222-8222-222222222222';
const MESSAGE = {
  id: '11111111-1111-4111-8111-111111111111',
  role: 'assistant' as const,
  content: 'Two projects are active.',
  citations: [],
  created_at: '2026-09-05T08:00:00.000Z',
};

function renderContainer() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SessionContext.Provider value={SESSION}>
        <MemoryRouter>
          <AssistantContainer className='h-96' />
        </MemoryRouter>
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  setActiveDemoRole('project_manager');
  useAssistantPanelStore.setState({
    sessionId: null,
    sessionRole: null,
    isOpen: false,
    hasConversation: false,
    suggestionsCollapsed: false,
  });
});

describe('AssistantContainer', () => {
  it('does not create a session on mount', () => {
    const create = vi.spyOn(assistantService, 'createSession');
    renderContainer();
    expect(create).not.toHaveBeenCalled();
    expect(screen.getByText(/Hi, I.m Tia/)).toBeInTheDocument();
  });

  it('creates the session on first send, stores it, and reuses it', async () => {
    const create = vi.spyOn(assistantService, 'createSession').mockResolvedValue({
      id: SESSION_ID,
      title: 'Chat',
      created_at: '2026-09-05T08:00:00.000Z',
    });
    const stream = vi
      .spyOn(assistantService, 'streamMessage')
      .mockImplementation(async (_id, _content, h) => {
        h.onToken('Two projects');
        h.onDone(MESSAGE);
      });
    renderContainer();

    await userEvent.type(screen.getByLabelText(/Ask Tia about/), 'Which are active?{Enter}');
    await waitFor(() => expect(screen.getByText('Two projects are active.')).toBeInTheDocument());
    expect(create).toHaveBeenCalledOnce();
    expect(useAssistantPanelStore.getState().sessionId).toBe(SESSION_ID);

    await userEvent.type(screen.getByLabelText(/Ask Tia about/), 'And blocked?{Enter}');
    await waitFor(() => expect(stream).toHaveBeenCalledTimes(2));
    expect(create).toHaveBeenCalledOnce();
    expect(stream.mock.calls[1]?.[0]).toBe(SESSION_ID);
  });

  it('re-enables sending after a stream that ends without done', async () => {
    useAssistantPanelStore.setState({ sessionId: SESSION_ID, sessionRole: 'project_manager' });
    vi.spyOn(assistantService, 'getSession').mockResolvedValue({
      id: SESSION_ID,
      title: 'Chat',
      created_at: '2026-09-05T08:00:00.000Z',
      messages: [MESSAGE],
    });
    const stream = vi
      .spyOn(assistantService, 'streamMessage')
      .mockImplementation(async (_id, _content, h) => {
        h.onError(new Error('The answer was interrupted.'));
      });
    renderContainer();
    await screen.findByText('Two projects are active.');

    const input = screen.getByLabelText(/Ask Tia about/);
    await userEvent.type(input, 'Hello{Enter}');
    await waitFor(() => expect(stream).toHaveBeenCalledOnce());

    await userEvent.type(input, 'Again');
    expect(screen.getByRole('button', { name: 'Send message' })).toBeEnabled();
    expect(input).toBeEnabled();
  });

  it('ignores a session created under another role', async () => {
    useAssistantPanelStore.setState({ sessionId: SESSION_ID, sessionRole: 'team_member' });
    const get = vi.spyOn(assistantService, 'getSession');
    renderContainer();
    await waitFor(() => expect(useAssistantPanelStore.getState().sessionId).toBeNull());
    expect(get).not.toHaveBeenCalled();
  });

  describe('Start over and suggestions', () => {
    const created = { id: SESSION_ID, title: 'Chat', created_at: '2026-09-05T08:00:00.000Z' };

    it('hides Start over on an empty conversation and shows it after a message', async () => {
      vi.spyOn(assistantService, 'createSession').mockResolvedValue(created);
      vi.spyOn(assistantService, 'streamMessage').mockImplementation(async (_i, _c, h) => {
        h.onDone(MESSAGE);
      });
      renderContainer();
      expect(screen.queryByRole('button', { name: 'Start over' })).not.toBeInTheDocument();
      await userEvent.type(screen.getByLabelText(/Ask Tia about/), 'Hi{Enter}');
      expect(await screen.findByRole('button', { name: 'Start over' })).toBeInTheDocument();
    });

    it('clears the session, aborts the stream, shows the welcome cards and focuses the composer', async () => {
      vi.spyOn(assistantService, 'createSession').mockResolvedValue(created);
      let signal: AbortSignal | undefined;
      vi.spyOn(assistantService, 'streamMessage').mockImplementation(async (_i, _c, h) => {
        signal = h.signal;
        h.onToken('Working');
        await new Promise(() => {});
      });
      renderContainer();
      await userEvent.type(screen.getByLabelText(/Ask Tia about/), 'Hi{Enter}');
      await userEvent.click(await screen.findByRole('button', { name: 'Start over' }));

      expect(signal?.aborted).toBe(true);
      expect(useAssistantPanelStore.getState().sessionId).toBeNull();
      expect(screen.getByText(/Hi, I.m Tia/)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Active projects/ })).toBeInTheDocument();
      expect(screen.getByLabelText(/Ask Tia about/)).toHaveFocus();
      expect(screen.getByRole('status')).toHaveTextContent('Started a new chat');
      expect(screen.queryByRole('button', { name: 'Start over' })).not.toBeInTheDocument();
    });

    it('sends a suggestion chip into the current session and remembers collapsing', async () => {
      const create = vi.spyOn(assistantService, 'createSession').mockResolvedValue(created);
      const stream = vi.spyOn(assistantService, 'streamMessage').mockImplementation(async (_i, _c, h) => {
        h.onDone(MESSAGE);
      });
      renderContainer();
      await userEvent.type(screen.getByLabelText(/Ask Tia about/), 'Hi{Enter}');
      await screen.findByText('Two projects are active.');

      await userEvent.click(screen.getByRole('button', { name: 'Active projects' }));
      await waitFor(() => expect(stream).toHaveBeenCalledTimes(2));
      expect(create).toHaveBeenCalledOnce();
      expect(stream.mock.calls[1]?.[0]).toBe(SESSION_ID);
      expect(stream.mock.calls[1]?.[1]).toBe('Which projects are currently active?');

      await userEvent.click(screen.getByRole('button', { name: 'Suggestions' }));
      expect(useAssistantPanelStore.getState().suggestionsCollapsed).toBe(true);
      expect(screen.queryByRole('button', { name: 'Active projects' })).not.toBeInTheDocument();
    });

    it('starts over with Esc twice in the message box; one Esc only shows a hint', async () => {
      vi.spyOn(assistantService, 'createSession').mockResolvedValue(created);
      vi.spyOn(assistantService, 'streamMessage').mockImplementation(async (_i, _c, h) => {
        h.onDone(MESSAGE);
      });
      renderContainer();
      const input = screen.getByLabelText(/Ask Tia about/);
      await userEvent.type(input, 'Hi{Enter}');
      await screen.findByText('Two projects are active.');

      await userEvent.type(input, '{Escape}');
      expect(screen.getByText('Press Esc again to start over')).toBeInTheDocument();
      expect(screen.getByText('Two projects are active.')).toBeInTheDocument();

      await userEvent.type(input, '{Escape}');
      expect(useAssistantPanelStore.getState().sessionId).toBeNull();
      expect(screen.getByText(/Hi, I.m Tia/)).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Start over' })).not.toBeInTheDocument();
    });

    it('places Start over in the suggestions block', async () => {
      vi.spyOn(assistantService, 'createSession').mockResolvedValue(created);
      vi.spyOn(assistantService, 'streamMessage').mockImplementation(async (_i, _c, h) => {
        h.onDone(MESSAGE);
      });
      renderContainer();
      await userEvent.type(screen.getByLabelText(/Ask Tia about/), 'Hi{Enter}');
      const startOver = await screen.findByRole('button', { name: 'Start over' });
      const bar = startOver.closest('[data-suggestion-bar]');
      expect(bar).toContainElement(screen.getByRole('button', { name: 'Suggestions' }));
      expect(bar).toContainElement(screen.getByRole('button', { name: 'Active projects' }));
    });
  });
});
