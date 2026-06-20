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

  // async handleEvent(data: GithubWebhookEvent) {
  //   const { event, payload } = data;

  //   if (event === 'installation' && payload.action === 'created') {
  //     return this.handleInstallationCreated(payload);
  //   }

  //   return {
  //     received: true,
  //     event,
  //     action: payload.action,
  //     message: 'Event received but not stored yet',
  //   };
  // }

  async handleEvent(data: GithubWebhookEvent) {
    const { event, payload } = data;

    if (event === 'installation' && payload.action === 'created') {
      return this.handleInstallationCreated(payload);
    }

    if (event === 'installation_repositories') {
      return this.handleInstallationRepositoriesChanged(payload);
    }

    return {
      received: true,
      event,
      action: payload.action,
      message: 'Event received but not handled yet',
    };
  }

  private async handleInstallationCreated(payload: any) {
    const account = payload.installation.account;
    const installation = payload.installation;
    const repositories = payload.repositories || [];

    let organization = await this.organizationRepository.findOne({
      where: {
        githubOrganizationId: account.id?.toString(),
      },
    });

    if (!organization) {
      organization = this.organizationRepository.create({
        githubOrganizationId: account.id?.toString(),
        name: account.login,
        slug: account.login.toLowerCase(),
        avatarUrl: account.avatar_url,
        isActive: true,
      });
    } else {
      organization.name = account.login;
      organization.slug = account.login.toLowerCase();
      organization.avatarUrl = account.avatar_url;
      organization.isActive = true;
    }

    organization = await this.organizationRepository.save(organization);

    let githubInstallation = await this.githubInstallationRepository.findOne({
      where: {
        installationId: installation.id.toString(),
      },
      relations: {
        organization: true,
      },
    });

    if (!githubInstallation) {
      githubInstallation = this.githubInstallationRepository.create({
        installationId: installation.id.toString(),
        accountLogin: account.login,
        accountType: account.type,
        organization,
        isActive: true,
      });
    } else {
      githubInstallation.accountLogin = account.login;
      githubInstallation.accountType = account.type;
      githubInstallation.organization = organization;
      githubInstallation.isActive = true;
    }

    githubInstallation =
      await this.githubInstallationRepository.save(githubInstallation);

    for (const repo of repositories) {
      let repository = await this.repositoryRepository.findOne({
        where: {
          githubRepositoryId: repo.id.toString(),
        },
      });

      if (!repository) {
        repository = this.repositoryRepository.create({
          githubRepositoryId: repo.id.toString(),
          name: repo.name,
          fullName: repo.full_name,
          ownerLogin: account.login,
          defaultBranch: repo.default_branch || 'main',
          private: repo.private ?? false,
          htmlUrl: repo.html_url ?? `https://github.com/${repo.full_name}`,
          cloneUrl: repo.clone_url ?? `https://github.com/${repo.full_name}.git`,
          organization,
          githubInstallation,
          isActive: true,
        });
      } else {
        repository.name = repo.name;
        repository.fullName = repo.full_name;
        repository.ownerLogin = account.login;
        repository.defaultBranch = repo.default_branch || 'main';
        repository.private = repo.private ?? false;
        repository.htmlUrl = repo.html_url ?? `https://github.com/${repo.full_name}`;
        repository.cloneUrl = repo.clone_url ?? `https://github.com/${repo.full_name}.git`;
        repository.organization = organization;
        repository.githubInstallation = githubInstallation;
        repository.isActive = true;
      }

      await this.repositoryRepository.save(repository);
    }

    return {
      received: true,
      stored: true,
      organization: organization.name,
      installationId: githubInstallation.installationId,
      repositoriesStored: repositories.length,
    };
  }

  private async handleInstallationRepositoriesChanged(payload: any) {
    const installationId = payload.installation.id.toString();

    const githubInstallation = await this.githubInstallationRepository.findOne({
      where: { installationId },
      relations: {
        organization: true,
      },
    });

    if (!githubInstallation) {
      return {
        received: true,
        stored: false,
        message: 'Installation not found in database',
      };
    }

    const addedRepos = payload.repositories_added || [];
    const removedRepos = payload.repositories_removed || [];

    for (const repo of addedRepos) {
      await this.repositoryRepository.upsert(
        {
          githubRepositoryId: repo.id.toString(),
          name: repo.name,
          fullName: repo.full_name,
          ownerLogin: githubInstallation.accountLogin,
          private: repo.private ?? false,
          htmlUrl: repo.html_url ?? `https://github.com/${repo.full_name}`,
          cloneUrl: repo.clone_url ?? `https://github.com/${repo.full_name}.git`,
          defaultBranch: repo.default_branch || 'main',
          organization: githubInstallation.organization,
          githubInstallation,
          isActive: true,
        },
        ['githubRepositoryId'],
      );
    }

    for (const repo of removedRepos) {
      await this.repositoryRepository.update(
        { githubRepositoryId: repo.id.toString() },
        { isActive: false },
      );
    }

    return {
      received: true,
      stored: true,
      added: addedRepos.length,
      removed: removedRepos.length,
    };
  }
}
