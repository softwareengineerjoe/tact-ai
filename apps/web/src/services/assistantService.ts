import { API_BASE, demoRoleHeaders, request } from '@/services/httpClient';
import {
  ChatMessageSchema,
  ChatSessionDetailSchema,
  ChatSessionSchema,
} from '@/features/assistant/schemas';
import type { ChatMessage } from '@/features/assistant/types';

interface StreamHandlers {
  /** Called for each streamed text chunk as it arrives. */
  onToken: (text: string) => void;
  /** Called once with the final persisted message (citations, meta, etc.). */
  onDone: (message: ChatMessage) => void;
  onError: (error: Error) => void;
  signal?: AbortSignal;
}

export const assistantService = {
  createSession: (title?: string) =>
    request('/assistant/sessions', ChatSessionSchema, {
      method: 'POST',
      body: JSON.stringify({ title: title ?? null }),
    }),

  getSession: (sessionId: string, signal?: AbortSignal) =>
    request(`/assistant/sessions/${sessionId}`, ChatSessionDetailSchema, {
      signal,
    }),

  /**
   * Send a message and receive the reply as a Server-Sent Events stream so the
   * UI renders it progressively (MASTER 23, FR-020). Never rejects: every
   * failure (transport error, bad status, stream ending without a `done`
   * frame) is reported through `onError`; an abort is silent.
   */
  async streamMessage(
    sessionId: string,
    content: string,
    handlers: StreamHandlers,
  ): Promise<void> {
    let finished = false;
    const wrapped: StreamHandlers = {
      ...handlers,
      onDone: (message) => {
        finished = true;
        handlers.onDone(message);
      },
    };

    try {
      const response = await fetch(
        `${API_BASE}/assistant/sessions/${sessionId}/messages/stream`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Correlation-Id': crypto.randomUUID(),
            'Idempotency-Key': crypto.randomUUID(),
            ...demoRoleHeaders(),
          },
          body: JSON.stringify({ content }),
          signal: handlers.signal,
        },
      );

      if (!response.ok || response.body === null) {
        handlers.onError(new Error(UNAVAILABLE));
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      // Parse SSE frames (separated by a blank line) as they arrive.
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let separator = buffer.indexOf('\n\n');
        while (separator !== -1) {
          const frame = buffer.slice(0, separator);
          buffer = buffer.slice(separator + 2);
          dispatchFrame(frame, wrapped);
          separator = buffer.indexOf('\n\n');
        }
      }
      if (buffer.trim() !== '') dispatchFrame(buffer, wrapped);

      if (!finished) handlers.onError(new Error(INTERRUPTED));
    } catch (error) {
      if (isAbortError(error) || handlers.signal?.aborted) return;
      handlers.onError(new Error(UNAVAILABLE));
    }
  },
};

const UNAVAILABLE = 'The assistant is unavailable right now.';
const INTERRUPTED = 'The answer was interrupted. Please try again.';

function isAbortError(error: unknown): boolean {
  return (error as { name?: unknown } | null)?.name === 'AbortError';
}

function dispatchFrame(frame: string, handlers: StreamHandlers): void {
  let event = 'message';
  let data = '';
  for (const line of frame.split('\n')) {
    if (line.startsWith('event:')) event = line.slice(6).trim();
    else if (line.startsWith('data:')) data += line.slice(5).trim();
  }
  if (data === '') return;

  try {
    if (event === 'token') {
      const parsed = JSON.parse(data) as { text: string };
      handlers.onToken(parsed.text);
    } else if (event === 'done') {
      handlers.onDone(ChatMessageSchema.parse(JSON.parse(data)));
    }
  } catch {
    // Ignore malformed frames; the done event carries the authoritative reply.
  }
}
