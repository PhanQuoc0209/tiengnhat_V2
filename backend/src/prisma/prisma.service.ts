import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    // Connect to database on startup if database is available
    try {
      await this.$connect();
    } catch (error) {
      console.warn('⚠️ [PrismaService] Database connection skipped or failed. Ensure PostgreSQL is running on DATABASE_URL when executing queries.');
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
