import { describe, expect, it } from 'vitest';

import { ROLE_PERMISSIONS } from '@/app/rolePermissions';

import { buildTourSteps, type TourProjects } from './steps';

const ROLES = Object.keys(ROLE_PERMISSIONS);
const PROJECTS: TourProjects = { staffingId: 'atlas-1', activeId: 'helios-2' };

/** Steps as the caller sees them: Tia is dropped without `assistant.use`. */
function visibleSteps(role: string, projects?: TourProjects) {
  const permissions = ROLE_PERMISSIONS[role] ?? [];
  return buildTourSteps(role, 'Role', projects).filter(
    (step) => !step.permission || permissions.includes(step.permission),
  );
}

/** Every app source file (not tests) as raw text, for the data-tour scan. */
const SOURCES = import.meta.glob(['/src/**/*.tsx', '!/src/**/*.test.tsx'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

describe('tour steps', () => {
  it.each(ROLES)('builds 4 to 6 complete steps for %s', (role) => {
    for (const projects of [PROJECTS, undefined]) {
      const steps = visibleSteps(role, projects);
      expect(steps.length).toBeGreaterThanOrEqual(4);
      expect(steps.length).toBeLessThanOrEqual(6);
      expect(steps[0]?.id).toBe('intro');
      for (const step of steps) {
        expect(step.title.trim()).not.toBe('');
        expect(step.body.trim()).not.toBe('');
      }
    }
  });

  it.each(ROLES)('keeps the step count the same with or without projects (%s)', (role) => {
    expect(buildTourSteps(role, 'Role', PROJECTS).length).toBe(
      buildTourSteps(role, 'Role').length,
    );
  });

  it.each(ROLES)('avoids permission jargon in copy for %s', (role) => {
    for (const step of buildTourSteps(role, 'Role', PROJECTS)) {
      expect(`${step.title} ${step.body}`).not.toMatch(
        /your role can|only what your role|cannot/i,
      );
    }
  });

  it('resolves deep routes with a project id', () => {
    const team = buildTourSteps('project_manager', 'PM', PROJECTS).find(
      (s) => s.id === 'team',
    );
    expect(team?.route).toBe('/projects/atlas-1/team-builder');
    expect(team?.target).toBe('team-builder-roles');

    const hub = buildTourSteps('project_manager', 'PM', PROJECTS).find(
      (s) => s.id === 'project-hub',
    );
    expect(hub?.route).toBe('/projects/helios-2/feedback');

    const report = buildTourSteps('executive_viewer', 'Exec', PROJECTS).find(
      (s) => s.id === 'report',
    );
    expect(report?.route).toBe('/projects/helios-2/reports');
    expect(report?.target).toBe('project-report');
  });

  it('falls back to the Projects list and softer copy without a project', () => {
    const report = buildTourSteps('executive_viewer', 'Exec').find(
      (s) => s.id === 'report',
    );
    expect(report?.route).toBe('/projects');
    expect(report?.target).toBe('nav:/projects');
    expect(report?.body).toMatch(/^Open a project/);

    const team = buildTourSteps('resource_manager', 'RM').find((s) => s.id === 'team');
    expect(team?.route).toBe('/projects');
    expect(team?.body).toMatch(/^Open a project/);
  });

  it('uses any project when the preferred kind is missing', () => {
    const team = buildTourSteps('organization_admin', 'Admin', {
      staffingId: null,
      activeId: 'helios-2',
    }).find((s) => s.id === 'team');
    expect(team?.route).toBe('/projects/helios-2/team-builder');
  });

  it.each(ROLES)('drops the Tia step without assistant.use (%s)', (role) => {
    const without = buildTourSteps(role, 'Role', PROJECTS).filter(
      (step) => !step.permission || ROLE_PERMISSIONS[role]?.includes(step.permission),
    );
    expect(without.some((s) => s.id === 'assistant')).toBe(
      ROLE_PERMISSIONS[role]?.includes('assistant.use') ?? false,
    );
    const stripped = buildTourSteps(role, 'Role', PROJECTS).filter(
      (step) => !step.permission || step.permission !== 'assistant.use',
    );
    expect(stripped.some((s) => s.id === 'assistant')).toBe(false);
  });

  it('never routes the Tia step to the assistant page', () => {
    for (const role of ROLES) {
      const tia = buildTourSteps(role, 'Role', PROJECTS).find((s) => s.id === 'assistant');
      expect(tia?.route).toBeUndefined();
      expect(tia?.target).toBe('assistant-button');
    }
  });

  it('only targets data-tour values that exist in the app', () => {
    expect(Object.keys(SOURCES).length).toBeGreaterThan(50);
    const source = Object.values(SOURCES).join('\n');
    const targets = new Set<string>();
    for (const role of ROLES) {
      for (const projects of [PROJECTS, undefined]) {
        for (const step of buildTourSteps(role, 'Role', projects)) {
          if (step.target) targets.add(step.target);
        }
      }
    }
    for (const target of targets) {
      // Sidebar links are generated as `nav:${item.to}`.
      if (target.startsWith('nav:')) {
        expect(source).toContain('data-tour={`nav:${item.to}`}');
        continue;
      }
      expect(source, `missing data-tour="${target}"`).toMatch(
        new RegExp(`data-tour=(?:'|"|\\{')${target}(?:'|"|'\\})`),
      );
    }
  });
});
