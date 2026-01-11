import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { SessionsService } from './sessions.service';
import {
  SessionResponseDto,
  SessionListItemDto,
  UploadResponseDto,
  SearchResultDto,
} from './dto/session-response.dto';

@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 100 * 1024 * 1024 }), // 100MB
        ],
      }),
    )
    file: Express.Multer.File,
  ): Promise<UploadResponseDto> {
    // Create session record
    const session = await this.sessionsService.createSession(file);

    // Process async (fire-and-forget within this request context)
    // In production, this would be a background job
    this.sessionsService
      .processSession(session.id, file.buffer, file.originalname)
      .catch((error) => {
        console.error(`Background processing failed for ${session.id}:`, error);
      });

    return {
      sessionId: session.id,
      status: session.status,
      message: 'Upload successful. Processing started.',
    };
  }

  @Get()
  async findAll(): Promise<SessionListItemDto[]> {
    const sessions = await this.sessionsService.getAllSessions();
    return sessions.map((session) => ({
      id: session.id,
      createdAt: session.createdAt,
      filename: session.filename,
      status: session.status,
      summary: session.summary,
      isVectorized: session.isVectorized,
    }));
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SessionResponseDto> {
    const session = await this.sessionsService.getSession(id);
    return {
      id: session.id,
      createdAt: session.createdAt,
      filename: session.filename,
      fileSizeBytes: session.fileSizeBytes ? Number(session.fileSizeBytes) : undefined,
      durationSeconds: session.durationSeconds,
      status: session.status,
      errorMessage: session.errorMessage,
      transcriptRaw: session.transcriptRaw,
      transcriptSegments: session.transcriptSegments,
      summary: session.summary,
      isVectorized: session.isVectorized,
      speakerCount: session.speakerCount,
    };
  }

  @Post('search')
  @HttpCode(HttpStatus.OK)
  async search(
    @Body() body: { query: string; limit?: number },
  ): Promise<SearchResultDto[]> {
    return this.sessionsService.searchSessions(body.query, body.limit || 10);
  }
}
