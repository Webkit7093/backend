import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createAppAuth } from '@octokit/auth-app';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class GithubAppTokenService {
  constructor(private readonly configService: ConfigService) {}

  async getInstallationToken(installationId: string): Promise<string> {
    const appId = this.configService.get<string>('GITHUB_APP_ID');
    const privateKeyPath = this.configService.get<string>(
      'GITHUB_PRIVATE_KEY_PATH',
    );

    if (!appId || !privateKeyPath) {
      throw new Error('GitHub App ID or private key path is missing');
    }

    const resolvedPrivateKeyPath = path.resolve(process.cwd(), privateKeyPath);
    const privateKey = fs.readFileSync(resolvedPrivateKeyPath, 'utf8');

    const auth = createAppAuth({
      appId,
      privateKey,
    });

    const installationAuthentication = await auth({
      type: 'installation',
      installationId: Number(installationId),
    });

    return installationAuthentication.token;
  }
}
