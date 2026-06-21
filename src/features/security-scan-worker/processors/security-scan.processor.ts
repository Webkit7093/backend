// Package import
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Job } from 'bullmq';
import { Repository } from 'typeorm';

// DB module import
import { ScanJobEntity } from 'src/features/scan_jobs/entities/scan-job.entity';
import { SecurityScanEntity } from 'src/features/security_scans/entities/security-scan.entity';
import { GithubAppTokenService } from 'src/infrastructure/github/github-app-token.service';

@Injectable()
@Processor('security-scan')
export class SecurityScanProcessor extends WorkerHost {
  constructor(
    @InjectRepository(ScanJobEntity)
    private readonly scanJobRepository: Repository<ScanJobEntity>,

    @InjectRepository(SecurityScanEntity)
    private readonly securityScanRepository: Repository<SecurityScanEntity>,

    private readonly githubAppTokenService: GithubAppTokenService,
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
      const scanJob = await this.scanJobRepository.findOne({
        where: {
          id: String(scanJobId),
        },
      });

      if (!scanJob || !scanJob.payload || !scanJob.payload['installationId']) {
        throw new Error('Missing installationId');
      }

      const token = await this.githubAppTokenService.getInstallationToken(
        String(scanJob.payload['installationId']),
      );

      console.log(
        '✅ Installation token generated:',
        token.substring(0, 8) + '...',
      );

      await this.scanJobRepository.update(scanJobId, {
        status: 'completed',
        completedAt: new Date(),
        result: {
          success: true,
          tokenGenerated: true,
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
      const message = error instanceof Error ? error.message : 'Unknown error';

      await this.scanJobRepository.update(scanJobId, {
        status: 'failed',
        completedAt: new Date(),
        errorMessage: message,
      });

      await this.securityScanRepository.update(securityScanId, {
        status: 'failed',
        completedAt: new Date(),
        errorMessage: message,
      });

      throw error;
    }
  }
}
