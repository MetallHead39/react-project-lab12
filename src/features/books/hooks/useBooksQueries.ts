import { useCallback } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { bookRepository, type BooksSearchParams } from '../api/bookRepository';

export const booksKeys = {
  all: ['books'] as const,
  catalog: (params: BooksSearchParams) => [...booksKeys.all, 'catalog', params] as const,
  detail: (workId: string) => [...booksKeys.all, 'detail', workId] as const,
  author: (authorId: string) => [...booksKeys.all, 'author', authorId] as const,
};

export function useBooksCatalogQuery(params: BooksSearchParams) {
  return useQuery({
    queryKey: booksKeys.catalog(params),
    queryFn: ({ signal }) => bookRepository.searchBooks(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 3 * 60 * 1000,
  });
}

export function useBookDetailsQuery(workId: string | undefined) {
  return useQuery({
    queryKey: booksKeys.detail(workId ?? ''),
    queryFn: ({ signal }) => bookRepository.getBookById(workId ?? '', signal),
    enabled: Boolean(workId),
    staleTime: 5 * 60 * 1000,
  });
}

export function useAuthorQuery(authorId: string | null | undefined) {
  return useQuery({
    queryKey: booksKeys.author(authorId ?? ''),
    queryFn: ({ signal }) => bookRepository.getAuthorById(authorId ?? '', signal),
    enabled: Boolean(authorId),
    staleTime: 10 * 60 * 1000,
  });
}

export function usePrefetchBook() {
  const queryClient = useQueryClient();

  return useCallback(
    (workId: string) => {
      if (!workId) return;
      void queryClient.prefetchQuery({
        queryKey: booksKeys.detail(workId),
        queryFn: ({ signal }) => bookRepository.getBookById(workId, signal),
        staleTime: 5 * 60 * 1000,
      });
    },
    [queryClient]
  );
}
