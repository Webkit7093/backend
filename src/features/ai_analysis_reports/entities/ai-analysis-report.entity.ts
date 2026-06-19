import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { SecurityScanEntity } from '../../security_scans/entities/security-scan.entity';

@Entity('ai_analysis_reports')
export class AiAnalysisReportEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => SecurityScanEntity, { nullable: false })
  @JoinColumn({ name: 'security_scan_id' })
  securityScan: SecurityScanEntity;

  @Column({ name: 'provider', type: 'varchar', length: 100 })
  provider: string;

  @Column({ name: 'risk_score', type: 'int', default: 0 })
  riskScore: number;

  @Column({ name: 'summary', type: 'text' })
  summary: string;

  @Column({ name: 'business_impact', type: 'text', nullable: true })
  businessImpact?: string;

  @Column({ name: 'recommendations', type: 'jsonb', nullable: true })
  recommendations?: Record<string, unknown>;

  @Column({ name: 'raw_response', type: 'jsonb', nullable: true })
  rawResponse?: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
