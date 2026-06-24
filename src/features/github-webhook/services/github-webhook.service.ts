// Packages
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

// DB Models
import { OrganizationEntity } from '../../organizations/entities/organization.entity';
import { GithubInstallationEntity } from '../../github-installations/entities/github-installation.entity';
import { RepositoryEntity } from '../../repositories/entities/repository.entity';
import { PullRequestEntity } from 'src/features/pull_requests/entities/pull-request.entity';
import { SecurityScanEntity } from 'src/features/security_scans/entities/security-scan.entity';
import { ScanJobEntity } from 'src/features/scan_jobs/entities/scan-job.entity';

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

    @InjectRepository(PullRequestEntity)
    private readonly pullRequestRepository: Repository<PullRequestEntity>,

    @InjectRepository(SecurityScanEntity)
    private readonly securityScanRepository: Repository<SecurityScanEntity>,

    @InjectRepository(ScanJobEntity)
    private readonly scanJobRepository: Repository<ScanJobEntity>,

    @InjectQueue('security-scan')
    private readonly securityScanQueue: Queue,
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

    if (
      event === 'pull_request' &&
      ['opened', 'reopened', 'synchronize', 'ready_for_review'].includes(
        payload.action,
      )
    ) {
      return this.handlePullRequestEvent(payload);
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
          cloneUrl:
            repo.clone_url ?? `https://github.com/${repo.full_name}.git`,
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
        repository.htmlUrl =
          repo.html_url ?? `https://github.com/${repo.full_name}`;
        repository.cloneUrl =
          repo.clone_url ?? `https://github.com/${repo.full_name}.git`;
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
          cloneUrl:
            repo.clone_url ?? `https://github.com/${repo.full_name}.git`,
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

  private async handlePullRequestEvent(payload: any) {
    const repoPayload = payload.repository;
    const prPayload = payload.pull_request;
    const installationId = payload.installation?.id?.toString();
    const commitSha = prPayload.head?.sha;

    const repository = await this.repositoryRepository.findOne({
      where: {
        githubRepositoryId: repoPayload.id.toString(),
      },
    });

    if (!repository) {
      return {
        received: true,
        stored: false,
        message: 'Repository not found. Install/sync repositories first.',
      };
    }

    let pullRequest = await this.pullRequestRepository.findOne({
      where: {
        repository: { id: repository.id },
        prNumber: prPayload.number,
      },
      relations: {
        repository: true,
      },
    });

    if (!pullRequest) {
      pullRequest = this.pullRequestRepository.create({
        repository,
        githubPrId: prPayload.id.toString(),
        prNumber: prPayload.number,
        title: prPayload.title,
        state: prPayload.state,
        authorLogin: prPayload.user?.login,
        baseBranch: prPayload.base?.ref,
        headBranch: prPayload.head?.ref,
        htmlUrl: prPayload.html_url,
        lastCommitSha: commitSha,
        scanCount: 1,
        lastScanStatus: 'pending',
        lastScannedAt: new Date(),
      });
    } else {
      pullRequest.title = prPayload.title;
      pullRequest.state = prPayload.state;
      pullRequest.authorLogin = prPayload.user?.login;
      pullRequest.baseBranch = prPayload.base?.ref;
      pullRequest.headBranch = prPayload.head?.ref;
      pullRequest.htmlUrl = prPayload.html_url;
      pullRequest.lastCommitSha = commitSha;
      pullRequest.scanCount = (pullRequest.scanCount || 0) + 1;
      pullRequest.lastScanStatus = 'pending';
      pullRequest.lastScannedAt = new Date();
    }

    pullRequest = await this.pullRequestRepository.save(pullRequest);

    await this.securityScanRepository.update(
      {
        pullRequest: { id: pullRequest.id },
        isLatest: true,
      },
      {
        isLatest: false,
      },
    );

    const securityScan = await this.securityScanRepository.save({
      pullRequest,
      status: 'pending',
      triggeredBy: `github_${payload.action}`,
      commitSha,
      isLatest: true,
      scanMode: 'detect',
      iterationNumber: 1,
    });

    const scanJob = await this.scanJobRepository.save({
      securityScan,
      jobType: 'security_scan',
      status: 'pending',
      payload: {
        repositoryId: repository.id,
        githubRepositoryId: repoPayload.id.toString(),
        repositoryFullName: repoPayload.full_name,
        installationId,
        pullRequestId: pullRequest.id,
        prNumber: prPayload.number,
        baseBranch: prPayload.base?.ref,
        headBranch: prPayload.head?.ref,
        cloneUrl:
          repoPayload.clone_url ??
          `https://github.com/${repoPayload.full_name}.git`,
      },
    });

    const bullJob = await this.securityScanQueue.add(
      'process-security-scan',
      {
        scanJobId: scanJob.id,
        securityScanId: securityScan.id,
      },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
      },
    );

    scanJob.queueJobId = bullJob.id;
    await this.scanJobRepository.save(scanJob);

    return {
      received: true,
      stored: true,
      repository: repoPayload.full_name,
      pullRequestNumber: prPayload.number,
      securityScanId: securityScan.id,
      scanJobId: scanJob.id,
    };
  }
}
