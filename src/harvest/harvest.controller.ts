import { Controller, Get, Post, Body } from '@nestjs/common';
import { HarvestService } from './harvest.service';
import type { HarvestLog as HarvestLogModel } from '@prisma/client';

@Controller('harvest')
export class HarvestController {
  constructor(private readonly harvestService: HarvestService) {}

  @Post()
  async createLog(@Body() logData: { plotNumber: string; quantity: number; reportId: string }): Promise<HarvestLogModel> {
    return this.harvestService.create(logData);
  }

  @Get()
  async getAllLogs(): Promise<HarvestLogModel[]> {
    return this.harvestService.findAll();
  }
}