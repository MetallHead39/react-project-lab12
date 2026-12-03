import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '../../../shared/ui/Button';
import { StateView } from '../../../shared/ui/StateView';
import {
  ReadingLogModal,
  type ReadingLogBookTarget,
} from '../../library/components/ReadingLogModal';
import type { Book } from '../api/book.mapper';
import {
  CATALOG_PAGE_SIZE,
  DEFAULT_CATALOG_QUERY,
  type BookSortOption,
} from '../api/bookRepository';
import { BookCard } from '../components/BookCard';
import { BookFilters } from '../components/BookFilters';
import { useBooksCatalogQuery } from '../hooks/useBooksQueries';
import './CatalogPage.scss';

const VALID_SORTS = new Set<BookSortOption>(['', 'rating', 'new', 'old', 'editions']);

function parseSort(raw: string | null): BookSortOption {
  if (raw && VALID_SORTS.has(raw as BookSortOption)) {
    return raw as BookSortOption;
  }
  return '';
}

function parsePage(raw: string | null): number {
  const parsed = Number(raw);
  if (Number.isInteger(parsed) && parsed >= 1) {
    return parsed;
  }
  return 1;
}

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedBook, setSelectedBook] = useState<ReadingLogBookTarget | null>(null);

  const query = searchParams.get('q') ?? '';
  const subject = searchParams.get('subject') ?? '';
  const sort = parseSort(searchParams.get('sort'));
  const page = parsePage(searchParams.get('page'));

  const catalogQuery = useBooksCatalogQuery({
    q: query,
    subject,
    sort,
    page,
    limit: CATALOG_PAGE_SIZE,
  });

  const updateFilters = useCallback(
    (updates: Record<string, string | null>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(updates)) {
            if (!value) {
              next.delete(key);
            } else {
              next.set(key, value);
            }
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const handleQueryChange = useCallback(
    (nextQuery: string) => {
      updateFilters({ q: nextQuery.trim() || null, page: null });
    },
    [updateFilters]
  );

  const handleSubjectChange = useCallback(
    (nextSubject: string) => {
      updateFilters({ subject: nextSubject || null, page: null });
    },
    [updateFilters]
  );

  const handleSortChange = useCallback(
    (nextSort: BookSortOption) => {
      updateFilters({ sort: nextSort || null, page: null });
    },
    [updateFilters]
  );

  const handleReset = useCallback(() => {
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const handlePageChange = (nextPage: number) => {
    updateFilters({ page: nextPage > 1 ? String(nextPage) : null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLogModal = (book: Book) => {
    setSelectedBook({
      id: book.id,
      title: book.title,
      authorName: book.authorName,
      coverUrl: book.coverUrl,
      firstPublishYear: book.firstPublishYear,
      subjects: book.subjects,
      pageCount: book.pageCount,
      isCustom: false,
    });
  };

  const data = catalogQuery.data;

  return (
    <div className="catalog-page">
      <header className="catalog-page__hero">
        <p className="catalog-page__eyebrow">Open Library Discovery</p>
        <h1 className="catalog-page__title">Explore the Book Catalog</h1>
        <p className="catalog-page__subtitle">
          Search millions of works from Open Library, hover cards to prefetch details, and save
          books into your personal reading journal.
        </p>
      </header>

      <BookFilters
        query={query}
        subject={subject}
        sort={sort}
        onQueryChange={handleQueryChange}
        onSubjectChange={handleSubjectChange}
        onSortChange={handleSortChange}
        onReset={handleReset}
      />

      {catalogQuery.isLoading ? (
        <StateView
          status="loading"
          title="Searching Open Library..."
          description="Gathering matching titles, authors, and editions."
        />
      ) : catalogQuery.isError ? (
        <StateView
          status="error"
          title="Failed to load catalog"
          description={
            catalogQuery.error instanceof Error
              ? catalogQuery.error.message
              : 'Open Library did not respond in time. Please retry.'
          }
          onRetry={() => {
            void catalogQuery.refetch();
          }}
        />
      ) : !data || data.books.length === 0 ? (
        <StateView
          status="empty"
          title="No matching books found"
          description={`No works matched "${query || DEFAULT_CATALOG_QUERY}". Try another keyword or clear your filters.`}
          action={
            <Button variant="secondary" onClick={handleReset}>
              Clear All Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="catalog-page__toolbar">
            <p className="catalog-page__count">
              Showing <strong>{data.books.length}</strong> results of{' '}
              <strong>{data.totalFound.toLocaleString()}</strong> works for{' '}
              <strong>&ldquo;{query.trim() || DEFAULT_CATALOG_QUERY}&rdquo;</strong>
            </p>
            {catalogQuery.isFetching && (
              <span className="catalog-page__syncing" role="status">
                <span className="catalog-page__sync-dot" aria-hidden="true" />
                Updating catalog...
              </span>
            )}
          </div>

          <div
            className={`catalog-page__grid ${
              catalogQuery.isFetching ? 'catalog-page__grid--fetching' : ''
            }`}
          >
            {data.books.map((book) => (
              <BookCard key={book.id} book={book} onLogBook={handleOpenLogModal} />
            ))}
          </div>

          <nav className="catalog-page__pagination" aria-label="Catalog pagination">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1 || catalogQuery.isFetching}
              onClick={() => handlePageChange(page - 1)}
            >
              Previous
            </Button>
            <span className="catalog-page__page-info">
              Page {page} of {data.totalPages.toLocaleString()}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= data.totalPages || catalogQuery.isFetching}
              onClick={() => handlePageChange(page + 1)}
            >
              Next
            </Button>
          </nav>
        </>
      )}

      <ReadingLogModal
        isOpen={Boolean(selectedBook)}
        onClose={() => setSelectedBook(null)}
        book={selectedBook}
      />
    </div>
  );
}
