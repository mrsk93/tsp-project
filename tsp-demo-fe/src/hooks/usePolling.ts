'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface UsePollingOptions<T> {
  interval?: number;
  enabled?: boolean;
  stopCondition?: (data: T) => boolean;
}

interface UsePollingReturn<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function usePolling<T>(
  fetchFn: () => Promise<T>,
  options: UsePollingOptions<T> = {},
): UsePollingReturn<T> {
  const { interval = 2000, enabled = true, stopCondition } = options;

  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const shouldStopRef = useRef(false);
  const isMountedRef = useRef(true);

  const poll = useCallback(async () => {
    if (shouldStopRef.current || !isMountedRef.current) return;

    try {
      setIsLoading(true);
      const result = await fetchFn();

      if (!isMountedRef.current) return;

      setData(result);
      setError(null);

      // Check stop condition
      if (stopCondition && stopCondition(result)) {
        shouldStopRef.current = true;
      }
    } catch (err) {
      if (isMountedRef.current) {
        setError(err instanceof Error ? err.message : 'Failed to fetch');
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [fetchFn, stopCondition]);

  const refetch = useCallback(() => {
    shouldStopRef.current = false;
    poll();
  }, [poll]);

  useEffect(() => {
    isMountedRef.current = true;
    shouldStopRef.current = false;

    if (!enabled) return;

    // Initial fetch
    poll();

    // Set up polling interval
    const intervalId = setInterval(() => {
      if (!shouldStopRef.current && isMountedRef.current) {
        poll();
      }
    }, interval);

    return () => {
      isMountedRef.current = false;
      clearInterval(intervalId);
    };
  }, [enabled, interval, poll]);

  return { data, isLoading, error, refetch };
}
