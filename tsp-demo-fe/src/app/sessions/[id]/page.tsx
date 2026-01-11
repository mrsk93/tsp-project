'use client';

import { useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { usePolling } from '@/hooks/usePolling';
import { sessionApi } from '@/lib/api';
import { Session } from '@/types/session';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { ProcessingStatus } from '@/components/session/ProcessingStatus';
import { TranscriptView } from '@/components/session/TranscriptView';
import { SummaryView } from '@/components/session/SummaryView';
import { VectorizationBadge } from '@/components/session/VectorizationBadge';
import { formatDate, formatFileSize, formatDuration } from '@/lib/utils';

export default function SessionDetailPage() {
  const params = useParams();
  const sessionId = params.id as string;

  const fetchSession = useCallback(() => sessionApi.getById(sessionId), [sessionId]);

  const { data: session, isLoading, error } = usePolling<Session>(fetchSession, {
    interval: 2000,
    enabled: !!sessionId,
    stopCondition: (s) => s.status === 'completed' || s.status === 'failed',
  });

  if (isLoading && !session) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error && !session) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent>
            <div className="text-center py-8">
              <svg
                className="w-12 h-12 text-destructive mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h2 className="text-lg font-semibold text-foreground mb-2">Failed to load session</h2>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Link href="/sessions">
                <Button variant="outline">Back to Sessions</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!session) return null;

  const isProcessing = session.status !== 'completed' && session.status !== 'failed';

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/sessions"
          className="text-sm text-muted-foreground hover:text-foreground flex items-center mb-2"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Sessions
        </Link>
        <h1 className="text-2xl font-bold text-foreground">{session.filename}</h1>
        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
          <span>{formatDate(session.createdAt)}</span>
          {session.fileSizeBytes && <span>{formatFileSize(session.fileSizeBytes)}</span>}
          {session.durationSeconds && <span>{formatDuration(session.durationSeconds)}</span>}
        </div>
      </div>

      <div className="space-y-6">
        {/* Processing Status */}
        {isProcessing && (
          <Card>
            <CardHeader>
              <CardTitle>Processing Status</CardTitle>
            </CardHeader>
            <CardContent>
              <ProcessingStatus status={session.status} error={session.errorMessage} />
            </CardContent>
          </Card>
        )}

        {/* Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Session Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <SummaryView summary={session.summary} />
          </CardContent>
        </Card>

        {/* Transcript */}
        <Card>
          <CardHeader>
            <CardTitle>
              Transcript
              {session.speakerCount > 0 && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  ({session.speakerCount} speakers)
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-[500px] overflow-y-auto">
              <TranscriptView
                transcriptRaw={session.transcriptRaw}
                transcriptSegments={session.transcriptSegments}
              />
            </div>
          </CardContent>
        </Card>

        {/* Vectorization Status */}
        <Card>
          <CardHeader>
            <CardTitle>Search Status</CardTitle>
          </CardHeader>
          <CardContent>
            <VectorizationBadge isVectorized={session.isVectorized} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
