// package import
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';

// module import
import { OrganizationsModule } from './features/organizations/organizations.module';
import { GithubInstallationsModule } from './features/github-installations/github-installations.module';
import { RepositoriesModule } from './features/repositories/repositories.module';
import { PullRequestsModule } from './features/pull_requests/pull-request.module';
import { SecurityScansModule } from './features/security_scans/security-scan.module';
import { SecurityFindingsModule } from './features/security_findings/security-finding.module';
import { AiAnalysisReportsModule } from './features/ai_analysis_reports/ai-analysis-report.module';
import { PrCommentsModule } from './features/pr_comments/pr-comment.module';
import { ScanJobsModule } from './features/scan_jobs/scan-job.module';

// feature imports
import { GithubWebhookModule } from './features/github-webhook/github-webhook.module';
import { SecurityScanWorkerModule } from './features/security-scan-worker/security-scan-worker.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // setup TypeOrmModule
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: configService.get<string>('DB_SYNCHRONIZE') === 'true',
        logging: configService.get<string>('DB_LOGGING') === 'true',
      }),
    }),

    // setup BullModule
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get<string>('REDIS_HOST'),
          port: configService.get<number>('REDIS_PORT'),
        },
      }),
    }),

    // DB Module import and setup
    OrganizationsModule,
    GithubInstallationsModule,
    RepositoriesModule,
    PullRequestsModule,
    SecurityScansModule,
    SecurityFindingsModule,
    AiAnalysisReportsModule,
    PrCommentsModule,
    ScanJobsModule,

    // features import and setup
    GithubWebhookModule,
    SecurityScanWorkerModule,
  ],
})
export class AppModule {}
