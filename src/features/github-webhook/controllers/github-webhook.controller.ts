import {
  Controller,
  Headers,
  Post,
  type RawBodyRequest,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import * as crypto from 'crypto';
import { GithubWebhookService } from '../services/github-webhook.service';

@Controller('github/webhook')
export class GithubWebhookController {
  constructor(private readonly githubWebhookService: GithubWebhookService) {}

  @Post()
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-github-event') event: string,
    @Headers('x-github-delivery') deliveryId: string,
    @Headers('x-hub-signature-256') signature: string,
  ) {
    const rawBody = req.rawBody;

    if (!rawBody) {
      throw new UnauthorizedException('Missing raw body');
    }

    this.verifySignature(rawBody, signature);

    const payload = JSON.parse(rawBody.toString('utf8'));

    console.log('✅ GitHub Event Received:', {
      event,
      deliveryId,
      action: payload.action,
    });

    return this.githubWebhookService.handleEvent({
      event,
      deliveryId,
      payload,
    });
  }

  private verifySignature(rawBody: Buffer, signature?: string): void {
    if (!signature) {
      throw new UnauthorizedException('Missing GitHub signature');
    }

    const secret = process.env.GITHUB_WEBHOOK_SECRET;

    if (!secret) {
      throw new UnauthorizedException('Missing webhook secret');
    }

    const expectedSignature =
      'sha256=' +
      crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

    const isValid = crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature),
    );

    if (!isValid) {
      throw new UnauthorizedException('Invalid GitHub signature');
    }
  }
}
