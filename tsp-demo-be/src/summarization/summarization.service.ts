import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { TranscriptSegment } from '../sessions/entities/session.entity';

@Injectable()
export class SummarizationService {
  private readonly logger = new Logger(SummarizationService.name);
  private readonly openai: OpenAI;

  constructor(private configService: ConfigService) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });
  }

  async summarize(
    transcriptSegments: TranscriptSegment[],
    rawTranscript?: string,
  ): Promise<string> {
    this.logger.log('Starting summarization');

    try {
      // Format transcript with speaker labels if available
      const formattedTranscript =
        transcriptSegments.length > 0
          ? transcriptSegments.map((s) => `[${s.speaker}]: ${s.text}`).join('\n\n')
          : rawTranscript || '';

      const prompt = `Summarize this therapy session in 3-5 sentences. Focus on:
                      1. Main topics or concerns discussed
                      2. Key emotions expressed by the patient
                      3. Any notable therapeutic interventions or insights

                      Transcript:
                      ${formattedTranscript}

                      Provide a professional, clinical-style summary that would be useful for a therapist reviewing past sessions.`;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'You are a clinical assistant helping therapists by summarizing therapy sessions. Be concise and professional.',
          },
          { role: 'user', content: prompt },
        ],
        max_tokens: 300,
        temperature: 0.5,
      });

      const summary = response.choices[0]?.message?.content || '';

      this.logger.log('Summarization completed');

      return summary.trim();
    } catch (error) {
      this.logger.error(`Summarization failed: ${error.message}`, error.stack);
      throw new Error(`Summarization failed: ${error.message}`);
    }
  }
}
