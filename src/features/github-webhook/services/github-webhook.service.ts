import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { OrganizationEntity } from '../../organizations/entities/organization.entity';
import { GithubInstallationEntity } from '../../github-installations/entities/github-installation.entity';
import { RepositoryEntity } from '../../repositories/entities/repository.entity';

interface GithubWebhookEvent {
  event: string;
  deliveryId: string;
  payload: any;
}

@Injectable()
export class GithubWebhookService {
  constructor(
    @InjectRepository(OrganizationEntity)
    private readonly organizationRepository: Repository<OrganizationEntity>,

    @InjectRepository(GithubInstallationEntity)
    private readonly githubInstallationRepository: Repository<GithubInstallationEntity>,

    @InjectRepository(RepositoryEntity)
    private readonly repositoryRepository: Repository<RepositoryEntity>,
  ) {}

  async handleEvent(data: GithubWebhookEvent) {
    const { event, payload } = data;

    if (event === 'installation' && payload.action === 'created') {
      return this.handleInstallationCreated(payload);
    }

    return {
      received: true,
      event,
      action: payload.action,
      message: 'Event received but not stored yet',
    };
  }

  private async handleInstallationCreated(payload: any) {
    const account = payload.installation.account;
    const installation = payload.installation;

    const organization = await this.organizationRepository.save({
      githubOrganizationId: account.id?.toString(),
      name: account.login,
      slug: account.login.toLowerCase(),
      avatarUrl: account.avatar_url,
      isActive: true,
    });

    const githubInstallation = await this.githubInstallationRepository.save({
      installationId: installation.id.toString(),
      accountLogin: account.login,
      accountType: account.type,
      organization,
      isActive: true,
    });

    const repositories = payload.repositories || [];

    for (const repo of repositories) {
      await this.repositoryRepository.save({
        githubRepositoryId: repo.id.toString(),
        name: repo.name,
        fullName: repo.full_name,
        ownerLogin: account.login,
        private: repo.private ?? false,
        htmlUrl: repo.html_url,
        cloneUrl: repo.clone_url,
        defaultBranch: repo.default_branch || 'main',
        organization,
        githubInstallation,
        isActive: true,
      });
    }

    return {
      received: true,
      stored: true,
      organization: organization.name,
      installationId: githubInstallation.installationId,
      repositoriesStored: repositories.length,
    };
  }
}
