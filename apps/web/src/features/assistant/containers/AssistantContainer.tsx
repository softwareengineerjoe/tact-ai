import { Fragment, useEffect, useRef, useState } from 'react';

import { getActiveDemoRole } from '@/app/auth/demoRole';
import { useHasPermission } from '@/hooks/usePermissions';
import { ErrorState, LoadingState, toast } from '@/components/shared';
import { assistantService } from '@/services/assistantService';
import { useAssistantPanelStore } from '@/stores/assistantPanelStore';
import { cn } from '@/utils/cn';
import type { ChatMessage } from '../types';
import { useAssistantSession } from '../api/useAssistantSession';
import { AssistantAvatar } from '../components/AssistantAvatar';
import { AssistantWelcome } from '../components/AssistantWelcome';
import { ChatComposer } from '../components/ChatComposer';
import { ChatMessageBubble, TypingDots } from '../components/ChatMessageBubble';
import { SuggestionChips } from '../components/SuggestionChips';
import { getSuggestedPrompts } from '../prompts';

interface AssistantContainerProps {
  /** Overrides the outer height/layout so the assistant fits its host. */
  className?: string;
}

/**
 * A locally-tracked turn. The assistant message keeps a stable id from the
 * first token through the final payload, so its bubble updates in place.
 */
interface LocalTurn {
  id: string;
  user: ChatMessage;
  assistant: ChatMessage | null;
  isStreaming: boolean;
}

/** Build a client-side message shell (used for optimistic/streamed bubbles). */
function makeMessage(role: ChatMessage['role'], content: string): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    model_version: null,
    reasoning_summary: null,
    warnings: null,
    suggested_next_action: null,
    citations: [],
    created_at: new Date().toISOString(),
  };
}

/**
 * Owns the assistant conversation: the session is created on the first send
 * (never on mount) and its id lives in the panel store, so the /assistant page
 * and the side panel continue one conversation. Replies stream over SSE
 * (MASTER FR-020).
 */
