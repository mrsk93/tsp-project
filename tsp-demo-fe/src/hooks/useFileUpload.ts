'use client';

import { useState, useCallback } from 'react';
import { uploadFile } from '@/lib/api';
import { SessionStatus } from '@/types/session';

interface UseFileUploadReturn {
  file: File | null;
  progress: number;
  isUploading: boolean;
  error: string | null;
  sessionId: string | null;
  status: SessionStatus | null;
  selectFile: (file: File) => void;
  upload: () => Promise<void>;
  reset: () => void;
}

export function useFileUpload(): UseFileUploadReturn {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [status, setStatus] = useState<SessionStatus | null>(null);

  const selectFile = useCallback((selectedFile: File) => {
    setFile(selectedFile);
    setError(null);
    setProgress(0);
    setSessionId(null);
    setStatus(null);
  }, []);

  const upload = useCallback(async () => {
    if (!file) {
      setError('No file selected');
      return;
    }

    setIsUploading(true);
    setError(null);
    setProgress(0);

    try {
      const response = await uploadFile(file, setProgress);
      setSessionId(response.sessionId);
      setStatus(response.status);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  }, [file]);

  const reset = useCallback(() => {
    setFile(null);
    setProgress(0);
    setIsUploading(false);
    setError(null);
    setSessionId(null);
    setStatus(null);
  }, []);

  return {
    file,
    progress,
    isUploading,
    error,
    sessionId,
    status,
    selectFile,
    upload,
    reset,
  };
}
