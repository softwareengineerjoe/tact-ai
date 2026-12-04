import { afterEach, describe, expect, it, vi } from 'vitest';

import { assistantService } from '@/services/assistantService';
import { API_BASE } from '@/services/httpClient';

const MESSAGE = {
  id: '11111111-1111-4111-8111-111111111111',
  role: 'assistant',
  content: 'Hello there',
  citations: [],
  created_at: '2026-09-05T08:00:00.000Z',
};

function sse(...frames: string[]): Response {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const frame of frames) controller.enqueue(encoder.encode(frame));
      controller.close();
    },
  });
  return new Response(body, { status: 200 });
}

function handlers() {
  return { onToken: vi.fn(), onDone: vi.fn(), onError: vi.fn() };
}

afterEach(() => vi.unstubAllGlobals());

describe('assistantService.streamMessage', () => {
  it('posts to the API_BASE origin and reports tokens then the final message', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      sse(
        'event: token\ndata: {"text":"Hello"}\n\n',
        'event: token\ndata: {"text":" there"}\n\n',
        `event: done\ndata: ${JSON.stringify(MESSAGE)}\n\n`,
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    const h = handlers();

    await assistantService.streamMessage('abc', 'hi', h);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `${API_BASE}/assistant/sessions/abc/messages/stream`,
    );
    expect(h.onToken).toHaveBeenCalledTimes(2);
    expect(h.onDone).toHaveBeenCalledOnce();
    expect(h.onError).not.toHaveBeenCalled();
  });

  it('reports an error (and does not throw) when fetch rejects', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    const h = handlers();

    await expect(assistantService.streamMessage('abc', 'hi', h)).resolves.toBeUndefined();

    expect(h.onError).toHaveBeenCalledOnce();
  });

  it('stays silent when the request is aborted', async () => {
    const abort = new DOMException('Aborted', 'AbortError');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abort));
    const h = handlers();

    await assistantService.streamMessage('abc', 'hi', h);

    expect(h.onError).not.toHaveBeenCalled();
    expect(h.onDone).not.toHaveBeenCalled();
  });

  it('reports an error when the stream ends without a done frame', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(sse('event: token\ndata: {"text":"Hel"}\n\n')),
    );
    const h = handlers();

    await assistantService.streamMessage('abc', 'hi', h);

    expect(h.onError).toHaveBeenCalledOnce();
    expect(h.onDone).not.toHaveBeenCalled();
  });

  it('reports an error on a non-OK response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('no', { status: 500 })));
    const h = handlers();

    await assistantService.streamMessage('abc', 'hi', h);

    expect(h.onError).toHaveBeenCalledOnce();
  });
});
