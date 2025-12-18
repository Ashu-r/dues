import { useCallback, useEffect, useState } from 'react';

// The fetch function now only takes limit and offset, and any *other* parameters
// it needs should be closed over by useCallback in the component using usePaginatedData.
interface FetchFunction<T> {
  (limit: number, offset: number): Promise<T[]>;
}

export function usePaginatedData<T>(
  fetchFunction: FetchFunction<T>,
  pageSize = 20,
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState<unknown | null>(null);

  const loadData = useCallback(
    async (currentOffset: number, shouldAppend: boolean) => {
      if (shouldAppend) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const result = await fetchFunction(pageSize, currentOffset); // Only limit and offset here

        if (result.length < pageSize) {
          setHasMore(false);
        }

        setData((prev) => (shouldAppend ? [...prev, ...result] : result));
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [fetchFunction, pageSize], // fetchFunction must be stable
  );

  // Initial load or when fetchFunction/pageSize change (which implies dependencies of fetchFunction changed)
  useEffect(() => {
    setOffset(0);
    setHasMore(true);
    // Clear data only if fetchFunction or pageSize change, not just on any render
    // This is handled by loadData(0, false) which replaces data.
    loadData(0, false);
  }, [loadData]);

  const loadMore = useCallback(() => {
    if (!loading && !loadingMore && hasMore) {
      const newOffset = offset + pageSize;
      setOffset(newOffset);
      loadData(newOffset, true);
    }
  }, [loading, loadingMore, hasMore, offset, pageSize, loadData]);

  const refresh = useCallback(() => {
    setOffset(0);
    setHasMore(true);
    loadData(0, false);
  }, [loadData]);

  return {
    data,
    loading,
    loadingMore,
    hasMore,
    error,
    loadMore,
    refresh,
    setData,
  };
}
