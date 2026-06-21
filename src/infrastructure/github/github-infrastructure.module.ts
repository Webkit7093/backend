import { Module } from '@nestjs/common';
import { GithubAppTokenService } from './github-app-token.service';

@Module({
  providers: [GithubAppTokenService],
  exports: [GithubAppTokenService],
})
export class GithubInfrastructureModule {}
