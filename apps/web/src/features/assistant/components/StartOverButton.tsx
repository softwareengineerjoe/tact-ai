import { RotateCcwIcon } from '@/components/icons';
import { Button } from '@/components/ui';
import { useAssistantPanelStore } from '@/stores/assistantPanelStore';

/**
 * "Start over": forgets the active session and resets every mounted
 * conversation (page and side panel share the store). Renders nothing until
 * the conversation has at least one message. No confirmation: nothing is
 * deleted, the old session simply stops being the active one. Keyboard
 * shortcut: Esc twice in the message box (see ChatComposer).
 */
export function StartOverButton() {
  const hasConversation = useAssistantPanelStore((s) => s.hasConversation);
  const startNewChat = useAssistantPanelStore((s) => s.startNewChat);
  if (!hasConversation) return null;
  return (
    <Button
      variant='ghost'
      size='sm'
      icon={<RotateCcwIcon className='h-4 w-4' />}
      title='Start over (Esc twice)'
      aria-keyshortcuts='Escape Escape'
      onClick={startNewChat}
    >
      Start over
    </Button>
  );
}
