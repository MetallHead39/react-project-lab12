import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ReadingStatus = 'want-to-read' | 'reading' | 'finished';

export const READING_STATUS_LABELS: Record<ReadingStatus, string> = {
  'want-to-read': 'Want to Read',
  reading: 'Reading',
  finished: 'Finished',
};

export interface LibraryBookEntry {
  id: string;
  title: string;
  authorName: string;
  coverUrl: string | null;
  firstPublishYear: number | null;
  subjects: string[];
  isCustom: boolean;
  status: ReadingStatus;
  rating: number | null;
  currentPage: number;
  totalPages: number;
  notes: string;
  addedAt: string;
  updatedAt: string;
}

export interface UpsertLibraryBookInput {
  id: string;
  title: string;
  authorName: string;
  coverUrl: string | null;
  firstPublishYear: number | null;
  subjects: string[];
  isCustom: boolean;
  status: ReadingStatus;
  rating: number | null;
  currentPage: number;
  totalPages: number;
  notes: string;
}

const DEMO_TIMESTAMP = '2026-01-15T10:00:00.000Z';

export const INITIAL_DEMO_BOOKS: LibraryBookEntry[] = [
  {
    id: 'custom-demo-1',
    title: 'Designing Data-Intensive Applications',
    authorName: 'Martin Kleppmann',
    coverUrl: null,
    firstPublishYear: 2017,
    subjects: ['Distributed Systems', 'Databases', 'Software Architecture'],
    isCustom: true,
    status: 'reading',
    rating: 5,
    currentPage: 312,
    totalPages: 611,
    notes: 'Chapters on replication and consensus are crystal clear.',
    addedAt: DEMO_TIMESTAMP,
    updatedAt: DEMO_TIMESTAMP,
  },
  {
    id: 'custom-demo-2',
    title: 'The Pragmatic Programmer',
    authorName: 'David Thomas, Andrew Hunt',
    coverUrl: null,
    firstPublishYear: 1999,
    subjects: ['Software Engineering', 'Craftsmanship'],
    isCustom: true,
    status: 'finished',
    rating: 5,
    currentPage: 352,
    totalPages: 352,
    notes: 'Timeless advice on orthogonality, tracer bullets, and pragmatic habits.',
    addedAt: DEMO_TIMESTAMP,
    updatedAt: DEMO_TIMESTAMP,
  },
  {
    id: 'custom-demo-3',
    title: 'Clean Architecture',
    authorName: 'Robert C. Martin',
    coverUrl: null,
    firstPublishYear: 2017,
    subjects: ['Software Design', 'Architecture'],
    isCustom: true,
    status: 'want-to-read',
    rating: null,
    currentPage: 0,
    totalPages: 432,
    notes: 'Queued up for next month study group.',
    addedAt: DEMO_TIMESTAMP,
    updatedAt: DEMO_TIMESTAMP,
  },
];

interface LibraryState {
  entries: LibraryBookEntry[];
  upsertEntry: (input: UpsertLibraryBookInput) => LibraryBookEntry;
  removeEntry: (id: string) => void;
  resetDemoData: () => void;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      entries: INITIAL_DEMO_BOOKS,

      upsertEntry: (input) => {
        const now = new Date().toISOString();
        const existing = get().entries.find((item) => item.id === input.id);
        const nextEntry: LibraryBookEntry = {
          ...input,
          addedAt: existing?.addedAt ?? now,
          updatedAt: now,
        };

        set((state) => ({
          entries: existing
            ? state.entries.map((item) => (item.id === input.id ? nextEntry : item))
            : [nextEntry, ...state.entries],
        }));

        return nextEntry;
      },

      removeEntry: (id) => {
        set((state) => ({
          entries: state.entries.filter((item) => item.id !== id),
        }));
      },

      resetDemoData: () => {
        set({ entries: INITIAL_DEMO_BOOKS });
      },
    }),
    {
      name: 'book-tracker-library',
    }
  )
);
