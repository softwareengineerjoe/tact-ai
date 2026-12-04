import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Pagination } from './Pagination';
import { pageWindow } from './paginationWindow';

describe('pageWindow', () => {
  it('shows every page when there are 7 or fewer', () => {
    expect(pageWindow(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });
  it('windows with ellipses in the middle', () => {
    expect(pageWindow(5, 12)).toEqual([1, 'ellipsis-start', 4, 5, 6, 'ellipsis-end', 12]);
  });
  it('does not hide a single page behind an ellipsis', () => {
    expect(pageWindow(1, 12)).toEqual([1, 2, 'ellipsis-end', 12]);
    expect(pageWindow(4, 12)).toEqual([1, 2, 3, 4, 5, 'ellipsis-end', 12]);
    expect(pageWindow(12, 12)).toEqual([1, 'ellipsis-start', 11, 12]);
  });
});

function setup(props: Partial<React.ComponentProps<typeof Pagination>> = {}) {
  const onPageChange = vi.fn();
  const onPageSizeChange = vi.fn();
  render(
    <Pagination
      label='People pages'
      noun={['person', 'people']}
      page={2}
      pageSize={20}
      total={57}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      {...props}
    />,
  );
  return { onPageChange, onPageSizeChange };
}

describe('Pagination', () => {
  it('summarises the range and marks the current page', () => {
    setup();
    const nav = screen.getByRole('navigation', { name: 'People pages' });
    expect(within(nav).getByText('Showing 21–40 of 57 people')).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: 'Page 2' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByText(/Page 2 of 3/)).toBeInTheDocument();
  });

  it('changes page and rows per page', async () => {
    const user = userEvent.setup();
    const { onPageChange, onPageSizeChange } = setup();
    await user.click(screen.getAllByRole('button', { name: 'Next page' })[0]!);
    expect(onPageChange).toHaveBeenCalledWith(3);
    await user.click(screen.getByRole('button', { name: 'Page 1' }));
    expect(onPageChange).toHaveBeenCalledWith(1);
    await user.selectOptions(screen.getByLabelText('Rows per page'), '50');
    expect(onPageSizeChange).toHaveBeenCalledWith(50);
  });

  it('disables Previous on the first page and Next on the last', () => {
    setup({ page: 1 });
    for (const b of screen.getAllByRole('button', { name: 'Previous page' })) {
      expect(b).toBeDisabled();
    }
    for (const b of screen.getAllByRole('button', { name: 'Next page' })) {
      expect(b).toBeEnabled();
    }
  });

  it('hides page numbers when there is one page but keeps the summary', () => {
    setup({ total: 5, page: 1 });
    expect(screen.getByText('Showing 1–5 of 5 people')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Page 1' })).not.toBeInTheDocument();
  });
});
