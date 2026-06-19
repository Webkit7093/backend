import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SecurityFindingEntity } from './entities/security-finding.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SecurityFindingEntity])],
})
export class SecurityFindingsModule {}
