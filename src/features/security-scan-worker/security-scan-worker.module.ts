import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { SecurityScanProcessor } from './processors/security-scan.processor';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'security-scan',
    }),
  ],
  providers: [SecurityScanProcessor],
})
export class SecurityScanWorkerModule {}
