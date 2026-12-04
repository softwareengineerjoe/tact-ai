import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { setActiveDemoRole } from '@/app/auth/demoRole';
import { RoleProviders } from '@/app/testUtils';
import { useTutorialStore } from '@/stores/tutorialStore';

import { buildTourSteps, withArticle } from '../steps';
import { TourOverlay } from './TourOverlay';

function setup(roleKey = 'project_manager') {
  setActiveDemoRole(roleKey);
  render(
    <RoleProviders roleKey={roleKey}>
      <MemoryRouter>
        <TourOverlay />
      </MemoryRouter>
    </RoleProviders>,
  );
}

const start = (total: number) =>
  act(() => useTutorialStore.getState().start(total));

describe('TourOverlay', () => {
  beforeEach(() => {
    localStorage.clear();
    useTutorialStore.setState({ isActive: false, stepIndex: 0, totalSteps: 0 });
  });
  afterEach(() => localStorage.clear());

  it('Skip tour ends the tour and remembers it was seen', async () => {
    const user = userEvent.setup();
    setup();
    start(5);
    await user.click(await screen.findByRole('button', { name: 'Skip tour' }));
    expect(useTutorialStore.getState().isActive).toBe(false);
    expect(localStorage.getItem('tact-ai.tutorial-done')).toBe('true');
  });

  it('Escape also ends it and remembers', async () => {
    const user = userEvent.setup();
    setup();
    start(5);
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    expect(useTutorialStore.getState().isActive).toBe(false);
    expect(localStorage.getItem('tact-ai.tutorial-done')).toBe('true');
  });

  it('Enter on Back goes back one step (not forward)', async () => {
    const user = userEvent.setup();
    setup();
    start(5);
    await user.click(await screen.findByRole('button', { name: 'Start tour' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(useTutorialStore.getState().stepIndex).toBe(2);

    screen.getByRole('button', { name: 'Back' }).focus();
    await user.keyboard('{Enter}');
    expect(useTutorialStore.getState().stepIndex).toBe(1);
  });

  it('exposes an accessible dialog name', async () => {
    setup('executive_viewer');
    start(5);
    expect(
      await screen.findByRole('dialog', { name: /welcome, executive viewer/i }),
    ).toBeInTheDocument();
  });
});

describe('buildTourSteps', () => {
  it.each([
    'organization_admin',
    'resource_manager',
    'project_manager',
    'executive_viewer',
    'team_member',
  ])('has at most five steps for %s and ends with the role switch', (key) => {
    const steps = buildTourSteps(key, 'Role');
    expect(steps.length).toBeLessThanOrEqual(5);
    expect(steps[0]?.id).toBe('intro');
    expect(steps[steps.length - 1]?.id).toBe('switch-role');
  });

  it('uses the right article', () => {
    expect(withArticle('Executive Viewer')).toBe('an Executive Viewer');
    expect(withArticle('Organization Administrator')).toBe(
      'an Organization Administrator',
    );
    expect(withArticle('Project Manager')).toBe('a Project Manager');
    expect(buildTourSteps('executive_viewer', 'Executive Viewer')[0]?.body).toMatch(
      /^As an Executive Viewer,/,
    );
  });
});
