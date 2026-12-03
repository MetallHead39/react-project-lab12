import { Link } from 'react-router';
import { BookCover } from '../../../shared/ui/BookCover';
import { Button } from '../../../shared/ui/Button';
import {
  READING_STATUS_LABELS,
  useLibraryStore,
} from '../../library/store/useLibraryStore';
import type { Book } from '../api/book.mapper';
import { usePrefetchBook } from '../hooks/useBooksQueries';
import './BookCard.scss';

export interface BookCardProps {
  book: Book;
  onLogBook: (book: Book) => void;
}

export function BookCard({ book, onLogBook }: BookCardProps) {
  const prefetchBook = usePrefetchBook();
  const savedEntry = useLibraryStore((state) =>
    state.entries.find((entry) => entry.id === book.id)
  );

  const handlePrefetch = () => {
    prefetchBook(book.id);
  };

  return (
    <article
      className="book-card"
      onMouseEnter={handlePrefetch}
      onFocus={handlePrefetch}
    >
      <div className="book-card__media">
        <Link
          to={`/books/${book.id}`}
          className="book-card__cover-link"
          aria-label={`View details for ${book.title}`}
        >
          <BookCover coverUrl={book.coverUrl} title={book.title} />
        </Link>
        {savedEntry && (
          <span
            className={`book-card__status-badge book-card__status-badge--${savedEntry.status}`}
          >
            {READING_STATUS_LABELS[savedEntry.status]}
          </span>
        )}
      </div>

      <div className="book-card__body">
        <h3 className="book-card__title">
          <Link to={`/books/${book.id}`} className="book-card__title-link">
            {book.title}
          </Link>
        </h3>

        <p className="book-card__author">by {book.authorName}</p>

        <div className="book-card__meta">
          {book.firstPublishYear && <span>{book.firstPublishYear}</span>}
          {book.ratingAverage !== null && (
            <span className="book-card__rating" title={`${book.ratingCount} ratings`}>
              ★ {book.ratingAverage}
            </span>
          )}
          <span>{book.editionCount} ed.</span>
        </div>

        {book.subjects.length > 0 && (
          <div className="book-card__subjects">
            {book.subjects.slice(0, 2).map((subject) => (
              <span key={subject} className="book-card__subject-tag" title={subject}>
                {subject}
              </span>
            ))}
          </div>
        )}

        <div className="book-card__footer">
          <Button
            variant={savedEntry ? 'secondary' : 'primary'}
            size="sm"
            fullWidth
            onClick={() => onLogBook(book)}
          >
            {savedEntry ? 'Edit Reading Log' : '+ Save to Library'}
          </Button>
        </div>
      </div>
    </article>
  );
}
