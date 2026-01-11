'use client';

import { useState, useEffect, useCallback } from 'react';
import { sessionApi } from '@/lib/api';
import { SessionListItem } from '@/types/session';

interface UseSessionsReturn {
  sessions: SessionListItem[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useSessions(): UseSessionsReturn {
  const [sessions, setSessions] = useState<SessionListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSessions = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await sessionApi.getAll();
      setSessions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch sessions');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  return { sessions, isLoading, error, refetch: fetchSessions };
}
