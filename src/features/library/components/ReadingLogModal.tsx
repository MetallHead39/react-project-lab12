import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { Button } from '../../../shared/ui/Button';
import { Modal } from '../../../shared/ui/Modal';
import { useSaveReadingLogMutation } from '../hooks/useLibraryMutations';
import { readingLogSchema, type ReadingLogFormValues } from '../schemas/librarySchemas';
import { READING_STATUS_LABELS, useLibraryStore, type ReadingStatus } from '../store/useLibraryStore';
import './LibraryForms.scss';

export interface ReadingLogBookTarget {
  id: string;
  title: string;
  authorName: string;
  coverUrl: string | null;
  firstPublishYear: number | null;
  subjects: string[];
  pageCount?: number | null;
  isCustom?: boolean;
}

export interface ReadingLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: ReadingLogBookTarget | null;
}

const STATUS_OPTIONS: ReadingStatus[] = ['want-to-read', 'reading', 'finished'];

function parseIntegerInput(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') {
    return Number(value);
  }
  return Number.NaN;
}

export function ReadingLogModal({ isOpen, onClose, book }: ReadingLogModalProps) {
  const existingEntry = useLibraryStore((state) =>
    book ? state.entries.find((entry) => entry.id === book.id) : undefined
  );
  const saveMutation = useSaveReadingLogMutation();

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<ReadingLogFormValues>({
    resolver: zodResolver(readingLogSchema),
    defaultValues: {
      status: 'want-to-read',
      rating: 0,
      currentPage: 0,
      totalPages: 300,
      notes: '',
    },
  });

  useEffect(() => {
    if (!isOpen || !book) return;

    reset({
      status: existingEntry?.status ?? 'want-to-read',
      rating: existingEntry?.rating ?? 0,
      currentPage: existingEntry?.currentPage ?? 0,
      totalPages: existingEntry?.totalPages ?? book.pageCount ?? 300,
      notes: existingEntry?.notes ?? '',
    });
  }, [isOpen, book, existingEntry, reset]);

  const currentRating = useWatch({ control, name: 'rating' });

  const onSubmit = async (values: ReadingLogFormValues) => {
    if (!book) return;

    await saveMutation.mutateAsync({
      id: book.id,
      title: book.title,
      authorName: book.authorName,
      coverUrl: book.coverUrl,
      firstPublishYear: book.firstPublishYear,
      subjects: book.subjects,
      isCustom: book.isCustom ?? existingEntry?.isCustom ?? false,
      status: values.status,
      rating: values.rating > 0 ? values.rating : null,
      currentPage: values.currentPage,
      totalPages: values.totalPages,
      notes: values.notes.trim(),
    });

    onClose();
  };

  if (!book) {
    return null;
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={existingEntry ? 'Update Reading Log' : 'Add to My Library'}
      description="Track your reading status, page progress, rating, and personal reflections."
    >
      <form className="library-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="library-form__book-banner">
          <p className="library-form__book-title">{book.title}</p>
          <p className="library-form__book-author">by {book.authorName}</p>
        </div>

        <div className="form-field">
          <label className="form-field__label" htmlFor="reading-log-status">
            Reading Status
          </label>
          <select
            id="reading-log-status"
            className="form-field__select"
            {...register('status')}
          >
            {STATUS_OPTIONS.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {READING_STATUS_LABELS[statusOption]}
              </option>
            ))}
          </select>
          {errors.status && <p className="form-field__error">{errors.status.message}</p>}
        </div>

        <div className="form-field">
          <span className="form-field__label">Personal Rating</span>
          <div className="library-form__stars" role="group" aria-label="Book rating from 1 to 5 stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`library-form__star-btn ${
                  currentRating >= star ? 'library-form__star-btn--active' : ''
                }`}
                onClick={() => setValue('rating', star, { shouldValidate: true })}
                aria-label={`Rate ${star} out of 5 stars`}
                aria-pressed={currentRating === star}
              >
                ★
              </button>
            ))}
            {currentRating > 0 && (
              <button
                type="button"
                className="library-form__star-clear"
                onClick={() => setValue('rating', 0, { shouldValidate: true })}
              >
                Clear ({currentRating}/5)
              </button>
            )}
          </div>
          {errors.rating && <p className="form-field__error">{errors.rating.message}</p>}
        </div>

        <div className="library-form__row">
          <div className="form-field">
            <label className="form-field__label" htmlFor="reading-log-current-page">
              Current Page
            </label>
            <input
              id="reading-log-current-page"
              type="number"
              min={0}
              className="form-field__input"
              {...register('currentPage', { setValueAs: parseIntegerInput })}
            />
            {errors.currentPage && (
              <p className="form-field__error">{errors.currentPage.message}</p>
            )}
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="reading-log-total-pages">
              Total Pages
            </label>
            <input
              id="reading-log-total-pages"
              type="number"
              min={1}
              className="form-field__input"
              {...register('totalPages', { setValueAs: parseIntegerInput })}
            />
            {errors.totalPages && (
              <p className="form-field__error">{errors.totalPages.message}</p>
            )}
          </div>
        </div>

        <div className="form-field">
          <label className="form-field__label" htmlFor="reading-log-notes">
            Personal Notes
          </label>
          <textarea
            id="reading-log-notes"
            className="form-field__textarea"
            placeholder="Key takeaways, favorite quotes, or reading reminders..."
            {...register('notes')}
          />
          {errors.notes && <p className="form-field__error">{errors.notes.message}</p>}
        </div>

        <div className="library-form__actions">
          <Button variant="ghost" onClick={onClose} disabled={saveMutation.isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={saveMutation.isPending}>
            {existingEntry ? 'Save Changes' : 'Add to Library'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
