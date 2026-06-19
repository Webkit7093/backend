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

import { OrganizationEntity } from '../../organizations/entities/organization.entity';
import { GithubInstallationEntity } from '../../github-installations/entities/github-installation.entity';

@Entity('repositories')
@Index(['githubRepositoryId'], { unique: true })
export class RepositoryEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'github_repository_id', type: 'bigint' })
  githubRepositoryId: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'full_name', type: 'varchar', length: 500 })
  fullName: string;

  @Column({ name: 'owner_login', type: 'varchar', length: 255 })
  ownerLogin: string;

  @Column({
    name: 'default_branch',
    type: 'varchar',
    length: 255,
    default: 'main',
  })
  defaultBranch: string;

  @Column({ name: 'private', type: 'boolean', default: false })
  private: boolean;

  @Column({ name: 'html_url', type: 'text', nullable: true })
  htmlUrl?: string;

  @Column({ name: 'clone_url', type: 'text', nullable: true })
  cloneUrl?: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @ManyToOne(() => OrganizationEntity, { nullable: true })
  @JoinColumn({ name: 'organization_id' })
  organization?: OrganizationEntity;

  @ManyToOne(() => GithubInstallationEntity, { nullable: true })
  @JoinColumn({ name: 'github_installation_id' })
  githubInstallation?: GithubInstallationEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
