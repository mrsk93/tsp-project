import Link from 'next/link';
import { SessionListItem, SessionStatus } from '@/types/session';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';

interface SessionCardProps {
  session: SessionListItem;
}

function getStatusBadge(status: SessionStatus) {
  const configs: Record<SessionStatus, { label: string; variant: 'default' | 'success' | 'warning' | 'error' | 'info' }> = {
    pending: { label: 'Pending', variant: 'default' },
    transcribing: { label: 'Transcribing', variant: 'info' },
    detecting_speakers: { label: 'Detecting Speakers', variant: 'info' },
    summarizing: { label: 'Summarizing', variant: 'info' },
    vectorizing: { label: 'Vectorizing', variant: 'info' },
    completed: { label: 'Completed', variant: 'success' },
    failed: { label: 'Failed', variant: 'error' },
  };

  const config = configs[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

export function SessionCard({ session }: SessionCardProps) {
  return (
    <Link href={`/sessions/${session.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-foreground truncate">{session.filename}</h3>
            <p className="text-sm text-muted-foreground">{formatDate(session.createdAt)}</p>
          </div>
          <div className="ml-4">{getStatusBadge(session.status)}</div>
        </div>
        {session.summary && (
          <p className="mt-3 text-sm text-muted-foreground line-clamp-2">{session.summary}</p>
        )}
        {session.isVectorized && (
          <div className="mt-3 flex items-center text-xs text-green-600">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Searchable
          </div>
        )}
      </Card>
    </Link>
  );
}
