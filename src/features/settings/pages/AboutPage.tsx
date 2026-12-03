import { Button } from '../../../shared/ui/Button';
import { useResetDemoLibraryMutation } from '../../library/hooks/useLibraryMutations';
import { useLibraryStore } from '../../library/store/useLibraryStore';
import './AboutPage.scss';

export default function AboutPage() {
  const entriesCount = useLibraryStore((state) => state.entries.length);
  const resetMutation = useResetDemoLibraryMutation();

  return (
    <div className="about-page">
      <header className="about-page__hero">
        <p className="about-page__eyebrow">Architecture & Preferences</p>
        <h1 className="about-page__title">About Book Tracker</h1>
        <p className="about-page__subtitle">
          A production-grade Single Page Application built with React 19, strict TypeScript,
          TanStack Query, Zustand, React Hook Form + Zod, and SCSS with strict BEM naming.
        </p>
      </header>

      <div className="about-page__grid">
        <section className="about-page__card">
          <h2 className="about-page__card-title">Feature-First & Repository Pattern</h2>
          <p className="about-page__card-text">
            Code is organized into cohesive feature slices (<code>books</code>,{' '}
            <code>library</code>, <code>settings</code>) supported by <code>shared</code>{' '}
            infrastructure. UI components never call <code>fetch</code> directly.
          </p>
          <ul className="about-page__list">
            <li>
              <code>httpClient.ts</code> wraps Fetch with base URL, typed responses, and{' '}
              <code>AbortSignal</code> cancellation.
            </li>
            <li>
              <code>book.dto.ts</code> &amp; <code>book.mapper.ts</code> isolate raw Open Library
              keys like <code>/works/OL...W</code> into clean UI models.
            </li>
            <li>
              <code>bookRepository.ts</code> exposes <code>searchBooks</code>,{' '}
              <code>getBookById</code>, and <code>getAuthorById</code>.
            </li>
          </ul>
        </section>

        <section className="about-page__card">
          <h2 className="about-page__card-title">Server State vs. Client State</h2>
          <p className="about-page__card-text">
            Remote Open Library data and local reading-journal preferences are cleanly separated so
            caching, retries, and persistence stay predictable.
          </p>
          <ul className="about-page__list">
            <li>
              <strong>TanStack Query:</strong> Catalog search, work details, hover{' '}
              <code>prefetchQuery</code>, and dependent <code>useAuthorQuery</code> enabled by{' '}
              <code>book?.authorId</code>.
            </li>
            <li>
              <strong>Zustand + persist:</strong> Personal library entries, reading status,
              ratings, page progress, notes, and light/dark theme stored in{' '}
              <code>localStorage</code>.
            </li>
            <li>
              <strong>Mutations:</strong> All library writes run through <code>useMutation</code>{' '}
              with query invalidation and toast feedback.
            </li>
          </ul>
        </section>
      </div>

      <section className="about-page__actions-card" aria-label="Demo data controls">
        <div className="about-page__actions-info">
          <h2 className="about-page__card-title">Demo Library Data</h2>
          <p className="about-page__card-text">
            You currently have <strong>{entriesCount}</strong> book(s) saved in local storage.
            Restore the initial 3 sample entries at any time.
          </p>
        </div>

        <Button
          variant="secondary"
          isLoading={resetMutation.isPending}
          onClick={() => {
            void resetMutation.mutateAsync();
          }}
        >
          Reset Demo Library Data
        </Button>
      </section>
    </div>
  );
}
