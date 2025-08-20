import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { HarvestLog, Prisma } from '@prisma/client';

@Injectable()
export class HarvestService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.HarvestLogUncheckedCreateInput): Promise<HarvestLog> {
    const newLog = await this.prisma.harvestLog.create({ data });
    await this.updateDailyReportTotals(data.reportId);
    return newLog;
  }

  async findAll(): Promise<HarvestLog[]> {
    return this.prisma.harvestLog.findMany();
  }

  private async updateDailyReportTotals(reportId: string) {
    const logsForReport = await this.prisma.harvestLog.findMany({
      where: { reportId },
    });

    const totalProduction = logsForReport.reduce((sum, log) => {
      return sum + (Number(log.quantity) || 0);
    }, 0);

    await this.prisma.dailyReport.update({
      where: { id: reportId },
      data: { totalProduction },
    });
  }
}