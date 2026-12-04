import { getActiveDemoRole, getDemoRoleLabel } from '@/app/auth/demoRole';
import { Dialog } from '@/components/ui';
import { useAssistantPanelStore } from '@/stores/assistantPanelStore';
import { AssistantContainer } from '../containers/AssistantContainer';

/**
 * Persistent assistant side panel available from any screen (MASTER FR-020),
 * on the shared drawer Dialog. The conversation mounts only while open and
 * continues the same session as the /assistant page.
 */
export function AssistantPanel() {
  const isOpen = useAssistantPanelStore((state) => state.isOpen);
  const close = useAssistantPanelStore((state) => state.close);

  return (
    <Dialog
      open={isOpen}
      onClose={close}
      variant='drawer'
      title='Tia'
      description={`Answering as ${getDemoRoleLabel(getActiveDemoRole())}`}
      bodyClassName='flex min-h-0 flex-col py-4'
    >
      <AssistantContainer className='h-full min-h-0 flex-1' />
    </Dialog>
  );
}
