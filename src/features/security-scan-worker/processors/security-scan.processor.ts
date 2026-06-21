// Package import
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Job } from 'bullmq';
import { Repository } from 'typeorm';

// DB module import
import { ScanJobEntity } from 'src/features/scan_jobs/entities/scan-job.entity';
import { SecurityScanEntity } from 'src/features/security_scans/entities/security-scan.entity';

@Injectable()
@Processor('security-scan')
export class SecurityScanProcessor extends WorkerHost {
  constructor(
    @InjectRepository(ScanJobEntity)
    private readonly scanJobRepository: Repository<ScanJobEntity>,

    @InjectRepository(SecurityScanEntity)
    private readonly securityScanRepository: Repository<SecurityScanEntity>,
  ) {
    super();
  }

  async process(job: Job) {
    const { scanJobId, securityScanId } = job.data;

    console.log('🔍 Security scan job received:', job.data);

    await this.scanJobRepository.update(scanJobId, {
      status: 'running',
      startedAt: new Date(),
      attempts: job.attemptsMade + 1,
    });

    await this.securityScanRepository.update(securityScanId, {
      status: 'running',
      startedAt: new Date(),
    });

    try {
      // Scanner will be added here later
      console.log('✅ Mock scan completed');

      await this.scanJobRepository.update(scanJobId, {
        status: 'completed',
        completedAt: new Date(),
        result: {
          success: true,
          message: 'Mock scan completed successfully',
        },
      });

      await this.securityScanRepository.update(securityScanId, {
        status: 'completed',
        completedAt: new Date(),
      });

      return {
        success: true,
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown worker error';

      await this.scanJobRepository.update(scanJobId, {
        status: 'failed',
        errorMessage: message,
        completedAt: new Date(),
      });

      await this.securityScanRepository.update(securityScanId, {
        status: 'failed',
        errorMessage: message,
        completedAt: new Date(),
      });

      throw error;
    }
  }
}
