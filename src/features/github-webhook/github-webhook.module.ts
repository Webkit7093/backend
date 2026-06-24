// package import
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';

// service, controller import
import { GithubWebhookController } from './controllers/github-webhook.controller';
import { GithubWebhookService } from './services/github-webhook.service';

// DB models import
import { OrganizationEntity } from '../organizations/entities/organization.entity';
import { GithubInstallationEntity } from '../github-installations/entities/github-installation.entity';
import { RepositoryEntity } from '../repositories/entities/repository.entity';
import { PullRequestEntity } from '../pull_requests/entities/pull-request.entity';
import { SecurityScanEntity } from '../security_scans/entities/security-scan.entity';
import { ScanJobEntity } from '../scan_jobs/entities/scan-job.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OrganizationEntity,
      GithubInstallationEntity,
      RepositoryEntity,
      PullRequestEntity,
      SecurityScanEntity,
      ScanJobEntity,
    ]),

    BullModule.registerQueue({
      name: 'security-scan',
    }),
  ],
  controllers: [GithubWebhookController],
  providers: [GithubWebhookService],
})
export class GithubWebhookModule {}
