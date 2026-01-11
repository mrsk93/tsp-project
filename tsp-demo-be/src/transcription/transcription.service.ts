import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI, { toFile } from 'openai';

export interface TranscriptionResult {
  text: string;
  duration?: number;
  segments?: Array<{
    text: string;
    start: number;
    end: number;
  }>;
}

@Injectable()
export class TranscriptionService {
  private readonly logger = new Logger(TranscriptionService.name);
  private readonly openai: OpenAI;

  constructor(private configService: ConfigService) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });
  }

  async transcribe(audioBuffer: Buffer, filename: string): Promise<TranscriptionResult> {
    this.logger.log(`Starting transcription for: ${filename}`);

    try {
      // Create a file-like object from the buffer using OpenAI's toFile helper
      const file = await toFile(audioBuffer, filename, {
        type: this.getMimeType(filename),
      });

      const response = await this.openai.audio.transcriptions.create({
        file: file,
        model: 'whisper-1',
        response_format: 'verbose_json',
        timestamp_granularities: ['segment'],
      });

      this.logger.log(`Transcription completed. Duration: ${response.duration}s`);

      return {
        text: response.text,
        duration: response.duration,
        segments: response.segments?.map((seg) => ({
          text: seg.text,
          start: seg.start,
          end: seg.end,
        })),
      };
    } catch (error) {
      this.logger.error(`Transcription failed: ${error.message}`, error.stack);
      throw new Error(`Transcription failed: ${error.message}`);
    }
  }

  private getMimeType(filename: string): string {
    const ext = filename.toLowerCase().split('.').pop();
    const mimeTypes: Record<string, string> = {
      mp3: 'audio/mpeg',
      mp4: 'audio/mp4',
      m4a: 'audio/mp4',
      wav: 'audio/wav',
      webm: 'audio/webm',
      ogg: 'audio/ogg',
      flac: 'audio/flac',
    };
    return mimeTypes[ext || ''] || 'audio/mpeg';
  }
}
