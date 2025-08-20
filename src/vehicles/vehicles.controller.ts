// src/vehicles/vehicles.controller.ts
import { Controller, Get, Post, Body, Param, Patch } from '@nestjs/common';
import { VehiclesService } from './vehicles.service';
import { Vehicle, VehicleLog } from '@prisma/client';
import { Prisma } from '@prisma/client';

@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  // --- Vehicles Endpoints ---

  @Post()
  createVehicle(@Body() data: Prisma.VehicleCreateInput): Promise<Vehicle> {
    return this.vehiclesService.createVehicle(data);
  }

  @Get()
  findAllVehicles(): Promise<Vehicle[]> {
    return this.vehiclesService.findAllVehicles();
  }

  @Patch(':id/status')
  updateVehicleStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ): Promise<Vehicle> {
    return this.vehiclesService.updateVehicleStatus(id, status);
  }

  // --- Vehicle Logs Endpoints ---

  @Post('logs')
  createVehicleLog(@Body() data: Prisma.VehicleLogUncheckedCreateInput): Promise<VehicleLog> {
    return this.vehiclesService.createVehicleLog(data);
  }

  @Get('logs')
  findAllVehicleLogs(): Promise<VehicleLog[]> {
    return this.vehiclesService.findAllVehicleLogs();
  }
}
