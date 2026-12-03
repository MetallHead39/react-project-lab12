import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { BookCover } from '../../../shared/ui/BookCover';
import { Button } from '../../../shared/ui/Button';
import { StateView } from '../../../shared/ui/StateView';
import { ReadingLogModal } from '../../library/components/ReadingLogModal';
import {
  READING_STATUS_LABELS,
  useLibraryStore,
} from '../../library/store/useLibraryStore';
import { useAuthorQuery, useBookDetailsQuery } from '../hooks/useBooksQueries';
import './BookDetailsPage.scss';

export default function BookDetailsPage() {
  const { workId } = useParams<{ workId: string }>();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const bookQuery = useBookDetailsQuery(workId);
  const authorQuery = useAuthorQuery(bookQuery.data?.authorId);

  const savedEntry = useLibraryStore((state) =>
    workId ? state.entries.find((entry) => entry.id === workId) : undefined
  );

  if (bookQuery.isLoading) {
    return (
      <StateView
        status="loading"
        title="Loading book details..."
        description="Fetching work metadata and linked author details from Open Library."
      />
    );
  }

  if (bookQuery.isError || !bookQuery.data) {
    return (
      <StateView
        status="error"
        title="Unable to load book details"
        description={
          bookQuery.error instanceof Error
            ? bookQuery.error.message
            : 'This Open Library work could not be retrieved.'
        }
        onRetry={() => {
          void bookQuery.refetch();
        }}
        action={
          <Link to="/books" className="button button--secondary button--md">
            Back to Catalog
          </Link>
        }
      />
    );
  }

  const book = bookQuery.data;
  const authorName = authorQuery.data?.name ?? savedEntry?.authorName ?? 'Open Library Author';
  const progressPercent = savedEntry
    ? Math.min(100, Math.round((savedEntry.currentPage / Math.max(1, savedEntry.totalPages)) * 100))
    : 0;

  return (
    <div className="book-details">
      <Link to="/books" className="book-details__back-link">
        <span aria-hidden="true">←</span> Back to Catalog
      </Link>

      <div className="book-details__layout">
        <aside className="book-details__sidebar">
          <div className="book-details__cover-wrap">
            <BookCover coverUrl={book.coverUrl} title={book.title} />
          </div>

          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => setIsModalOpen(true)}
          >
            {savedEntry ? 'Edit Reading Log' : '+ Add to Library'}
          </Button>

          {savedEntry && (
            <div className="book-details__library-summary">
              <div className="book-details__library-header">
                <span
                  className={`book-details__status-pill book-details__status-pill--${savedEntry.status}`}
                >
                  {READING_STATUS_LABELS[savedEntry.status]}
                </span>
                {savedEntry.rating !== null && (
                  <span className="book-details__rating">★ {savedEntry.rating}/5</span>
                )}
              </div>

              <p className="book-details__progress-text">
                Progress: {savedEntry.currentPage} / {savedEntry.totalPages} pages ({progressPercent}%)
              </p>

              <div className="book-details__progress-bar" aria-hidden="true">
                <div
                  className="book-details__progress-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {savedEntry.notes && (
                <p className="book-details__notes-preview">&ldquo;{savedEntry.notes}&rdquo;</p>
              )}
            </div>
          )}
        </aside>

        <div className="book-details__main">
          <header className="book-details__header">
            <span className="book-details__work-id">WORK ID: {book.id}</span>
            <h1 className="book-details__title">{book.title}</h1>
            <p className="book-details__meta-line">
              By <strong>{authorName}</strong>
              {book.firstPublishDate ? ` • First published ${book.firstPublishDate}` : ''}
            </p>
          </header>

          <section className="book-details__section" aria-labelledby="book-overview-heading">
            <h2 id="book-overview-heading" className="book-details__section-title">
              Synopsis & Description
            </h2>
            <p className="book-details__description">
              {book.description ??
                'Open Library does not provide a synopsis for this work yet. You can still save it to your personal library and record your own notes.'}
            </p>
          </section>

          {book.subjects.length > 0 && (
            <section className="book-details__section" aria-labelledby="book-subjects-heading">
              <h2 id="book-subjects-heading" className="book-details__section-title">
                Subjects & Themes
              </h2>
              <div className="book-details__subjects">
                {book.subjects.map((subject) => (
                  <Link
                    key={subject}
                    to={`/books?q=${encodeURIComponent(subject)}`}
                    className="book-details__subject-chip"
                  >
                    {subject}
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="book-details__section" aria-labelledby="author-details-heading">
            <h2 id="author-details-heading" className="book-details__section-title">
              About the Author
            </h2>

            {!book.authorId ? (
              <p className="book-details__description">
                No linked Open Library author identifier was returned for this work.
              </p>
            ) : authorQuery.isLoading ? (
              <p className="book-details__description">
                Loading author biography from Open Library...
              </p>
            ) : authorQuery.isError || !authorQuery.data ? (
              <p className="book-details__description">
                Author profile details could not be loaded at the moment.
              </p>
            ) : (
              <div className="book-details__author-card">
                {authorQuery.data.photoUrl && (
                  <img
                    className="book-details__author-photo"
                    src={authorQuery.data.photoUrl}
                    alt={authorQuery.data.name}
                    loading="lazy"
                  />
                )}
                <div className="book-details__author-info">
                  <h3 className="book-details__author-name">{authorQuery.data.name}</h3>
                  {(authorQuery.data.birthDate || authorQuery.data.deathDate) && (
                    <p className="book-details__author-dates">
                      {authorQuery.data.birthDate ?? '?'} —{' '}
                      {authorQuery.data.deathDate ?? 'Present'}
                    </p>
                  )}
                  <p className="book-details__author-bio">
                    {authorQuery.data.bio ?? 'No biography available in Open Library.'}
                  </p>
                  {authorQuery.data.wikipediaUrl && (
                    <a
                      href={authorQuery.data.wikipediaUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="book-details__author-link"
                    >
                      Read more on Wikipedia ↗
                    </a>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      <ReadingLogModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        book={{
          id: book.id,
          title: book.title,
          authorName,
          coverUrl: book.coverUrl,
          firstPublishYear: null,
          subjects: book.subjects,
          isCustom: false,
        }}
      />
    </div>
  );
}
