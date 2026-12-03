import { Suspense, useEffect } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { useLibraryStore } from '../features/library/store/useLibraryStore';
import {
  applyThemeToDocument,
  useThemeStore,
} from '../features/settings/store/useThemeStore';
import { StateView } from '../shared/ui/StateView';
import { ToastViewport } from '../shared/ui/Toast';
import './AppLayout.scss';

export function AppLayout() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const libraryCount = useLibraryStore((state) => state.entries.length);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  return (
    <div className="app-shell">
      <header className="app-shell__header">
        <div className="container app-shell__header-inner">
          <Link to="/books" className="app-shell__brand">
            <span className="app-shell__brand-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </span>
            <span>Book Tracker</span>
          </Link>

          <nav className="app-shell__nav" aria-label="Main navigation">
            <NavLink
              to="/books"
              className={({ isActive }) =>
                `app-shell__nav-link ${isActive ? 'app-shell__nav-link--active' : ''}`
              }
            >
              Catalog
            </NavLink>

            <NavLink
              to="/library"
              className={({ isActive }) =>
                `app-shell__nav-link ${isActive ? 'app-shell__nav-link--active' : ''}`
              }
            >
              <span>My Library</span>
              <span className="app-shell__badge" aria-label={`${libraryCount} saved books`}>
                {libraryCount}
              </span>
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `app-shell__nav-link ${isActive ? 'app-shell__nav-link--active' : ''}`
              }
            >
              About
            </NavLink>
          </nav>

          <button
            type="button"
            className="app-shell__theme-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          >
            <span aria-hidden="true">{theme === 'light' ? '🌙' : '☀️'}</span>
            <span className="app-shell__theme-label">
              {theme === 'light' ? 'Dark' : 'Light'}
            </span>
          </button>
        </div>
      </header>

      <main className="container app-shell__main">
        <Suspense
          fallback={
            <StateView
              status="loading"
              title="Loading view..."
              description="Preparing the requested page."
            />
          }
        >
          <Outlet />
        </Suspense>
      </main>

      <footer className="app-shell__footer">
        <div className="container app-shell__footer-inner">
          <p className="app-shell__footer-text">
            Book Tracker &bull; React 19 + TypeScript + TanStack Query + Zustand + SCSS BEM
          </p>
          <p className="app-shell__footer-text">
            Catalog data powered by{' '}
            <a
              href="https://openlibrary.org"
              target="_blank"
              rel="noreferrer"
              className="app-shell__footer-link"
            >
              Open Library API
            </a>
          </p>
        </div>
      </footer>

      <ToastViewport />
    </div>
  );
}
