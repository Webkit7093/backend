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

@Entity('security_scans')
export class SecurityScanEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => PullRequestEntity, { nullable: false })
  @JoinColumn({ name: 'pull_request_id' })
  pullRequest: PullRequestEntity;

  @Column({ name: 'status', type: 'varchar', length: 50, default: 'pending' })
  status: string;

  @Column({
    name: 'triggered_by',
    type: 'varchar',
    length: 100,
    default: 'github_webhook',
  })
  triggeredBy: string;

  @Column({ name: 'started_at', type: 'timestamp', nullable: true })
  startedAt?: Date;

  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt?: Date;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ name: 'commit_sha', type: 'varchar', length: 100, nullable: true })
  commitSha?: string;

  @Column({ name: 'is_latest', type: 'boolean', default: true })
  isLatest: boolean;

  @Column({ name: 'scan_mode', type: 'varchar', length: 50, default: 'detect' })
  scanMode: string;

  @Column({ name: 'iteration_number', type: 'int', default: 1 })
  iterationNumber: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
