import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PullRequestEntity } from './entities/pull-request.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PullRequestEntity])],
})
export class PullRequestsModule {}
