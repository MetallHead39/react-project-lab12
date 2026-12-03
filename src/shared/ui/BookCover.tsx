import { useState } from 'react';
import './BookCover.scss';

export interface BookCoverProps {
  coverUrl: string | null;
  title: string;
  className?: string;
}

export function BookCover({ coverUrl, title, className = '' }: BookCoverProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(coverUrl) && failedUrl !== coverUrl;

  return (
    <div className={`book-cover ${className}`.trim()}>
      {showImage && coverUrl ? (
        <img
          className="book-cover__image"
          src={coverUrl}
          alt={`Cover of ${title}`}
          loading="lazy"
          onError={() => setFailedUrl(coverUrl)}
        />
      ) : (
        <div className="book-cover__fallback" aria-label={`No cover available for ${title}`}>
          <svg
            className="book-cover__fallback-icon"
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            <line x1="9" y1="7" x2="16" y2="7" />
            <line x1="9" y1="11" x2="14" y2="11" />
          </svg>
          <span className="book-cover__fallback-title">{title}</span>
        </div>
      )}
    </div>
  );
}
