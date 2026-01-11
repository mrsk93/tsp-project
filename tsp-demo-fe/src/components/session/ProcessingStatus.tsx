import { SessionStatus } from '@/types/session';
import { cn } from '@/lib/utils';
import { Spinner } from '@/components/ui/Spinner';

interface ProcessingStatusProps {
  status: SessionStatus;
  error?: string;
}

const STAGES: { key: SessionStatus; label: string }[] = [
  { key: 'pending', label: 'Uploaded' },
  { key: 'transcribing', label: 'Transcribing Audio' },
  { key: 'detecting_speakers', label: 'Identifying Speakers' },
  { key: 'summarizing', label: 'Generating Summary' },
  { key: 'vectorizing', label: 'Creating Embeddings' },
  { key: 'completed', label: 'Processing Complete' },
];

function getStageIndex(status: SessionStatus): number {
  if (status === 'failed') return -1;
  const index = STAGES.findIndex((s) => s.key === status);
  return index;
}

export function ProcessingStatus({ status, error }: ProcessingStatusProps) {
  if (status === 'failed') {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-center">
          <svg
            className="w-5 h-5 text-red-500 mr-2"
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
          <span className="font-medium text-red-800">Processing Failed</span>
        </div>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>
    );
  }

  const currentIndex = getStageIndex(status);

  return (
    <div className="space-y-3">
      {STAGES.map((stage, index) => {
        const isComplete = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isPending = index > currentIndex;

        return (
          <div key={stage.key} className="flex items-center gap-3">
            {isComplete && (
              <svg
                className="w-5 h-5 text-green-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            )}
            {isCurrent && <Spinner size="sm" />}
            {isPending && <div className="w-5 h-5 rounded-full border-2 border-gray-300" />}
            <span
              className={cn(
                'text-sm',
                isComplete && 'text-green-600',
                isCurrent && 'text-blue-600 font-medium',
                isPending && 'text-gray-400',
              )}
            >
              {stage.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
