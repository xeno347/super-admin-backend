// src/admins/admins.module.ts
import { Module } from '@nestjs/common';
import { AdminsController } from './admins.controller';
import { AdminsService } from './admins.service';

@Module({
  controllers: [AdminsController],
  providers: [AdminsService], // PrismaService is no longer needed here
})
export class AdminsModule {}
