import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';

interface UseApiOptions<T> {
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
  showErrorToast?: boolean;
  showSuccessToast?: boolean;
  successMessage?: string;
}

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
}

interface UseApiReturn<T> extends UseApiState<T> {
  execute: (...args: any[]) => Promise<T | null>;
  reset: () => void;
}

export function useApi<T>(
  apiCall: (...args: any[]) => Promise<{ success: boolean; data: T }>,
  options: UseApiOptions<T> = {}
): UseApiReturn<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const {
    onSuccess,
    onError,
    showErrorToast = true,
    showSuccessToast = false,
    successMessage = 'Operation successful',
  } = options;

  const execute = useCallback(
    async (...args: any[]): Promise<T | null> => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiCall(...args);
        if (response.success) {
          const result = response.data;
          setData(result);
          if (onSuccess) onSuccess(result);
          if (showSuccessToast) toast.success(successMessage);
          return result;
        } else {
          throw new Error('Operation failed');
        }
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        setError(error);
        if (onError) onError(error);
        if (showErrorToast) toast.error(error.message || 'Something went wrong');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [apiCall, onSuccess, onError, showErrorToast, showSuccessToast, successMessage]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, execute, reset };
}

interface UsePaginatedOptions<T> extends UseApiOptions<{ data: T[]; pagination: any }> {
  initialPage?: number;
  initialLimit?: number;
}

interface UsePaginatedReturn<T> {
  data: { data: T[]; pagination: any } | null;
  loading: boolean;
  error: Error | null;
  page: number;
  limit: number;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  execute: (params?: Record<string, any>) => Promise<{ data: T[]; pagination: any } | null>;
  reset: () => void;
}

export function usePaginatedApi<T>(
  apiCall: (params: any) => Promise<{ success: boolean; data: T[]; pagination: any }>,
  options: UsePaginatedOptions<T> = {}
): UsePaginatedReturn<T> {
  const [page, setPage] = useState(options.initialPage || 1);
  const [limit, setLimit] = useState(options.initialLimit || 10);
  const [data, setData] = useState<{ data: T[]; pagination: any } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const { onSuccess, onError, showErrorToast = true, showSuccessToast = false, successMessage } = options;

  const execute = useCallback(
    async (params?: Record<string, any>) => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiCall({ page, limit, ...params });
        if (response.success) {
          const result = { data: response.data, pagination: response.pagination };
          setData(result);
          if (onSuccess) onSuccess(result);
          if (showSuccessToast && successMessage) toast.success(successMessage);
          return result;
        } else {
          throw new Error('Operation failed');
        }
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        setError(error);
        if (onError) onError(error);
        if (showErrorToast) toast.error(error.message || 'Something went wrong');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [apiCall, page, limit, onSuccess, onError, showErrorToast, showSuccessToast, successMessage]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
    setPage(1);
  }, []);

  return { data, loading, error, page, limit, setPage, setLimit, execute, reset };
}