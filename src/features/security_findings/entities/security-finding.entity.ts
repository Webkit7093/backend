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

@Entity('security_findings')
@Index(['severity'])
@Index(['scanner'])
export class SecurityFindingEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => SecurityScanEntity, { nullable: false })
  @JoinColumn({ name: 'security_scan_id' })
  securityScan: SecurityScanEntity;

  @Column({ name: 'scanner', type: 'varchar', length: 100 })
  scanner: string;

  @Column({ name: 'severity', type: 'varchar', length: 50 })
  severity: string;

  @Column({ name: 'rule_id', type: 'varchar', length: 255, nullable: true })
  ruleId?: string;

  @Column({ name: 'title', type: 'varchar', length: 500 })
  title: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'file_path', type: 'text', nullable: true })
  filePath?: string;

  @Column({ name: 'line_number', type: 'int', nullable: true })
  lineNumber?: number;

  @Column({ name: 'metadata', type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Column({ name: 'is_false_positive', type: 'boolean', default: false })
  isFalsePositive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
