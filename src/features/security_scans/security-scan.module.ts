import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SecurityScanEntity } from './entities/security-scan.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SecurityScanEntity])],
})
export class SecurityScansModule {}
