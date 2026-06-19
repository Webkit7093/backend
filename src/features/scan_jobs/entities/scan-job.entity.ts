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
import { SecurityScanEntity } from '../../security_scans/entities/security-scan.entity';

@Entity('scan_jobs')
@Index(['queueJobId'])
@Index(['status'])
export class ScanJobEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => SecurityScanEntity, { nullable: false })
  @JoinColumn({ name: 'security_scan_id' })
  securityScan: SecurityScanEntity;

  @Column({
    name: 'queue_job_id',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  queueJobId?: string;

  @Column({ name: 'job_type', type: 'varchar', length: 100 })
  jobType: string;

  @Column({ name: 'status', type: 'varchar', length: 50, default: 'pending' })
  status: string;

  @Column({ name: 'attempts', type: 'int', default: 0 })
  attempts: number;

  @Column({ name: 'max_attempts', type: 'int', default: 3 })
  maxAttempts: number;

  @Column({ name: 'payload', type: 'jsonb', nullable: true })
  payload?: Record<string, unknown>;

  @Column({ name: 'result', type: 'jsonb', nullable: true })
  result?: Record<string, unknown>;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ name: 'started_at', type: 'timestamp', nullable: true })
  startedAt?: Date;

  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
