import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(configService: ConfigService) {
    const rawUrl = configService.get<string>('DATABASE_URL');
    const connectionString =
      rawUrl && !rawUrl.includes('${')
        ? rawUrl
        : `postgresql://${configService.get<string>('DB_USER', 'postgres')}:${configService.get<string>('DB_PASSWORD', 'your_password_here')}@${configService.get<string>('DB_HOST', 'localhost')}:${configService.get<string>('DB_PORT', '5432')}/${configService.get<string>('DB_NAME', 'keebs_db')}?schema=public`;

    const adapter = new PrismaPg({ connectionString });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
