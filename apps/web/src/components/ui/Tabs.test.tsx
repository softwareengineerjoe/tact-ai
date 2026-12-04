import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { Tabs } from './Tabs';

describe('Tabs', () => {
  it('marks the current route and hides filtered tabs', () => {
    render(
      <MemoryRouter initialEntries={['/projects/1/team']}>
        <Tabs
          aria-label='Project sections'
          items={[
            { to: '/projects/1', label: 'Overview', end: true },
            { to: '/projects/1/team', label: 'Team' },
            { to: '/projects/1/settings', label: 'Settings', hidden: true },
          ]}
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole('navigation', { name: 'Project sections' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Team' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current');
    expect(screen.queryByRole('link', { name: 'Settings' })).not.toBeInTheDocument();
  });
});
