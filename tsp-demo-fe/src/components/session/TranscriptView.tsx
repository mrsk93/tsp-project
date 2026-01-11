import { TranscriptSegment } from '@/types/session';
import { cn } from '@/lib/utils';

interface TranscriptViewProps {
  transcriptRaw?: string;
  transcriptSegments?: TranscriptSegment[];
}

export function TranscriptView({ transcriptRaw, transcriptSegments }: TranscriptViewProps) {
  // If speaker labels available, show labeled view
  if (transcriptSegments && transcriptSegments.length > 0) {
    return (
      <div className="space-y-4">
        {transcriptSegments.map((segment, index) => (
          <div key={index} className="flex gap-4">
            <span
              className={cn(
                'shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium h-fit',
                segment.speaker.toLowerCase().includes('therapist')
                  ? 'bg-blue-100 text-blue-800'
                  : segment.speaker.toLowerCase().includes('patient')
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800',
              )}
            >
              {segment.speaker}
            </span>
            <p className="text-foreground text-sm leading-relaxed">{segment.text}</p>
          </div>
        ))}
      </div>
    );
  }

  // Fallback: plain transcript
  if (transcriptRaw) {
    return (
      <div className="prose prose-sm max-w-none">
        <p className="whitespace-pre-wrap text-foreground">{transcriptRaw}</p>
      </div>
    );
  }

  return (
    <p className="text-muted-foreground italic">No transcript available yet.</p>
  );
}
