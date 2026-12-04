import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { StatCard } from './StatCard';

describe('StatCard', () => {
  it('shows label, value and hint', () => {
    render(<StatCard label='Blocked' value={3} hint='Needs attention' tone='danger' />);
    expect(screen.getByText('Blocked')).toBeInTheDocument();
    expect(screen.getByText('3')).toHaveClass('text-danger');
    expect(screen.getByText('Needs attention')).toBeInTheDocument();
  });

  it('keeps zero neutral', () => {
    render(<StatCard label='Blocked' value={0} tone='danger' />);
    expect(screen.getByText('0')).toHaveClass('text-fg');
  });

  it('renders as a link when `to` is given', () => {
    render(
      <MemoryRouter>
        <StatCard label='Tickets' value={12} to='/tickets' />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: /Tickets/ })).toHaveAttribute('href', '/tickets');
  });
});
