import { Tabs, type TabItem } from '@/components/ui/Tabs';
import { useHasPermission } from '@/hooks/usePermissions';

import { PROJECT_SECTIONS } from './projectSections';

interface ProjectTabsProps {
  projectId: string;
}

/**
 * Sub-navigation shared by every project page. Each tab is a real route and is
 * only shown when the role holds its permission (route guards still apply).
 */
export function ProjectTabs({ projectId }: ProjectTabsProps) {
  const has = useHasPermission();
  const items: TabItem[] = PROJECT_SECTIONS.map((section) => ({
    to: `/projects/${projectId}${section.path}`,
    label: section.label,
    end: section.key === 'overview',
    hidden: section.permission ? !has(section.permission) : false,
  }));
  return (
    <div data-tour='project-tabs'>
      <Tabs items={items} aria-label='Project sections' />
    </div>
  );
}
