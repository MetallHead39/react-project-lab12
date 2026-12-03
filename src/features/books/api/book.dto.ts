export type OpenLibraryTextValueDto =
  | string
  | {
      type?: string;
      value?: string;
    };

export interface OpenLibrarySearchDocDto {
  key?: string;
  title?: string;
  author_name?: string[];
  author_key?: string[];
  first_publish_year?: number;
  cover_i?: number;
  edition_count?: number;
  subject?: string[];
  number_of_pages_median?: number;
  ratings_average?: number;
  ratings_count?: number;
}

export interface OpenLibrarySearchResponseDto {
  numFound?: number;
  start?: number;
  docs?: OpenLibrarySearchDocDto[];
}

export interface OpenLibraryWorkAuthorRefDto {
  author?: {
    key?: string;
  };
  type?: {
    key?: string;
  };
}

export interface OpenLibraryWorkDto {
  key?: string;
  title?: string;
  description?: OpenLibraryTextValueDto;
  covers?: number[];
  subjects?: string[];
  first_publish_date?: string;
  authors?: OpenLibraryWorkAuthorRefDto[];
}

export interface OpenLibraryAuthorLinkDto {
  title?: string;
  url?: string;
}

export interface OpenLibraryAuthorDto {
  key?: string;
  name?: string;
  personal_name?: string;
  birth_date?: string;
  death_date?: string;
  bio?: OpenLibraryTextValueDto;
  photos?: number[];
  wikipedia?: string;
  links?: OpenLibraryAuthorLinkDto[];
}
