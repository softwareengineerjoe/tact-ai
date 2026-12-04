import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { ForbiddenState } from '@/components/shared';

describe('ForbiddenState', () => {
  beforeEach(() => localStorage.setItem('tact-ai.demo-role', 'executive_viewer'));
  afterEach(() => localStorage.clear());

  function setup(asPage = false) {
    return render(
      <MemoryRouter>
        <ForbiddenState requiredPermissions={['people.edit']} asPage={asPage} />
      </MemoryRouter>,
    );
  }

  it('names the active role in plain language', () => {
    setup();
    expect(
      screen.getByRole('heading', {
        name: "This page isn't part of the Executive Viewer view",
      }),
    ).toBeInTheDocument();
  });

  it('renders an h1 only when asPage', () => {
    const { unmount } = setup(true);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    unmount();
    setup(false);
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
  });

  it('links home and is a status, not an alert', () => {
    setup();
    expect(screen.getByRole('link', { name: 'Go to home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('keeps the raw permission key out of the main text', () => {
    setup();
    const status = screen.getByRole('status');
    const heading = within(status).getByRole('heading');
    expect(heading).not.toHaveTextContent('people.edit');
    expect(screen.getByText('Switch role in the top bar to see it, or go to your home page.')).not.toHaveTextContent('people.edit');
    expect(screen.getByText('Requires: people.edit')).toBeInTheDocument();
  });
});
