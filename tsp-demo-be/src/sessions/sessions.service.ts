import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Session, SessionStatus } from './entities/session.entity';
import { TranscriptionService } from '../transcription/transcription.service';
import { SpeakerDetectionService } from '../speaker-detection/speaker-detection.service';
import { SummarizationService } from '../summarization/summarization.service';
import { VectorizationService } from '../vectorization/vectorization.service';
import { SearchResultDto } from './dto/session-response.dto';

@Injectable()
export class SessionsService {
  private readonly logger = new Logger(SessionsService.name);

  constructor(
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
    private transcriptionService: TranscriptionService,
    private speakerDetectionService: SpeakerDetectionService,
    private summarizationService: SummarizationService,
    private vectorizationService: VectorizationService,
  ) {}

  async createSession(file: Express.Multer.File): Promise<Session> {
    const session = this.sessionRepository.create({
      filename: file.originalname,
      fileSizeBytes: file.size,
      status: 'pending' as SessionStatus,
    });

    return this.sessionRepository.save(session);
  }

  async processSession(sessionId: string, audioBuffer: Buffer, filename: string): Promise<void> {
    this.logger.log(`Starting processing for session: ${sessionId}`);

    try {
      // Step 1: Transcription
      await this.updateStatus(sessionId, 'transcribing');
      const transcription = await this.transcriptionService.transcribe(audioBuffer, filename);

      await this.sessionRepository.update(sessionId, {
        transcriptRaw: transcription.text,
        durationSeconds: transcription.duration,
      });

      // Step 2: Speaker Detection
      await this.updateStatus(sessionId, 'detecting_speakers');
      const segments = await this.speakerDetectionService.detectSpeakers(transcription.text);

      await this.sessionRepository.update(sessionId, {
        transcriptSegments: segments,
        speakerCount: this.countUniqueSpeakers(segments),
      });

      // Step 3: Summarization
      await this.updateStatus(sessionId, 'summarizing');
      const summary = await this.summarizationService.summarize(segments, transcription.text);

      await this.sessionRepository.update(sessionId, { summary });

      // Step 4: Vectorization
      await this.updateStatus(sessionId, 'vectorizing');
      await this.vectorizationService.vectorizeSession(sessionId, transcription.text);

      await this.sessionRepository.update(sessionId, { isVectorized: true });

      // Mark as completed
      await this.updateStatus(sessionId, 'completed');
      this.logger.log(`Processing completed for session: ${sessionId}`);
    } catch (error) {
      this.logger.error(`Processing failed for session ${sessionId}: ${error.message}`, error.stack);
      await this.sessionRepository.update(sessionId, {
        status: 'failed' as SessionStatus,
        errorMessage: error.message,
      });
      throw error;
    }
  }

  async getSession(id: string): Promise<Session> {
    const session = await this.sessionRepository.findOne({ where: { id } });
    if (!session) {
      throw new NotFoundException(`Session not found: ${id}`);
    }
    return session;
  }

  async getAllSessions(): Promise<Session[]> {
    return this.sessionRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async searchSessions(query: string, limit: number = 10): Promise<SearchResultDto[]> {
    const results = await this.vectorizationService.searchSimilar(query, limit);

    // Enrich results with session info
    const enrichedResults: SearchResultDto[] = [];
    for (const result of results) {
      const session = await this.sessionRepository.findOne({
        where: { id: result.sessionId },
        select: ['id', 'filename', 'summary'],
      });

      enrichedResults.push({
        ...result,
        session: session
          ? {
              filename: session.filename,
              summary: session.summary,
            }
          : undefined,
      });
    }

    return enrichedResults;
  }

  private async updateStatus(sessionId: string, status: SessionStatus): Promise<void> {
    await this.sessionRepository.update(sessionId, { status });
    this.logger.log(`Session ${sessionId} status: ${status}`);
  }

  private countUniqueSpeakers(segments: Array<{ speaker: string }>): number {
    const speakers = new Set(segments.map((s) => s.speaker));
    return speakers.size;
  }
}
