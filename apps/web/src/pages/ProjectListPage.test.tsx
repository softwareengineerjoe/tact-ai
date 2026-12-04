import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ProjectListPage } from '@/pages/ProjectListPage';
import { renderAsRole, type RoleKey } from '@/features/projects/test-utils';
import { projectsService } from '@/services/projectsService';

function stubProjects(items: unknown[] = []) {
  return vi.spyOn(projectsService, 'list').mockResolvedValue({
    items,
    total: items.length,
    page: 1,
    page_size: 20,
  } as never);
}

describe('ProjectListPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['project_manager', 'Create, staff, and track projects.'],
    ['organization_admin', 'Create, staff, and track projects.'],
    ['resource_manager', 'Projects you can see.'],
    ['executive_viewer', 'Projects you can see.'],
    ['team_member', "Projects you're assigned to."],
  ] as const)('subtitle for %s', async (role: RoleKey, subtitle) => {
    stubProjects();
    renderAsRole(<ProjectListPage />, role);
    expect(await screen.findByText(subtitle)).toBeInTheDocument();
    expect(
      screen.queryByText(/Create, staff, and track your organization/),
    ).not.toBeInTheDocument();
  });

  it('tells an unassigned Team Member they have no projects yet', async () => {
    stubProjects();
    renderAsRole(<ProjectListPage />, 'team_member');
    expect(
      await screen.findByText("You're not assigned to any projects yet"),
    ).toBeInTheDocument();
  });

  it('shows New project only to roles that can create', async () => {
    stubProjects();
    const { unmount } = renderAsRole(<ProjectListPage />, 'project_manager');
    expect(
      await screen.findByRole('link', { name: 'New project' }),
    ).toHaveAttribute('href', '/projects/new');
    unmount();

    renderAsRole(<ProjectListPage />, 'executive_viewer');
    await screen.findByRole('heading', { level: 1, name: 'Projects' });
    expect(
      screen.queryByRole('link', { name: 'New project' }),
    ).not.toBeInTheDocument();
  });

  it('keeps the search box mounted and offers to clear a search with no results', async () => {
    const user = userEvent.setup();
    const spy = stubProjects();
    renderAsRole(<ProjectListPage />, 'project_manager');
    const search = await screen.findByRole('searchbox', {
      name: 'Search projects',
    });
    await user.type(search, 'zzz');
    expect(
      await screen.findByText(/No projects match/, undefined, { timeout: 2000 }),
    ).toBeInTheDocument();
    expect(spy).toHaveBeenLastCalledWith({ search: 'zzz' }, expect.anything());
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByRole('searchbox', { name: 'Search projects' })).toHaveValue('');
  });
});
