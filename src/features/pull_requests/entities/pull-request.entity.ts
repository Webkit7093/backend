import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { RepositoryEntity } from '../../repositories/entities/repository.entity';

@Entity('pull_requests')
@Index(['repository', 'prNumber'], { unique: true })
export class PullRequestEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => RepositoryEntity, { nullable: false })
  @JoinColumn({ name: 'repository_id' })
  repository: RepositoryEntity;

  @Column({ name: 'github_pr_id', type: 'bigint' })
  githubPrId: string;

  @Column({ name: 'pr_number', type: 'int' })
  prNumber: number;

  @Column({ name: 'title', type: 'varchar', length: 500 })
  title: string;

  @Column({ name: 'state', type: 'varchar', length: 50 })
  state: string;

  @Column({
    name: 'author_login',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  authorLogin?: string;

  @Column({ name: 'base_branch', type: 'varchar', length: 255 })
  baseBranch: string;

  @Column({ name: 'head_branch', type: 'varchar', length: 255 })
  headBranch: string;

  @Column({ name: 'html_url', type: 'text', nullable: true })
  htmlUrl?: string;

  @Column({ name: 'last_scanned_at', type: 'timestamp', nullable: true })
  lastScannedAt?: Date;

  @Column({ name: 'last_commit_sha', type: 'varchar', length: 100, nullable: true })
  lastCommitSha?: string;

  @Column({ name: 'scan_count', type: 'int', default: 0 })
  scanCount: number;

  @Column({ name: 'last_scan_status', type: 'varchar', length: 50, nullable: true })
  lastScanStatus?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
