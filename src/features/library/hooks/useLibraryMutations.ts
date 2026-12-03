import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '../../../shared/ui/toastStore';
import { booksKeys } from '../../books/hooks/useBooksQueries';
import {
  useLibraryStore,
  type LibraryBookEntry,
  type UpsertLibraryBookInput,
} from '../store/useLibraryStore';

const SIMULATED_DELAY_MS = 320;

function waitForMutationDelay(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, SIMULATED_DELAY_MS);
  });
}

export function useSaveReadingLogMutation() {
  const queryClient = useQueryClient();
  const upsertEntry = useLibraryStore((state) => state.upsertEntry);

  return useMutation({
    mutationFn: async (input: UpsertLibraryBookInput): Promise<LibraryBookEntry> => {
      await waitForMutationDelay();
      return upsertEntry(input);
    },
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({ queryKey: booksKeys.all });
      toast.success('Library updated', `"${saved.title}" was saved to your personal library.`);
    },
    onError: () => {
      toast.error('Save failed', 'Could not save your reading log. Please try again.');
    },
  });
}

export function useCreateCustomBookMutation() {
  const queryClient = useQueryClient();
  const upsertEntry = useLibraryStore((state) => state.upsertEntry);

  return useMutation({
    mutationFn: async (
      input: Omit<UpsertLibraryBookInput, 'id' | 'isCustom' | 'coverUrl'>
    ): Promise<LibraryBookEntry> => {
      await waitForMutationDelay();
      const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      return upsertEntry({
        ...input,
        id,
        coverUrl: null,
        isCustom: true,
      });
    },
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: booksKeys.all });
      toast.success('Custom book added', `"${created.title}" is now in your library.`);
    },
    onError: () => {
      toast.error('Creation failed', 'Could not create the custom book.');
    },
  });
}

export function useDeleteLibraryBookMutation() {
  const queryClient = useQueryClient();
  const removeEntry = useLibraryStore((state) => state.removeEntry);

  return useMutation({
    mutationFn: async (payload: { id: string; title: string }): Promise<string> => {
      await waitForMutationDelay();
      removeEntry(payload.id);
      return payload.title;
    },
    onSuccess: (title) => {
      void queryClient.invalidateQueries({ queryKey: booksKeys.all });
      toast.info('Removed from library', `"${title}" was removed from your library.`);
    },
    onError: () => {
      toast.error('Removal failed', 'Could not remove the book from your library.');
    },
  });
}

export function useResetDemoLibraryMutation() {
  const queryClient = useQueryClient();
  const resetDemoData = useLibraryStore((state) => state.resetDemoData);

  return useMutation({
    mutationFn: async (): Promise<void> => {
      await waitForMutationDelay();
      resetDemoData();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: booksKeys.all });
      toast.success('Demo library restored', 'Your personal library has been reset to sample books.');
    },
    onError: () => {
      toast.error('Reset failed', 'Could not reset the demo library.');
    },
  });
}
