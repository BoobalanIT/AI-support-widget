import { Injectable } from '@nestjs/common';
import type { HealthResponse } from '@ai-support-widget/shared';

@Injectable()
export class AppService {
  getHealth(): HealthResponse {
    return {
      status: 'ok',
      service: 'api',
      timestamp: new Date().toISOString(),
    };
  }
}
