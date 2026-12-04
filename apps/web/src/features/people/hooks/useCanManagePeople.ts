import { useHasPermission } from '@/hooks/usePermissions';

/** True when the caller can manage at least one thing about a person. */
export function useCanManagePeople(): boolean {
  const has = useHasPermission();
  return (
    has('people.edit') || has('people.skills.manage') || has('people.availability.manage')
  );
}
