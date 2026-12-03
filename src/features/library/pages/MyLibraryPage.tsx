import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { BookCover } from '../../../shared/ui/BookCover';
import { Button } from '../../../shared/ui/Button';
import { Modal } from '../../../shared/ui/Modal';
import { StateView } from '../../../shared/ui/StateView';
import { AddCustomBookModal } from '../components/AddCustomBookModal';
import {
  ReadingLogModal,
  type ReadingLogBookTarget,
} from '../components/ReadingLogModal';
import { useDeleteLibraryBookMutation } from '../hooks/useLibraryMutations';
import {
  READING_STATUS_LABELS,
  useLibraryStore,
  type LibraryBookEntry,
  type ReadingStatus,
} from '../store/useLibraryStore';
import './MyLibraryPage.scss';

type FilterTab = 'all' | ReadingStatus;

const TABS: Array<{ value: FilterTab; label: string }> = [
  { value: 'all', label: 'All Books' },
  { value: 'reading', label: 'Reading' },
  { value: 'want-to-read', label: 'Want to Read' },
  { value: 'finished', label: 'Finished' },
];

export default function MyLibraryPage() {
  const entries = useLibraryStore((state) => state.entries);
  const deleteMutation = useDeleteLibraryBookMutation();

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<ReadingLogBookTarget | null>(null);
  const [pendingDelete, setPendingDelete] = useState<LibraryBookEntry | null>(null);

  const stats = useMemo(() => {
    const counts: Record<FilterTab, number> = {
      all: entries.length,
      'want-to-read': 0,
      reading: 0,
      finished: 0,
    };

    let totalPagesRead = 0;
    let ratingSum = 0;
    let ratedCount = 0;

    for (const entry of entries) {
      counts[entry.status] += 1;
      totalPagesRead += entry.currentPage;
      if (entry.rating !== null) {
        ratingSum += entry.rating;
        ratedCount += 1;
      }
    }

    const averageRating = ratedCount > 0 ? (ratingSum / ratedCount).toFixed(1) : '—';

    return {
      counts,
      totalPagesRead,
      averageRating,
    };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (activeTab === 'all') return entries;
    return entries.filter((entry) => entry.status === activeTab);
  }, [entries, activeTab]);

  const handleOpenEdit = (entry: LibraryBookEntry) => {
    setEditingBook({
      id: entry.id,
      title: entry.title,
      authorName: entry.authorName,
      coverUrl: entry.coverUrl,
      firstPublishYear: entry.firstPublishYear,
      subjects: entry.subjects,
      pageCount: entry.totalPages,
      isCustom: entry.isCustom,
    });
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    await deleteMutation.mutateAsync({
      id: pendingDelete.id,
      title: pendingDelete.title,
    });
    setPendingDelete(null);
  };

  return (
    <div className="library-page">
      <header className="library-page__header">
        <div>
          <p className="library-page__eyebrow">Personal Reading Journal</p>
          <h1 className="library-page__title">My Library</h1>
          <p className="library-page__subtitle">
            Track reading progress, curate notes, rate completed works, or add custom titles.
          </p>
        </div>

        <Button variant="primary" onClick={() => setIsCustomModalOpen(true)}>
          + Add Custom Book
        </Button>
      </header>

      <section className="library-page__stats" aria-label="Reading statistics summary">
        <div className="library-page__stat-card">
          <span className="library-page__stat-value">{stats.counts.all}</span>
          <span className="library-page__stat-label">Saved Books</span>
        </div>
        <div className="library-page__stat-card">
          <span className="library-page__stat-value">{stats.counts.finished}</span>
          <span className="library-page__stat-label">Books Finished</span>
        </div>
        <div className="library-page__stat-card">
          <span className="library-page__stat-value">
            {stats.totalPagesRead.toLocaleString()}
          </span>
          <span className="library-page__stat-label">Pages Read</span>
        </div>
        <div className="library-page__stat-card">
          <span className="library-page__stat-value">{stats.averageRating}</span>
          <span className="library-page__stat-label">Average Rating</span>
        </div>
      </section>

      <div className="library-page__tabs" role="tablist" aria-label="Filter library by reading status">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`library-page__tab ${isActive ? 'library-page__tab--active' : ''}`}
              onClick={() => setActiveTab(tab.value)}
            >
              <span>{tab.label}</span>
              <span className="library-page__tab-count">{stats.counts[tab.value]}</span>
            </button>
          );
        })}
      </div>

      {filteredEntries.length === 0 ? (
        <StateView
          status="empty"
          title={
            entries.length === 0
              ? 'Your personal library is empty'
              : `No books marked "${TABS.find((t) => t.value === activeTab)?.label}"`
          }
          description={
            entries.length === 0
              ? 'Discover books in the Open Library catalog or create a custom book entry to start tracking.'
              : 'Switch tabs or explore the catalog to add more books to this shelf.'
          }
          action={
            <>
              <Link to="/books" className="button button--primary button--md">
                Browse Catalog
              </Link>
              <Button variant="secondary" onClick={() => setIsCustomModalOpen(true)}>
                + Add Custom Book
              </Button>
            </>
          }
        />
      ) : (
        <div className="library-page__list">
          {filteredEntries.map((entry) => {
            const progressPercent = Math.min(
              100,
              Math.round((entry.currentPage / Math.max(1, entry.totalPages)) * 100)
            );

            return (
              <article key={entry.id} className="library-card">
                <div className="library-card__cover">
                  <BookCover coverUrl={entry.coverUrl} title={entry.title} />
                </div>

                <div className="library-card__content">
                  <div className="library-card__top">
                    <span className={`library-card__status library-card__status--${entry.status}`}>
                      {READING_STATUS_LABELS[entry.status]}
                    </span>
                    {entry.isCustom && (
                      <span className="library-card__custom-badge">Custom Entry</span>
                    )}
                    {entry.rating !== null && (
                      <span className="library-card__rating">★ {entry.rating}/5</span>
                    )}
                  </div>

                  <h2 className="library-card__title">
                    {entry.isCustom ? (
                      entry.title
                    ) : (
                      <Link to={`/books/${entry.id}`} className="library-card__title-link">
                        {entry.title}
                      </Link>
                    )}
                  </h2>

                  <p className="library-card__author">
                    by {entry.authorName}
                    {entry.firstPublishYear ? ` (${entry.firstPublishYear})` : ''}
                  </p>

                  <div className="library-card__progress">
                    <div className="library-card__progress-label">
                      <span>
                        {entry.currentPage} / {entry.totalPages} pages
                      </span>
                      <span>{progressPercent}%</span>
                    </div>
                    <div className="library-card__progress-bar" aria-hidden="true">
                      <div
                        className="library-card__progress-fill"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {entry.notes && (
                    <p className="library-card__notes" title={entry.notes}>
                      &ldquo;{entry.notes}&rdquo;
                    </p>
                  )}

                  <div className="library-card__actions">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleOpenEdit(entry)}
                    >
                      Edit Log
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setPendingDelete(entry)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ReadingLogModal
        isOpen={Boolean(editingBook)}
        onClose={() => setEditingBook(null)}
        book={editingBook}
      />

      <AddCustomBookModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
      />

      <Modal
        isOpen={Boolean(pendingDelete)}
        onClose={() => {
          if (!deleteMutation.isPending) {
            setPendingDelete(null);
          }
        }}
        title="Remove Book from Library"
        description="This action removes your reading progress, rating, and personal notes for this book."
      >
        <div className="delete-confirm">
          <p className="delete-confirm__text">
            Are you sure you want to remove <strong>{pendingDelete?.title}</strong> from your
            personal library?
          </p>
          <div className="delete-confirm__actions">
            <Button
              variant="ghost"
              onClick={() => setPendingDelete(null)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={deleteMutation.isPending}
              onClick={() => {
                void handleConfirmDelete();
              }}
            >
              Confirm Removal
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
