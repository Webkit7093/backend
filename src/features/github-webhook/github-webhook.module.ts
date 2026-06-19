// package import
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// service, controller import
import { GithubWebhookController } from './controllers/github-webhook.controller';
import { GithubWebhookService } from './services/github-webhook.service';

// DB models import
import { OrganizationEntity } from '../organizations/entities/organization.entity';
import { GithubInstallationEntity } from '../github-installations/entities/github-installation.entity';
import { RepositoryEntity } from '../repositories/entities/repository.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OrganizationEntity,
      GithubInstallationEntity,
      RepositoryEntity,
    ]),
  ],
  controllers: [GithubWebhookController],
  providers: [GithubWebhookService],
})
export class GithubWebhookModule {}
