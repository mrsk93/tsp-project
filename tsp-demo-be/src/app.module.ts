import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SessionsModule } from './sessions/sessions.module';
import { TranscriptionModule } from './transcription/transcription.module';
import { SpeakerDetectionModule } from './speaker-detection/speaker-detection.module';
import { SummarizationModule } from './summarization/summarization.module';
import { VectorizationModule } from './vectorization/vectorization.module';
import { Session } from './sessions/entities/session.entity';
import { SessionChunk } from './sessions/entities/session-chunk.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return {
          type: 'postgres',
          host: configService.get<string>('DB_HOST'),
          port: configService.get<number>('DB_PORT'),
          username: configService.get<string>('DB_USERNAME'),
          password: configService.get<string>('DB_PASSWORD'),
          database: configService.get<string>('DB_DATABASE'),
          entities: [Session, SessionChunk],
          synchronize: true, // Auto-sync schema in dev - set to false in production
          ssl: {
            rejectUnauthorized: false,
          },
        };
      },
    }),
    SessionsModule,
    TranscriptionModule,
    SpeakerDetectionModule,
    SummarizationModule,
    VectorizationModule,
  ],
})
export class AppModule {}
