import { SessionStatus, TranscriptSegment } from '../entities/session.entity';

export class SessionResponseDto {
  id: string;
  createdAt: Date;
  filename: string;
  fileSizeBytes?: number;
  durationSeconds?: number;
  status: SessionStatus;
  errorMessage?: string;
  transcriptRaw?: string;
  transcriptSegments?: TranscriptSegment[];
  summary?: string;
  isVectorized: boolean;
  speakerCount: number;
}

export class SessionListItemDto {
  id: string;
  createdAt: Date;
  filename: string;
  status: SessionStatus;
  summary?: string;
  isVectorized: boolean;
}

export class UploadResponseDto {
  sessionId: string;
  status: SessionStatus;
  message: string;
}

export class SearchResultDto {
  sessionId: string;
  chunkId: string;
  content: string;
  similarity: number;
  session?: {
    filename: string;
    summary?: string;
  };
}
