import { screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ProjectHeader } from './ProjectHeader';
import { renderAsRole, type RoleKey } from '../test-utils';
import type { Project, ProjectStatus } from '../types';
import { projectsService } from '@/services/projectsService';

const PROJECT_ID = '33333333-3333-3333-3333-333333333333';

function makeProject(status: ProjectStatus): Project {
  return {
    id: PROJECT_ID,
    organization_id: 'o1',
    name: 'Project Helios',
    description: null,
    business_objective: null,
    priority: 'high',
    status,
    manager_id: null,
    start_date: '2026-10-01T00:00:00Z',
    target_end_date: '2026-12-31T00:00:00Z',
    ticket_provider: 'native',
    expected_team_size: null,
    version: 1,
    created_at: '2026-09-01T00:00:00Z',
    updated_at: '2026-09-01T00:00:00Z',
  };
}

async function renderHeader(role: RoleKey, status: ProjectStatus = 'active') {
  vi.spyOn(projectsService, 'get').mockResolvedValue(makeProject(status));
  renderAsRole(<ProjectHeader projectId={PROJECT_ID} section='overview' />, role);
  await screen.findByRole('heading', { level: 1, name: 'Project Helios' });
}

describe('ProjectHeader', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the project name as the h1 with status and meta', async () => {
    await renderHeader('project_manager');
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(
      screen.getByText('Oct 1 – Dec 31, 2026 · High priority'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute(
      'href',
      '/projects',
    );
    await waitFor(() =>
      expect(document.title).toBe('Overview · Project Helios · TACT AI'),
    );
  });

  it.each([
    ['project_manager', true],
    ['organization_admin', true],
    ['team_member', true],
    ['resource_manager', false],
    ['executive_viewer', false],
  ] as const)('View tickets link for %s: %s', async (role, visible) => {
    await renderHeader(role);
    const link = screen.queryByRole('link', { name: 'View tickets' });
    if (visible) {
      expect(link).toHaveAttribute('href', `/tickets?project=${PROJECT_ID}`);
    } else {
      expect(link).not.toBeInTheDocument();
    }
  });

  it('offers Build team as the next step while staffing', async () => {
    await renderHeader('project_manager', 'staffing');
    expect(screen.getByRole('link', { name: 'Build team' })).toHaveAttribute(
      'href',
      `/projects/${PROJECT_ID}/team-builder`,
    );
  });

  it('does not offer Build team to roles without team.recommend', async () => {
    await renderHeader('team_member', 'staffing');
    expect(
      screen.queryByRole('link', { name: 'Build team' }),
    ).not.toBeInTheDocument();
  });

  it('puts Close project behind the More menu for roles that can close', async () => {
    await renderHeader('project_manager');
    expect(
      screen.getByRole('button', { name: 'More actions for Project Helios' }),
    ).toBeInTheDocument();
  });

  it('has no More menu for roles that cannot close projects', async () => {
    await renderHeader('executive_viewer');
    expect(
      screen.queryByRole('button', { name: /more actions/i }),
    ).not.toBeInTheDocument();
  });
});
