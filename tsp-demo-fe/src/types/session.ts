export type SessionStatus =
  | 'pending'
  | 'transcribing'
  | 'detecting_speakers'
  | 'summarizing'
  | 'vectorizing'
  | 'completed'
  | 'failed';

export interface TranscriptSegment {
  speaker: string;
  text: string;
  start?: number;
  end?: number;
}

export interface Session {
  id: string;
  createdAt: string;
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

export interface SessionListItem {
  id: string;
  createdAt: string;
  filename: string;
  status: SessionStatus;
  summary?: string;
  isVectorized: boolean;
}

export interface UploadResponse {
  sessionId: string;
  status: SessionStatus;
  message: string;
}

export interface SearchResult {
  sessionId: string;
  chunkId: string;
  content: string;
  similarity: number;
  session?: {
    filename: string;
    summary?: string;
  };
}
