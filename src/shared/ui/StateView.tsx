import type { ReactNode } from 'react';
import { Button } from './Button';
import './StateView.scss';

export type StateViewStatus = 'loading' | 'error' | 'empty';

export interface StateViewProps {
  status: StateViewStatus;
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  action?: ReactNode;
}

const DEFAULT_TITLES: Record<StateViewStatus, string> = {
  loading: 'Loading books...',
  error: 'Something went wrong',
  empty: 'Nothing found here',
};

const DEFAULT_DESCRIPTIONS: Record<StateViewStatus, string> = {
  loading: 'Fetching the latest records from Open Library.',
  error: 'We could not load this content right now. Please check your connection and try again.',
  empty: 'Try adjusting your search query or filters to discover more books.',
};

export function StateView({
  status,
  title,
  description,
  onRetry,
  retryLabel = 'Try Again',
  action,
}: StateViewProps) {
  const resolvedTitle = title ?? DEFAULT_TITLES[status];
  const resolvedDescription = description ?? DEFAULT_DESCRIPTIONS[status];
  const role = status === 'error' ? 'alert' : 'status';

  return (
    <div className={`state-view state-view--${status}`} role={role} aria-live="polite">
      <div className="state-view__icon" aria-hidden="true">
        {status === 'loading' && <span className="state-view__spinner" />}
        {status === 'error' && (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        )}
        {status === 'empty' && (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
        )}
      </div>
      <h2 className="state-view__title">{resolvedTitle}</h2>
      <p className="state-view__description">{resolvedDescription}</p>
      {(onRetry || action) && (
        <div className="state-view__actions">
          {onRetry && (
            <Button variant="primary" onClick={onRetry}>
              {retryLabel}
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
