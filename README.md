# Book Tracker

A production-grade Single Page Application for discovering books, exploring author profiles, and managing a personal reading journal — built with **React 19**, **TypeScript** (strict mode), **Vite**, and **SCSS + strict BEM** methodology.

> **Variant #13 / Topic #3 — Book Tracker**

---

## Domain Overview

**Book Tracker** bridges live bibliographic discovery with personal reading tracking:

- **Explore Open Library (`/books`)**: Search millions of works via the public Open Library API with debounced keyword queries, subject/genre filters, sorting, and pagination — all synchronized with URL query parameters (`?q=`, `?subject=`, `?sort=`, `?page=`).
- **Book & Author Deep-Dive (`/books/:workId`)**: Hovering a catalog card prefetches the work's details in the background. Opening a book displays its synopsis, subjects, cover art (with SVG/CSS fallback), and automatically triggers a **dependent query** for the linked author's biography, dates, and photo.
- **Personal Reading Library (`/library`)**: Full CRUD for tracking reading status (`Want to Read`, `Reading`, `Finished`), 1–5 star ratings, page progress (`currentPage / totalPages`), personal notes, and custom user-created book entries.
- **Preferences & Architecture (`/about`)**: Light/dark theme toggle persisted via CSS custom properties (`[data-theme="light"]` / `[data-theme="dark"]`) and a one-click control to restore demo library data.

---

## Tech Stack

- **Core:** React 19, TypeScript (`strict: true`, zero `any`), Vite
- **Routing:** `react-router` (Data Mode via `createBrowserRouter` + `RouterProvider`, lazy-loaded routes with `React.lazy` + `Suspense`)
- **Server State:** `@tanstack/react-query` (`QueryClient`, `useQuery`, `useMutation`, `prefetchQuery`, query invalidation, `AbortSignal` support)
- **Client / UI State:** `zustand` with `persist` middleware (`localStorage`)
- **Forms & Validation:** `react-hook-form` + `zod` + `@hookform/resolvers`
- **Styling:** SCSS + strict BEM (`.block`, `.block__element`, `.block--modifier`) and CSS Custom Properties (no CSS frameworks or CSS-in-JS)

---

## Setup & Run Instructions

### Prerequisites

- Node.js `>= 20` (tested on Node `22.x`)
- npm `>= 10`

### Installation & Local Development

```bash
cd book-tracker
npm install
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with HMR |
| `npm run build` | Run strict TypeScript typechecking (`tsc -b`) and build production assets (`vite build`) |
| `npm run lint` | Run ESLint across all TypeScript/TSX files |
| `npm run preview` | Preview the production build locally |

---

## Architecture Overview (Feature-First + Repository Pattern)

The codebase under `src/` follows a strict **Feature-First** layout:

```text
src/
├── app/                         # Application shell, router, QueryClient, 404 page
│   ├── AppLayout.tsx
│   ├── NotFoundPage.tsx
│   ├── queryClient.ts
│   └── router.tsx
├── shared/                      # Cross-cutting infrastructure & reusable UI
│   ├── api/httpClient.ts        # Typed Fetch wrapper with base URL, HttpError & AbortSignal
│   ├── styles/                  # _variables.scss (themes), _mixins.scss, main.scss
│   └── ui/                      # Button, StateView, Modal, Toast (+ toastStore), BookCover
└── features/
    ├── books/                   # Open Library catalog & work/author details
    │   ├── api/                 # book.dto.ts, book.mapper.ts, bookRepository.ts
    │   ├── hooks/               # useBooksQueries.ts (catalog, detail, dependent author, prefetch)
    │   ├── components/          # BookCard.tsx, BookFilters.tsx
    │   └── pages/               # CatalogPage.tsx, BookDetailsPage.tsx
    ├── library/                 # Personal library CRUD, stats & custom entries
    │   ├── store/               # useLibraryStore.ts (Zustand + persist)
    │   ├── schemas/             # librarySchemas.ts (Zod schemas)
    │   ├── hooks/               # useLibraryMutations.ts (TanStack useMutation wrappers)
    │   ├── components/          # ReadingLogModal.tsx, AddCustomBookModal.tsx
    │   └── pages/               # MyLibraryPage.tsx
    └── settings/                # Theme persistence & project overview
        ├── store/               # useThemeStore.ts (Zustand + persist)
        └── pages/               # AboutPage.tsx
```

### Repository & Mapper Isolation

UI components and hooks **never** invoke `fetch` or `httpClient` directly:

1. `httpClient.ts` performs typed HTTP `GET` requests with `AbortSignal` support and throws structured `HttpError` instances on non-2xx responses.
2. `book.dto.ts` models the raw Open Library API payload shapes (`/search.json`, `/works/{workId}.json`, `/authors/{authorId}.json`).
3. `book.mapper.ts` normalizes raw Open Library identifiers (stripping `/works/` and `/authors/` prefixes, resolving cover URLs `https://covers.openlibrary.org/b/id/{coverId}-M.jpg`, and flattening `{ type, value }` text objects) into clean UI models (`Book`, `BookDetails`, `Author`).
4. `bookRepository.ts` exposes `searchBooks`, `getBookById`, and `getAuthorById` for consumption exclusively by TanStack Query hooks.

---

## Server State vs. Client State

| Concern | Technology | Details |
| --- | --- | --- |
| **Server State** | `@tanstack/react-query` | Manages Open Library catalog search (`useBooksCatalogQuery` with `keepPreviousData`), work details (`useBookDetailsQuery`), hover prefetching (`usePrefetchBook`), and the dependent author query (`useAuthorQuery` with `enabled: Boolean(book?.authorId)`). |
| **Mutations** | `useMutation` | Wraps reading log saves, custom book creation, deletions, and demo resets with a simulated ~320ms async delay for visible `isPending` loading states, query invalidation, Zustand updates, and custom `Toast` notifications. |
| **Client State** | `zustand` + `persist` | Persists the user's personal library (`book-tracker-library`) and light/dark theme preference (`book-tracker-theme`) in `localStorage`. |
| **URL State** | `react-router` (`useSearchParams`) | Syncs catalog search query (`?q=`), genre/subject (`?subject=`), sort order (`?sort=`), and pagination (`?page=`). |

---

## Deployment (Vercel)

- **Live URL:** _[Add your Vercel deployment URL here — e.g. `https://book-tracker-app.vercel.app`]_
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** Ensure rewrites fall back to `/index.html` (configured in `vercel.json` if included).
