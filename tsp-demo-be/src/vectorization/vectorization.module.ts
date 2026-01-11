import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VectorizationService } from './vectorization.service';
import { SessionChunk } from '../sessions/entities/session-chunk.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SessionChunk])],
  providers: [VectorizationService],
  exports: [VectorizationService],
})
export class VectorizationModule {}
