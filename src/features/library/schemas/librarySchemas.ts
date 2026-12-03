import { z } from 'zod';

const MAX_BOOK_YEAR = new Date().getFullYear() + 1;

export const readingStatusSchema = z.enum(['want-to-read', 'reading', 'finished']);

export const readingLogSchema = z
  .object({
    status: readingStatusSchema,
    rating: z.number().int().min(0).max(5),
    currentPage: z
      .number({ error: 'Enter a valid page number' })
      .int('Page must be a whole number')
      .min(0, 'Current page cannot be negative'),
    totalPages: z
      .number({ error: 'Enter a valid total page count' })
      .int('Total pages must be a whole number')
      .min(1, 'Total pages must be at least 1')
      .max(25000, 'Total pages cannot exceed 25,000'),
    notes: z.string().max(1000, 'Notes cannot exceed 1,000 characters'),
  })
  .refine((values) => values.currentPage <= values.totalPages, {
    message: 'Current page cannot exceed total pages',
    path: ['currentPage'],
  });

export type ReadingLogFormValues = z.infer<typeof readingLogSchema>;

export const customBookSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, 'Title must be at least 2 characters')
      .max(140, 'Title cannot exceed 140 characters'),
    authorName: z
      .string()
      .trim()
      .min(2, 'Author name must be at least 2 characters')
      .max(100, 'Author name cannot exceed 100 characters'),
    firstPublishYear: z
      .number({ error: 'Enter a valid publication year' })
      .int('Year must be a whole number')
      .min(1000, 'Year must be 1000 or later')
      .max(MAX_BOOK_YEAR, `Year cannot exceed ${MAX_BOOK_YEAR}`)
      .nullable(),
    subject: z.string().trim().max(60, 'Subject cannot exceed 60 characters'),
    status: readingStatusSchema,
    rating: z.number().int().min(0).max(5),
    currentPage: z
      .number({ error: 'Enter a valid page number' })
      .int('Page must be a whole number')
      .min(0, 'Current page cannot be negative'),
    totalPages: z
      .number({ error: 'Enter a valid total page count' })
      .int('Total pages must be a whole number')
      .min(1, 'Total pages must be at least 1')
      .max(25000, 'Total pages cannot exceed 25,000'),
    notes: z.string().max(1000, 'Notes cannot exceed 1,000 characters'),
  })
  .refine((values) => values.currentPage <= values.totalPages, {
    message: 'Current page cannot exceed total pages',
    path: ['currentPage'],
  });

export type CustomBookFormValues = z.infer<typeof customBookSchema>;
