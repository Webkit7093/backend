import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiAnalysisReportEntity } from './entities/ai-analysis-report.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AiAnalysisReportEntity])],
})
export class AiAnalysisReportsModule {}
