import { httpClient } from '../../../shared/api/httpClient';
import type {
  OpenLibraryAuthorDto,
  OpenLibrarySearchResponseDto,
  OpenLibraryWorkDto,
} from './book.dto';
import {
  mapAuthorDtoToAuthor,
  mapSearchResponseToCatalog,
  mapWorkDtoToBookDetails,
  type Author,
  type BookDetails,
  type BooksSearchResult,
} from './book.mapper';

export type BookSortOption = '' | 'rating' | 'new' | 'old' | 'editions';

export interface BooksSearchParams {
  q: string;
  subject: string;
  sort: BookSortOption;
  page: number;
  limit?: number;
}

export const DEFAULT_CATALOG_QUERY = 'programming';
export const CATALOG_PAGE_SIZE = 12;

export const bookRepository = {
  async searchBooks(
    params: BooksSearchParams,
    signal?: AbortSignal
  ): Promise<BooksSearchResult> {
    const limit = params.limit ?? CATALOG_PAGE_SIZE;
    const effectiveQuery = params.q.trim() || DEFAULT_CATALOG_QUERY;

    const dto = await httpClient.get<OpenLibrarySearchResponseDto>('/search.json', {
      signal,
      params: {
        q: effectiveQuery,
        subject: params.subject || undefined,
        sort: params.sort || undefined,
        page: params.page,
        limit,
      },
    });

    return mapSearchResponseToCatalog(dto, params.page, limit);
  },

  async getBookById(workId: string, signal?: AbortSignal): Promise<BookDetails> {
    const normalizedId = workId.replace(/^\/?works\//, '').trim();
    const dto = await httpClient.get<OpenLibraryWorkDto>(`/works/${normalizedId}.json`, {
      signal,
    });
    return mapWorkDtoToBookDetails(dto);
  },

  async getAuthorById(authorId: string, signal?: AbortSignal): Promise<Author> {
    const normalizedId = authorId.replace(/^\/?authors\//, '').trim();
    const dto = await httpClient.get<OpenLibraryAuthorDto>(`/authors/${normalizedId}.json`, {
      signal,
    });
    return mapAuthorDtoToAuthor(dto);
  },
};
