import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Toaster } from './Toaster';
import { toast } from './toastStore';

afterEach(() => {
  vi.useRealTimers();
});

describe('Toaster', () => {
  it('keeps an error toast until it is dismissed', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<Toaster />);

    act(() => toast.error('Could not save'));
    expect(screen.getByRole('alert')).toHaveTextContent('Could not save');

    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('auto-dismisses success and warning toasts and has no live-region container', () => {
    vi.useFakeTimers();
    const { container } = render(<Toaster />);

    act(() => {
      toast.success('Saved');
      toast.warning('Over capacity');
    });
    expect(screen.getAllByRole('status')).toHaveLength(2);
    expect(container.querySelector('[aria-live]')).toBeNull();

    act(() => {
      vi.advanceTimersByTime(9000);
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
