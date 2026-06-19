import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { GithubInstallationEntity } from './entities/github-installation.entity';

@Module({
  imports: [TypeOrmModule.forFeature([GithubInstallationEntity])],
})
export class GithubInstallationsModule {}
