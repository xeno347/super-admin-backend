import { Controller, Get, Post, Body } from '@nestjs/common';
import { IncentivesService } from './incentives.service';
import type { Incentive as IncentiveModel } from '@prisma/client';

@Controller('incentives')
export class IncentivesController {
  constructor(private readonly incentivesService: IncentivesService) {}

  @Post()
  async createIncentive(@Body() incentiveData: { amount: number; description?: string; staffId: string; reportId: string }): Promise<IncentiveModel> {
    return this.incentivesService.create(incentiveData);
  }

  @Get()
  async getAllIncentives(): Promise<IncentiveModel[]> {
    return this.incentivesService.findAll();
  }
}