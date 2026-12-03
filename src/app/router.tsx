import { lazy } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import { AppLayout } from './AppLayout';

const CatalogPage = lazy(() => import('../features/books/pages/CatalogPage'));
const BookDetailsPage = lazy(() => import('../features/books/pages/BookDetailsPage'));
const MyLibraryPage = lazy(() => import('../features/library/pages/MyLibraryPage'));
const AboutPage = lazy(() => import('../features/settings/pages/AboutPage'));
const NotFoundPage = lazy(() => import('./NotFoundPage'));

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/books" replace />,
      },
      {
        path: 'books',
        element: <CatalogPage />,
      },
      {
        path: 'books/:workId',
        element: <BookDetailsPage />,
      },
      {
        path: 'library',
        element: <MyLibraryPage />,
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
