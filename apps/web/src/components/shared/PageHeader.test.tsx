import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { PageHeader } from '@/components/shared';

describe('PageHeader', () => {
  it('renders one h1, badge, meta and sets the document title', () => {
    render(
      <MemoryRouter>
        <PageHeader
          title='Atlas'
          badge={<span>Active</span>}
          meta={<span>Oct 1 – Dec 31, 2026</span>}
          backTo={{ to: '/projects', label: 'Back to Projects' }}
          icon={<span>ICON</span>}
        />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Projects' })).toHaveAttribute('href', '/projects');
    expect(screen.queryByText('ICON')).not.toBeInTheDocument();
    expect(document.title).toBe('Atlas · TACT AI');
  });
});
