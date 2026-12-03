import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { Button } from '../../../shared/ui/Button';
import { Modal } from '../../../shared/ui/Modal';
import { useCreateCustomBookMutation } from '../hooks/useLibraryMutations';
import { customBookSchema, type CustomBookFormValues } from '../schemas/librarySchemas';
import { READING_STATUS_LABELS, type ReadingStatus } from '../store/useLibraryStore';
import './LibraryForms.scss';

export interface AddCustomBookModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STATUS_OPTIONS: ReadingStatus[] = ['want-to-read', 'reading', 'finished'];

function parseRequiredInt(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') {
    return Number(value);
  }
  return Number.NaN;
}

function parseNullableInt(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number') return Number.isNaN(value) ? null : value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;
    return Number(trimmed);
  }
  return Number.NaN;
}

export function AddCustomBookModal({ isOpen, onClose }: AddCustomBookModalProps) {
  const createMutation = useCreateCustomBookMutation();

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<CustomBookFormValues>({
    resolver: zodResolver(customBookSchema),
    defaultValues: {
      title: '',
      authorName: '',
      firstPublishYear: null,
      subject: '',
      status: 'want-to-read',
      rating: 0,
      currentPage: 0,
      totalPages: 250,
      notes: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        title: '',
        authorName: '',
        firstPublishYear: null,
        subject: '',
        status: 'want-to-read',
        rating: 0,
        currentPage: 0,
        totalPages: 250,
        notes: '',
      });
    }
  }, [isOpen, reset]);

  const currentRating = useWatch({ control, name: 'rating' });

  const onSubmit = async (values: CustomBookFormValues) => {
    await createMutation.mutateAsync({
      title: values.title.trim(),
      authorName: values.authorName.trim(),
      firstPublishYear: values.firstPublishYear,
      subjects: values.subject ? [values.subject.trim()] : [],
      status: values.status,
      rating: values.rating > 0 ? values.rating : null,
      currentPage: values.currentPage,
      totalPages: values.totalPages,
      notes: values.notes.trim(),
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Custom Book"
      description="Create a personal entry for books not listed in Open Library or private editions."
      size="lg"
    >
      <form className="library-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="library-form__row">
          <div className="form-field">
            <label className="form-field__label" htmlFor="custom-book-title">
              Book Title *
            </label>
            <input
              id="custom-book-title"
              type="text"
              className="form-field__input"
              placeholder="e.g. Refactoring UI"
              {...register('title')}
            />
            {errors.title && <p className="form-field__error">{errors.title.message}</p>}
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="custom-book-author">
              Author *
            </label>
            <input
              id="custom-book-author"
              type="text"
              className="form-field__input"
              placeholder="e.g. Adam Wathan, Steve Schoger"
              {...register('authorName')}
            />
            {errors.authorName && (
              <p className="form-field__error">{errors.authorName.message}</p>
            )}
          </div>
        </div>

        <div className="library-form__row">
          <div className="form-field">
            <label className="form-field__label" htmlFor="custom-book-year">
              Publish Year (optional)
            </label>
            <input
              id="custom-book-year"
              type="number"
              className="form-field__input"
              placeholder="e.g. 2018"
              {...register('firstPublishYear', { setValueAs: parseNullableInt })}
            />
            {errors.firstPublishYear && (
              <p className="form-field__error">{errors.firstPublishYear.message}</p>
            )}
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="custom-book-subject">
              Genre / Subject (optional)
            </label>
            <input
              id="custom-book-subject"
              type="text"
              className="form-field__input"
              placeholder="e.g. Design, Fiction, History"
              {...register('subject')}
            />
            {errors.subject && <p className="form-field__error">{errors.subject.message}</p>}
          </div>
        </div>

        <div className="library-form__row">
          <div className="form-field">
            <label className="form-field__label" htmlFor="custom-book-status">
              Reading Status
            </label>
            <select
              id="custom-book-status"
              className="form-field__select"
              {...register('status')}
            >
              {STATUS_OPTIONS.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {READING_STATUS_LABELS[statusOption]}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <span className="form-field__label">Personal Rating</span>
            <div className="library-form__stars" role="group" aria-label="Custom book rating">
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
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="library-form__row">
          <div className="form-field">
            <label className="form-field__label" htmlFor="custom-book-current-page">
              Current Page
            </label>
            <input
              id="custom-book-current-page"
              type="number"
              min={0}
              className="form-field__input"
              {...register('currentPage', { setValueAs: parseRequiredInt })}
            />
            {errors.currentPage && (
              <p className="form-field__error">{errors.currentPage.message}</p>
            )}
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="custom-book-total-pages">
              Total Pages
            </label>
            <input
              id="custom-book-total-pages"
              type="number"
              min={1}
              className="form-field__input"
              {...register('totalPages', { setValueAs: parseRequiredInt })}
            />
            {errors.totalPages && (
              <p className="form-field__error">{errors.totalPages.message}</p>
            )}
          </div>
        </div>

        <div className="form-field">
          <label className="form-field__label" htmlFor="custom-book-notes">
            Notes
          </label>
          <textarea
            id="custom-book-notes"
            className="form-field__textarea"
            placeholder="Why are you reading this book?"
            {...register('notes')}
          />
          {errors.notes && <p className="form-field__error">{errors.notes.message}</p>}
        </div>

        <div className="library-form__actions">
          <Button variant="ghost" onClick={onClose} disabled={createMutation.isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={createMutation.isPending}>
            Create Book
          </Button>
        </div>
      </form>
    </Modal>
  );
}
