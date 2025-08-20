// src/vehicles/vehicles.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Vehicle, VehicleLog, Prisma } from '@prisma/client';

@Injectable()
export class VehiclesService {
  constructor(private prisma: PrismaService) {}

  async createVehicle(data: Prisma.VehicleCreateInput): Promise<Vehicle> {
    return this.prisma.vehicle.create({ data });
  }

  async findAllVehicles(): Promise<Vehicle[]> {
    return this.prisma.vehicle.findMany();
  }

  async updateVehicleStatus(vehicleId: string, status: string): Promise<Vehicle> {
    return this.prisma.vehicle.update({
      where: { id: vehicleId },
      data: { status },
    });
  }

  async createVehicleLog(data: Prisma.VehicleLogUncheckedCreateInput): Promise<VehicleLog> {
    const newLog = await this.prisma.vehicleLog.create({ data });
    await this.updateDailyReportTotals(data.reportId);
    return newLog;
  }

  async findAllVehicleLogs(): Promise<VehicleLog[]> {
    return this.prisma.vehicleLog.findMany({
      include: { vehicle: true },
    });
  }

  private async updateDailyReportTotals(reportId: string) {
    const logsForReport = await this.prisma.vehicleLog.findMany({
      where: { reportId },
    });

    const DIESEL_RATE = 95;
    const totalDieselExpense = logsForReport.reduce((sum, log) => sum + (Number(log.diesel) || 0), 0) * DIESEL_RATE;

    const report = await this.prisma.dailyReport.findUnique({
      where: { id: reportId },
    });

    if (report) {
      const totalExpenses = totalDieselExpense +
                            (Number(report.harvestingExpense) || 0) +
                            (Number(report.staffExpense) || 0) +
                            (Number(report.otherExpenses) || 0);

      const profit = (Number(report.totalSales) || 0) - totalExpenses;

      await this.prisma.dailyReport.update({
        where: { id: reportId },
        data: {
          dieselExpense: totalDieselExpense,
          profit: profit,
        },
      });
    }
  }
}
