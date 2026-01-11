import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { SessionChunk } from './session-chunk.entity';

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

@Entity('sessions')
export class Session {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @Column({ length: 255 })
  filename: string;

  @Column({ name: 'file_size_bytes', type: 'bigint', nullable: true })
  fileSizeBytes?: number;

  @Column({ name: 'duration_seconds', type: 'float', nullable: true })
  durationSeconds?: number;

  @Column({ length: 50, default: 'pending' })
  status: SessionStatus;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ name: 'transcript_raw', type: 'text', nullable: true })
  transcriptRaw?: string;

  @Column({ name: 'transcript_segments', type: 'jsonb', nullable: true })
  transcriptSegments?: TranscriptSegment[];

  @Column({ type: 'text', nullable: true })
  summary?: string;

  @Column({ name: 'is_vectorized', default: false })
  isVectorized: boolean;

  @Column({ name: 'speaker_count', default: 2 })
  speakerCount: number;

  @OneToMany(() => SessionChunk, (chunk) => chunk.session)
  chunks: SessionChunk[];
}
