import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus() {
    return {
      status: 'online',
      platform: 'Sensei Nihongo Japanese Learning Platform API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    };
  }
}
