import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import OpenAI from 'openai';
import { SessionChunk } from '../sessions/entities/session-chunk.entity';

@Injectable()
export class VectorizationService {
  private readonly logger = new Logger(VectorizationService.name);
  private readonly openai: OpenAI;

  constructor(
    private configService: ConfigService,
    private dataSource: DataSource,
    @InjectRepository(SessionChunk)
    private chunkRepository: Repository<SessionChunk>,
  ) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });
  }

  async vectorizeSession(sessionId: string, text: string): Promise<void> {
    this.logger.log(`Starting vectorization for session: ${sessionId}`);

    try {
      // Chunk the text
      const chunks = this.chunkText(text, 1000, 100);
      this.logger.log(`Created ${chunks.length} chunks`);

      // Generate embeddings for each chunk
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const embedding = await this.generateEmbedding(chunk);

        // Create chunk record
        const sessionChunk = this.chunkRepository.create({
          sessionId,
          chunkIndex: i,
          content: chunk,
        });
        await this.chunkRepository.save(sessionChunk);

        // Update embedding via raw SQL (TypeORM doesn't support pgvector natively)
        const vectorString = `[${embedding.join(',')}]`;
        await this.dataSource.query(
          `UPDATE session_chunks SET embedding = $1::vector WHERE id = $2`,
          [vectorString, sessionChunk.id],
        );
      }

      this.logger.log(`Vectorization completed for session: ${sessionId}`);
    } catch (error) {
      this.logger.error(`Vectorization failed: ${error.message}`, error.stack);
      throw new Error(`Vectorization failed: ${error.message}`);
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const response = await this.openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: text,
    });

    return response.data[0].embedding;
  }

  async searchSimilar(
    queryText: string,
    limit: number = 10,
    threshold: number = 25, // Minimum similarity percentage - broader semantic search
  ): Promise<Array<{ sessionId: string; chunkId: string; content: string; similarity: number }>> {
    this.logger.log(`Searching for: "${queryText.substring(0, 50)}..."`);

    // Generate embedding for query
    const queryEmbedding = await this.generateEmbedding(queryText);
    const vectorString = `[${queryEmbedding.join(',')}]`;

    // Convert threshold from percentage to decimal
    const thresholdDecimal = threshold / 100;

    // Query with threshold filter and return similarity as percentage
    const results = await this.dataSource.query(
      `SELECT
        sc.session_id,
        sc.id as chunk_id,
        sc.content,
        ROUND(((1 - (sc.embedding <=> $1::vector)) * 100)::numeric, 1) as similarity
      FROM session_chunks sc
      JOIN sessions s ON s.id = sc.session_id
      WHERE s.status = 'completed'
        AND sc.embedding IS NOT NULL
        AND (1 - (sc.embedding <=> $1::vector)) >= $3
      ORDER BY sc.embedding <=> $1::vector
      LIMIT $2`,
      [vectorString, limit, thresholdDecimal],
    );

    this.logger.log(`Found ${results.length} results above ${threshold}% similarity`);

    return results.map((r: any) => ({
      sessionId: r.session_id,
      chunkId: r.chunk_id,
      content: r.content,
      similarity: parseFloat(r.similarity), // Now a percentage (0-100)
    }));
  }

  private chunkText(text: string, maxChars: number = 1000, overlapChars: number = 100): string[] {
    if (text.length <= maxChars) {
      return [text];
    }

    const chunks: string[] = [];
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];

    let currentChunk = '';

    for (const sentence of sentences) {
      if ((currentChunk + sentence).length > maxChars && currentChunk.length > 0) {
        chunks.push(currentChunk.trim());
        // Keep overlap by including end of previous chunk
        const overlapStart = Math.max(0, currentChunk.length - overlapChars);
        currentChunk = currentChunk.substring(overlapStart) + sentence;
      } else {
        currentChunk += sentence;
      }
    }

    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim());
    }

    return chunks;
  }
}
