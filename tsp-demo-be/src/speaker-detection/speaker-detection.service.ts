import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { TranscriptSegment } from '../sessions/entities/session.entity';

@Injectable()
export class SpeakerDetectionService {
  private readonly logger = new Logger(SpeakerDetectionService.name);
  private readonly openai: OpenAI;

  constructor(private configService: ConfigService) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });
  }

  async detectSpeakers(transcript: string): Promise<TranscriptSegment[]> {
    this.logger.log('Starting speaker detection');

    try {
      const prompt = `Analyze this therapy session transcript and identify which parts are spoken by the therapist vs the patient.

                      Transcript:
                      ${transcript}

                      Return a JSON object with a "segments" array where each segment has:
                      - speaker: "Therapist" or "Patient"
                      - text: the spoken text (exact text from transcript)

                      Use these cues to identify speakers:
                      - Therapists typically: ask questions, reflect feelings back, provide guidance, use professional language
                      - Patients typically: share personal experiences, express emotions, describe situations, answer questions

                      Important:
                      - Preserve the exact text from the transcript
                      - Split at natural conversation turns
                      - If unsure, make your best guess based on context

                      Return ONLY valid JSON, no other text.`;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are an expert at analyzing therapy conversations. Return only valid JSON.',
          },
          { role: 'user', content: prompt },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.3,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('Empty response from GPT');
      }

      const parsed = JSON.parse(content);
      const segments: TranscriptSegment[] = parsed.segments || [];

      this.logger.log(`Speaker detection completed. Found ${segments.length} segments`);

      return segments;
    } catch (error) {
      this.logger.error(`Speaker detection failed: ${error.message}`, error.stack);
      // Return a single segment with the full transcript if detection fails
      return [{ speaker: 'Unknown', text: transcript }];
    }
  }
}
