import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScanJobEntity } from './entities/scan-job.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ScanJobEntity])],
})
export class ScanJobsModule {}
