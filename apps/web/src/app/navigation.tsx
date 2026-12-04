import type { ComponentType, SVGProps } from 'react';

import {
  BellIcon,
  DashboardIcon,
  InfoIcon,
  PeopleIcon,
  ProjectsIcon,
  SparklesIcon,
  TicketIcon,
  UploadIcon,
  UserIcon,
} from '@/components/icons';
import type { Permission } from '@/types/permissions';

export interface NavItem {
  to: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  permission?: Permission;
  /** Only for sessions that act as an employee (the demo Team Member). */
  requiresEmployee?: boolean;
  /** Short hint shown in the command palette. */
  hint?: string;
}

/**
 * Single source of truth for the sidebar's work list (also feeds the command
 * palette). Filtered by permission at render time, in this order:
 * Dashboard, My work (sessions with an employee identity), Projects,
 * People, Tickets, Assistant.
 *
 * To add an item, append/insert one entry here; the shell, palette, and tests
 * pick it up. Reference pages live in `ABOUT_ITEM`; notifications are the
 * top-bar bell.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: DashboardIcon,
    permission: 'reports.view',
    hint: 'What needs attention across projects',
  },
  {
    to: '/my-work',
    label: 'My work',
    icon: UserIcon,
    requiresEmployee: true,
    hint: 'Your tickets, projects, and feedback',
  },
  {
    to: '/projects',
    label: 'Projects',
    icon: ProjectsIcon,
    permission: 'projects.view',
    hint: 'Create, staff, and track projects',
  },
  {
    to: '/people',
    label: 'People',
    icon: PeopleIcon,
    permission: 'people.view',
    hint: 'Employee directory and availability',
  },
  {
    to: '/tickets',
    label: 'Tickets',
    icon: TicketIcon,
    permission: 'tickets.view',
    hint: 'Work across your projects',
  },
  {
    to: '/assistant',
    label: 'Assistant',
    icon: SparklesIcon,
    permission: 'assistant.use',
    hint: 'Ask Tia about projects, people, and tickets',
  },
];

/** Pinned at the bottom of the sidebar; open to every role. */
export const ABOUT_ITEM: NavItem = {
  to: '/about',
  label: 'About this demo',
  icon: InfoIcon,
  hint: 'The five roles and how the system works',
};

/** Destinations reachable from the command palette but not the sidebar list. */
export const PALETTE_EXTRA_ITEMS: readonly NavItem[] = [
  {
    to: '/notifications',
    label: 'Notifications',
    icon: BellIcon,
    hint: 'Alerts about your work',
  },
  {
    to: '/imports',
    label: 'Import people',
    icon: UploadIcon,
    permission: 'people.edit',
    hint: 'Bulk-load employees from CSV',
  },
  ABOUT_ITEM,
];

/** Where a role starts: the first of these its permissions allow. */
export const LANDING_ORDER: ReadonlyArray<{
  to: string;
  permission?: Permission;
  requiresEmployee?: boolean;
}> = [
  { to: '/dashboard', permission: 'reports.view' },
  { to: '/my-work', requiresEmployee: true },
  { to: '/tickets', permission: 'tickets.view' },
  { to: '/projects', permission: 'projects.view' },
  { to: '/assistant', permission: 'assistant.use' },
  { to: '/notifications' },
];

/** The role's home route given a permission check (and whether it is an employee). */
export function getLandingPath(
  hasPermission: (permission: Permission) => boolean,
  hasEmployee = false,
): string {
  const target = LANDING_ORDER.find(
    (entry) =>
      (!entry.permission || hasPermission(entry.permission)) &&
      (!entry.requiresEmployee || hasEmployee),
  );
  return target?.to ?? '/notifications';
}

/** Nav items the role may open, in display order. */
export function getVisibleNavItems(
  hasPermission: (permission: Permission) => boolean,
  hasEmployee = false,
): NavItem[] {
  return NAV_ITEMS.filter(
    (item) =>
      (!item.permission || hasPermission(item.permission)) &&
      (!item.requiresEmployee || hasEmployee),
  );
}
