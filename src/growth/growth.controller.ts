import { Controller, Get, Post, Patch, Body, Param, Delete } from '@nestjs/common';
import { GrowthService } from './growth.service';
import type { Growth } from '@prisma/client';

@Controller('growth')
export class GrowthController {
  constructor(private readonly growthService: GrowthService) {}

  @Get()
  getAll(): Promise<Growth[]> {
    return this.growthService.findAll();
  }

  @Post()
  create(@Body() body: any): Promise<Growth> {
    return this.growthService.createFromSimpleDate(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any): Promise<Growth> {
    return this.growthService.update(id, body);
  }

  @Post('analyze')
  analyze(@Body() growth: Growth): { suggestions: string[] } {
    return { suggestions: this.growthService.analyzeSoil(growth) };
  }

  @Delete('reset')
  deleteAll(): Promise<{ deletedCount: number }> {
    return this.growthService.deleteAll();
  }
}
