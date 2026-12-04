import type { ReactNode } from 'react';

import type { Permission } from '@/types/permissions';

export interface ApiErrorLike {
  message: string;
  status?: number;
  correlationId?: string;
}

export interface LoadingStateProps {
  label: string;
  /**
   * `stat-grid` | `table` | `cards` | `detail` mirror real layouts so nothing
   * jumps on load. `skeleton` is the generic stack of bars; `inline` a small
   * spinner; `block` a centred spinner.
   */
  variant?:
    | 'inline'
    | 'block'
    | 'skeleton'
    | 'stat-grid'
    | 'table'
    | 'cards'
    | 'detail';
  rows?: number;
  className?: string;
}

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: {
    label: string;
    onClick?: () => void;
    /** Renders the action as a link instead of a button. */
    to?: string;
    permission?: Permission;
  };
  /**
   * Inline variant for sections that already have a heading: no card, no icon,
   * left-aligned muted text.
   */
  inline?: boolean;
  className?: string;
}

export interface ErrorStateProps {
  error: ApiErrorLike | Error;
  onRetry?: () => void;
  /** Compact left-aligned variant for sections inside a page. */
  inline?: boolean;
  className?: string;
}

export interface ForbiddenStateProps {
  requiredPermissions: readonly Permission[];
  /** Render the title as the page `h1` (route-level guards). Default h2. */
  asPage?: boolean;
  className?: string;
}

export interface NotFoundStateProps {
  title?: string;
  description?: string;
  /** Render the title as the page `h1`. Default h2. */
  asPage?: boolean;
  className?: string;
}

export interface OfflineStateProps {
  onRetry?: () => void;
  className?: string;
}
