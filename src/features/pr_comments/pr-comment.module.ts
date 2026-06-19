import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PrCommentEntity } from './entities/pr-comment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PrCommentEntity])],
})
export class PrCommentsModule {}
