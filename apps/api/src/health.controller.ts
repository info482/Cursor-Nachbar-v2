import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';  // <- Diese Zeile ändern

@Controller('health')
export class HealthController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async getHealth() {
    await this.prisma.$queryRaw`SELECT 1`;
    return { 
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: 'connected'
    };
  }
}