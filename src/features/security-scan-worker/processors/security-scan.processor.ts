import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Job } from 'bullmq';

@Injectable()
@Processor('security-scan')
export class SecurityScanProcessor extends WorkerHost {
  async process(job: Job) {
    console.log('🔍 Security scan job received:', job.data);

    return {
      success: true,
      message: 'Security scan worker processed job successfully',
    };
  }
}
