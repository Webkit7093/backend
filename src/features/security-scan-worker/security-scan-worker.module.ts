import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { SecurityScanProcessor } from './processors/security-scan.processor';
import { ScanJobEntity } from '../scan_jobs/entities/scan-job.entity';
import { SecurityScanEntity } from '../security_scans/entities/security-scan.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GithubInfrastructureModule } from '../../infrastructure/github/github-infrastructure.module';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'security-scan',
    }),

    TypeOrmModule.forFeature([ScanJobEntity, SecurityScanEntity]),

    GithubInfrastructureModule,
  ],
  providers: [SecurityScanProcessor],
})
export class SecurityScanWorkerModule {}
