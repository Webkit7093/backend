import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { OrganizationEntity } from '../../organizations/entities/organization.entity';

@Entity('github_installations')
export class GithubInstallationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'installation_id',
    type: 'bigint',
    unique: true,
  })
  installationId: string;

  @Column({
    name: 'account_login',
    type: 'varchar',
    length: 255,
  })
  accountLogin: string;

  @Column({
    name: 'account_type',
    type: 'varchar',
    length: 100,
  })
  accountType: string;

  @Column({
    name: 'is_active',
    default: true,
  })
  isActive: boolean;

  @ManyToOne(() => OrganizationEntity)
  @JoinColumn({
    name: 'organization_id',
  })
  organization: OrganizationEntity;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
