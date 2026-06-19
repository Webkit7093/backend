import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PullRequestEntity } from '../../pull_requests/entities/pull-request.entity';
import { SecurityScanEntity } from '../../security_scans/entities/security-scan.entity';

@Entity('pr_comments')
export class PrCommentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => PullRequestEntity, { nullable: false })
  @JoinColumn({ name: 'pull_request_id' })
  pullRequest: PullRequestEntity;

  @ManyToOne(() => SecurityScanEntity, { nullable: true })
  @JoinColumn({ name: 'security_scan_id' })
  securityScan?: SecurityScanEntity;

  @Column({ name: 'github_comment_id', type: 'bigint', nullable: true })
  githubCommentId?: string;

  @Column({
    name: 'comment_type',
    type: 'varchar',
    length: 100,
    default: 'security_report',
  })
  commentType: string;

  @Column({ name: 'body', type: 'text' })
  body: string;

  @Column({ name: 'status', type: 'varchar', length: 50, default: 'pending' })
  status: string;

  @Column({ name: 'posted_at', type: 'timestamp', nullable: true })
  postedAt?: Date;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