export function AssistantContainer({ className }: AssistantContainerProps) {
  const storedSessionId = useAssistantPanelStore((s) => s.sessionId);
  const storedSessionRole = useAssistantPanelStore((s) => s.sessionRole);
  const setSession = useAssistantPanelStore((s) => s.setSession);
  const clearSession = useAssistantPanelStore((s) => s.clearSession);
  const setHasConversation = useAssistantPanelStore((s) => s.setHasConversation);
  const newChatToken = useAssistantPanelStore((s) => s.newChatToken);
  const suggestionsCollapsed = useAssistantPanelStore((s) => s.suggestionsCollapsed);
  const setSuggestionsCollapsed = useAssistantPanelStore((s) => s.setSuggestionsCollapsed);
  const startNewChat = useAssistantPanelStore((s) => s.startNewChat);
  const has = useHasPermission();

  const role = getActiveDemoRole();
  // A session belongs to the principal that created it: ignore it after a role switch.
  const sessionId = storedSessionId !== null && storedSessionRole === role ? storedSessionId : '';

  // A session created by this instance has no history to load; its turns are local.
  const [ownedSessionId, setOwnedSessionId] = useState('');
  const session = useAssistantSession(ownedSessionId === sessionId ? '' : sessionId);

  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sendingRef = useRef(false);
  const composerRef = useRef<HTMLDivElement>(null);
  const seenNewChatToken = useRef(newChatToken);
  const [turns, setTurns] = useState<LocalTurn[]>([]);
  const [announcement, setAnnouncement] = useState('');

  const isStreaming = turns.some((turn) => turn.isStreaming);

  useEffect(() => {
    if (storedSessionId !== null && storedSessionRole !== role) clearSession();
  }, [storedSessionId, storedSessionRole, role, clearSession]);

  // The stored session no longer exists (e.g. the demo database was reset).
  useEffect(() => {
    if (session.error?.status === 404) clearSession();
  }, [session.error, clearSession]);

  // Abort any in-flight stream on unmount.
  useEffect(() => () => abortRef.current?.abort(), []);

  const history = session.data?.messages ?? [];
  const hasMessages = history.length > 0 || turns.length > 0;

  // Tell "Start over" (in the suggestions row) whether to show.
  useEffect(() => {
    setHasConversation(hasMessages);
    return () => setHasConversation(false);
  }, [hasMessages, setHasConversation]);

  // "Start over" (button or Esc twice): the store already forgot the
  // session; stop any stream, drop local turns, and put the cursor in the composer.
  useEffect(() => {
    if (seenNewChatToken.current === newChatToken) return;
    seenNewChatToken.current = newChatToken;
    abortRef.current?.abort();
    abortRef.current = null;
    sendingRef.current = false;
    setTurns([]);
    setOwnedSessionId('');
    setAnnouncement('Started a new chat');
    composerRef.current?.querySelector('textarea')?.focus();
  }, [newChatToken]);

  // Keep the newest content in view as messages and stream tokens arrive. The
  // welcome (no messages yet) reads from the top, so short screens see Tia's
  // greeting first.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = history.length === 0 && turns.length === 0 ? 0 : el.scrollHeight;
  }, [history.length, turns]);

  const updateTurn = (turnId: string, update: (turn: LocalTurn) => LocalTurn) =>
    setTurns((prev) => prev.map((turn) => (turn.id === turnId ? update(turn) : turn)));

  const handleSend = async (content: string) => {
    if (sendingRef.current) return;
    sendingRef.current = true;

    const turnId = crypto.randomUUID();
    const assistantId = crypto.randomUUID();
    const controller = new AbortController();
    abortRef.current = controller;

    setTurns((prev) => [
      ...prev,
      { id: turnId, user: makeMessage('user', content), assistant: null, isStreaming: true },
    ]);
    setAnnouncement('Tia is answering.');

    const fail = (message: string) => {
      setTurns((prev) => prev.filter((turn) => turn.id !== turnId));
      setAnnouncement('');
      toast.error(message);
    };

    try {
      let id = sessionId;
      if (id === '') {
        try {
          const created = await assistantService.createSession();
          id = created.id;
          setOwnedSessionId(id);
          setSession(id, role);
        } catch {
          fail('Could not start the conversation. Please try again.');
          return;
        }
      }

      await assistantService.streamMessage(id, content, {
        signal: controller.signal,
        onToken: (text) =>
          updateTurn(turnId, (turn) => ({
            ...turn,
            assistant: {
              ...(turn.assistant ?? makeMessage('assistant', '')),
              id: assistantId,
              content: (turn.assistant?.content ?? '') + text,
            },
          })),
        onDone: (message) => {
          updateTurn(turnId, (turn) => ({
            ...turn,
            assistant: { ...message, id: assistantId },
            isStreaming: false,
          }));
          setAnnouncement(`Tia answered: ${message.content}`);
        },
        onError: (error) => fail(error.message),
      });
    } finally {
      sendingRef.current = false;
      // Whatever happened, never leave a turn marked as streaming.
      updateTurn(turnId, (turn) => (turn.isStreaming ? { ...turn, isStreaming: false } : turn));
    }
  };

  const loadingHistory = sessionId !== '' && ownedSessionId !== sessionId && session.isPending;
  const showWelcome = !hasMessages;

  // Follow-ups: role-filtered prompts not already asked in this conversation.
  const asked = new Set(
    [...history.map((m) => m.content), ...turns.map((t) => t.user.content)],
  );
  const followUps = getSuggestedPrompts(has)
    .filter((p) => !asked.has(p.prompt))
    .slice(0, 3);

  return (
    <div className={cn('flex min-h-0 flex-col gap-4', className ?? 'h-[calc(100dvh-16rem)]')}>
      <div
        ref={scrollRef}
        className='min-h-0 flex-1 overflow-y-auto'
      >
        <div
          role='log'
          aria-live='off'
          aria-label='Conversation with Tia'
          aria-busy={isStreaming}
          className='mx-auto flex min-h-full w-full max-w-[46rem] flex-col justify-center gap-6 py-2'
        >
          {loadingHistory ? (
            <LoadingState label='Loading the conversation' variant='skeleton' rows={3} />
          ) : session.isError ? (
            <ErrorState error={session.error} onRetry={() => void session.refetch()} />
          ) : showWelcome ? (
            <AssistantWelcome onPick={(prompt) => void handleSend(prompt)} />
          ) : (
            <>
              {history.map((message) => (
                <ChatMessageBubble key={message.id} message={message} />
              ))}

              {turns.map((turn) => (
                <Fragment key={turn.id}>
                  <ChatMessageBubble message={turn.user} />
                  {turn.assistant === null ? (
                    <ThinkingIndicator />
                  ) : (
                    <ChatMessageBubble
                      key={turn.assistant.id}
                      message={turn.assistant}
                      isStreaming={turn.isStreaming}
                    />
                  )}
                </Fragment>
              ))}
            </>
          )}
        </div>
      </div>

      {/* One polite announcement per answer, instead of every streamed token. */}
      <p role='status' aria-live='polite' className='sr-only'>
        {announcement}
      </p>

      <div ref={composerRef} className='mx-auto w-full max-w-[46rem] shrink-0'>
        {showWelcome || loadingHistory ? null : (
          <SuggestionChips
            prompts={followUps}
            collapsed={suggestionsCollapsed}
            onToggle={() => setSuggestionsCollapsed(!suggestionsCollapsed)}
            onPick={(prompt) => void handleSend(prompt)}
            disabled={isStreaming}
          />
        )}
        <ChatComposer
          onSend={(content) => void handleSend(content)}
          isSending={isStreaming}
          onStartOver={hasMessages && !loadingHistory ? startNewChat : undefined}
        />
      </div>
    </div>
  );
}

/** "Tia is thinking" row shown until the first token arrives. */
function ThinkingIndicator() {
  return (
    <div className='flex items-center gap-3 text-body text-fg-muted'>
      <AssistantAvatar size={24} state='thinking' />
      <span>
        Tia is thinking
        <TypingDots />
      </span>
    </div>
  );
}
