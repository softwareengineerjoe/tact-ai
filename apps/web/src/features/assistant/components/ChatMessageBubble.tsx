import { AlertTriangleIcon } from '@/components/icons';
import type { ChatMessage } from '@/features/assistant/types';
import { AssistantAvatar } from './AssistantAvatar';
import { RichText } from './RichText';

interface ChatMessageBubbleProps {
  message: ChatMessage;
  /** While true, show a blinking caret and hide the (not-yet-final) metadata. */
  isStreaming?: boolean;
}

/**
 * Presentational message. User: right-aligned soft-green bubble. Assistant: a
 * small avatar and plain text on the page, with sources under a hairline.
 */
export function ChatMessageBubble({
  message,
  isStreaming = false,
}: ChatMessageBubbleProps) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className='flex justify-end' data-testid='chat-message-user'>
        <div className='max-w-[80%] rounded-lg rounded-br-sm bg-primary-subtle px-4 py-2.5 text-body-lg text-fg'>
          <span className='sr-only'>You: </span>
          <p className='whitespace-pre-wrap'>{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className='flex items-start gap-3' data-testid='chat-message-assistant'>
      <AssistantAvatar size={24} className='mt-0.5' />
      <div className='min-w-0 flex-1 text-body-lg text-fg-body'>
        <span className='sr-only'>Tia: </span>
        {isStreaming ? (
          <p className='whitespace-pre-wrap'>
            {message.content}
            <TypingDots />
          </p>
        ) : (
          <RichText content={message.content} />
        )}
        {!isStreaming ? <AssistantMeta message={message} /> : null}
      </div>
    </div>
  );
}

/** Three softly bouncing dots shown inline while the assistant is still typing. */
export function TypingDots() {
  return (
    <span className='ml-1 inline-flex items-center gap-0.5 align-middle' aria-hidden>
      <span className='h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]' />
      <span className='h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]' />
      <span className='h-1.5 w-1.5 animate-bounce rounded-full bg-primary' />
    </span>
  );
}

function AssistantMeta({ message }: { message: ChatMessage }) {
  const hasCitations = message.citations.length > 0;
  const hasWarnings = (message.warnings?.length ?? 0) > 0;

  if (
    !hasCitations &&
    !hasWarnings &&
    !message.reasoning_summary &&
    !message.suggested_next_action &&
    !message.model_version
  ) {
    return null;
  }

  return (
    <div className='mt-3 space-y-1 border-t border-border pt-2 text-caption font-normal text-fg-muted'>
      {message.reasoning_summary ? (
        <p>
          <span className='font-medium'>Reasoning:</span>{' '}
          {message.reasoning_summary}
        </p>
      ) : null}

      {hasCitations ? (
        <p>
          <span className='font-medium'>Sources:</span>{' '}
          {message.citations.map((c) => c.label).join(', ')}
        </p>
      ) : null}

      {message.suggested_next_action ? (
        <p>
          <span className='font-medium'>Next:</span>{' '}
          {message.suggested_next_action}
        </p>
      ) : null}

      {hasWarnings ? (
        <ul className='space-y-1 text-warning'>
          {message.warnings?.map((warning) => (
            <li key={warning} className='flex items-start gap-1.5'>
              <AlertTriangleIcon className='mt-px h-4 w-4' />
              <span>{warning}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {message.model_version ? (
        <p className='text-fg-muted'>Model: {message.model_version}</p>
      ) : null}
    </div>
  );
}
