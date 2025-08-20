import { Controller, Get, Post, Body } from '@nestjs/common';
import { StaffService } from './staff.service';
import { Staff as StaffModel } from '@prisma/client';

@Controller('staff')
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Post()
  async createStaff(@Body() staffData: { name: string; role: string; wages: number }): Promise<StaffModel> {
    return this.staffService.create(staffData);
  }

  @Get()
  async getAllStaff(): Promise<StaffModel[]> {
    return this.staffService.findAll();
  }
}