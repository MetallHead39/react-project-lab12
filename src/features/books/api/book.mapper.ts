import type {
  OpenLibraryAuthorDto,
  OpenLibrarySearchDocDto,
  OpenLibrarySearchResponseDto,
  OpenLibraryTextValueDto,
  OpenLibraryWorkDto,
} from './book.dto';

export interface Book {
  id: string;
  title: string;
  authorName: string;
  authorId: string | null;
  firstPublishYear: number | null;
  coverUrl: string | null;
  editionCount: number;
  subjects: string[];
  pageCount: number | null;
  ratingAverage: number | null;
  ratingCount: number;
}

export interface BooksSearchResult {
  books: Book[];
  totalFound: number;
  page: number;
  totalPages: number;
}

export interface BookDetails {
  id: string;
  title: string;
  description: string | null;
  coverUrl: string | null;
  subjects: string[];
  firstPublishDate: string | null;
  authorId: string | null;
}

export interface Author {
  id: string;
  name: string;
  bio: string | null;
  birthDate: string | null;
  deathDate: string | null;
  photoUrl: string | null;
  wikipediaUrl: string | null;
}

export function extractWorkId(rawKey?: string): string {
  if (!rawKey) return '';
  return rawKey.replace(/^\/?works\//, '').trim();
}

export function extractAuthorId(rawKey?: string): string | null {
  if (!rawKey) return null;
  const cleaned = rawKey.replace(/^\/?authors\//, '').trim();
  return cleaned || null;
}

export function buildCoverUrl(coverId?: number): string | null {
  if (!coverId || coverId <= 0) return null;
  return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
}

export function buildAuthorPhotoUrl(photoId?: number): string | null {
  if (!photoId || photoId <= 0) return null;
  return `https://covers.openlibrary.org/a/id/${photoId}-M.jpg`;
}

function extractTextValue(field?: OpenLibraryTextValueDto): string | null {
  if (!field) return null;
  if (typeof field === 'string') {
    const trimmed = field.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (typeof field.value === 'string') {
    const trimmed = field.value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
}

export function mapSearchDocToBook(doc: OpenLibrarySearchDocDto): Book {
  const id = extractWorkId(doc.key);
  const firstAuthorKey = doc.author_key?.[0];
  const authorName =
    doc.author_name && doc.author_name.length > 0
      ? doc.author_name.slice(0, 2).join(', ')
      : 'Unknown Author';

  return {
    id,
    title: doc.title?.trim() || 'Untitled Work',
    authorName,
    authorId: extractAuthorId(firstAuthorKey),
    firstPublishYear: typeof doc.first_publish_year === 'number' ? doc.first_publish_year : null,
    coverUrl: buildCoverUrl(doc.cover_i),
    editionCount: typeof doc.edition_count === 'number' ? doc.edition_count : 1,
    subjects: Array.isArray(doc.subject) ? doc.subject.slice(0, 4) : [],
    pageCount:
      typeof doc.number_of_pages_median === 'number' && doc.number_of_pages_median > 0
        ? doc.number_of_pages_median
        : null,
    ratingAverage:
      typeof doc.ratings_average === 'number' ? Number(doc.ratings_average.toFixed(1)) : null,
    ratingCount: typeof doc.ratings_count === 'number' ? doc.ratings_count : 0,
  };
}

export function mapSearchResponseToCatalog(
  dto: OpenLibrarySearchResponseDto,
  page: number,
  limit: number
): BooksSearchResult {
  const docs = Array.isArray(dto.docs) ? dto.docs : [];
  const books = docs.map(mapSearchDocToBook).filter((book) => book.id.length > 0);
  const totalFound = typeof dto.numFound === 'number' ? dto.numFound : books.length;
  const totalPages = Math.max(1, Math.ceil(totalFound / limit));

  return {
    books,
    totalFound,
    page,
    totalPages,
  };
}

export function mapWorkDtoToBookDetails(dto: OpenLibraryWorkDto): BookDetails {
  const firstAuthorRef = dto.authors?.[0]?.author?.key;
  const firstCoverId = dto.covers?.find((coverId) => coverId > 0);

  return {
    id: extractWorkId(dto.key),
    title: dto.title?.trim() || 'Untitled Work',
    description: extractTextValue(dto.description),
    coverUrl: buildCoverUrl(firstCoverId),
    subjects: Array.isArray(dto.subjects) ? dto.subjects.slice(0, 12) : [],
    firstPublishDate: dto.first_publish_date?.trim() || null,
    authorId: extractAuthorId(firstAuthorRef),
  };
}

export function mapAuthorDtoToAuthor(dto: OpenLibraryAuthorDto): Author {
  const firstPhotoId = dto.photos?.find((photoId) => photoId > 0);
  const wikipediaFromLinks = dto.links?.find((link) =>
    link.url?.toLowerCase().includes('wikipedia.org')
  )?.url;

  return {
    id: extractAuthorId(dto.key) ?? '',
    name: dto.name?.trim() || dto.personal_name?.trim() || 'Unknown Author',
    bio: extractTextValue(dto.bio),
    birthDate: dto.birth_date?.trim() || null,
    deathDate: dto.death_date?.trim() || null,
    photoUrl: buildAuthorPhotoUrl(firstPhotoId),
    wikipediaUrl: dto.wikipedia?.trim() || wikipediaFromLinks || null,
  };
}
