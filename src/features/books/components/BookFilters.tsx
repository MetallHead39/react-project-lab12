import { useEffect, useState } from 'react';
import { Button } from '../../../shared/ui/Button';
import type { BookSortOption } from '../api/bookRepository';
import './BookFilters.scss';

export interface BookFiltersProps {
  query: string;
  subject: string;
  sort: BookSortOption;
  onQueryChange: (nextQuery: string) => void;
  onSubjectChange: (nextSubject: string) => void;
  onSortChange: (nextSort: BookSortOption) => void;
  onReset: () => void;
}

const SUBJECT_OPTIONS = [
  { value: '', label: 'All Genres / Subjects' },
  { value: 'programming', label: 'Programming & CS' },
  { value: 'science_fiction', label: 'Science Fiction' },
  { value: 'fantasy', label: 'Fantasy' },
  { value: 'classic', label: 'Classics' },
  { value: 'history', label: 'History' },
  { value: 'philosophy', label: 'Philosophy' },
  { value: 'psychology', label: 'Psychology' },
  { value: 'design', label: 'Design & Art' },
  { value: 'biography', label: 'Biography' },
];

const SORT_OPTIONS: Array<{ value: BookSortOption; label: string }> = [
  { value: '', label: 'Best Relevance' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'editions', label: 'Most Editions' },
  { value: 'new', label: 'Newest First' },
  { value: 'old', label: 'Oldest First' },
];

export function BookFilters({
  query,
  subject,
  sort,
  onQueryChange,
  onSubjectChange,
  onSortChange,
  onReset,
}: BookFiltersProps) {
  const [draftQuery, setDraftQuery] = useState<string | null>(null);
  const inputValue = draftQuery ?? query;

  useEffect(() => {
    if (draftQuery === null) return;

    const timerId = window.setTimeout(() => {
      if (draftQuery !== query) {
        onQueryChange(draftQuery);
      }
      setDraftQuery(null);
    }, 420);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [draftQuery, query, onQueryChange]);

  const hasActiveFilters = Boolean(query.trim() || subject || sort);

  const handleReset = () => {
    setDraftQuery(null);
    onReset();
  };

  return (
    <section className="book-filters" aria-label="Search and filter books">
      <div className="form-field book-filters__search">
        <label className="form-field__label" htmlFor="catalog-search-input">
          Search Open Library
        </label>
        <div className="book-filters__search-input-wrap">
          <svg
            className="book-filters__search-icon"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            id="catalog-search-input"
            type="search"
            className="form-field__input book-filters__search-input"
            placeholder="Title, author, ISBN, or topic (default: programming)..."
            value={inputValue}
            onChange={(event) => setDraftQuery(event.target.value)}
          />
        </div>
      </div>

      <div className="form-field">
        <label className="form-field__label" htmlFor="catalog-subject-select">
          Genre / Subject
        </label>
        <select
          id="catalog-subject-select"
          className="form-field__select"
          value={subject}
          onChange={(event) => onSubjectChange(event.target.value)}
        >
          {SUBJECT_OPTIONS.map((option) => (
            <option key={option.value || 'all'} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label className="form-field__label" htmlFor="catalog-sort-select">
          Sort By
        </label>
        <select
          id="catalog-sort-select"
          className="form-field__select"
          value={sort}
          onChange={(event) => onSortChange(event.target.value as BookSortOption)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value || 'relevance'} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters && (
        <div className="book-filters__reset">
          <Button variant="secondary" onClick={handleReset}>
            Reset Filters
          </Button>
        </div>
      )}
    </section>
  );
}
