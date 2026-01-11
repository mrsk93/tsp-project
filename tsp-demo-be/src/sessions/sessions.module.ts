import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SessionsController } from './sessions.controller';
import { SessionsService } from './sessions.service';
import { Session } from './entities/session.entity';
import { SessionChunk } from './entities/session-chunk.entity';
import { TranscriptionModule } from '../transcription/transcription.module';
import { SpeakerDetectionModule } from '../speaker-detection/speaker-detection.module';
import { SummarizationModule } from '../summarization/summarization.module';
import { VectorizationModule } from '../vectorization/vectorization.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Session, SessionChunk]),
    TranscriptionModule,
    SpeakerDetectionModule,
    SummarizationModule,
    VectorizationModule,
  ],
  controllers: [SessionsController],
  providers: [SessionsService],
  exports: [SessionsService],
})
export class SessionsModule {}
