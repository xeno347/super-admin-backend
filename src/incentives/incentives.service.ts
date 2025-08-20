import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Incentive, Prisma } from '@prisma/client';

@Injectable()
export class IncentivesService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.IncentiveUncheckedCreateInput): Promise<Incentive> {
    const newIncentive = await this.prisma.incentive.create({ data });
    await this.updateDailyReportTotals(data.reportId);
    return newIncentive;
  }

  async findAll(): Promise<Incentive[]> {
    return this.prisma.incentive.findMany({
      include: { staff: true }, // Include staff name in the result
    });
  }

  private async updateDailyReportTotals(reportId: string) {
    // 1. Calculate total wages from attendance
    const presentStaff = await this.prisma.staff.findMany({
      where: { attendances: { some: { reportId } } },
    });
    const totalWages = presentStaff.reduce((sum, staff) => sum + (Number(staff.wages) || 0), 0);

    // 2. Calculate total incentives for the report
    const incentivesForReport = await this.prisma.incentive.findMany({
      where: { reportId },
    });
    const totalIncentives = incentivesForReport.reduce((sum, inc) => sum + (Number(inc.amount) || 0), 0);

    // 3. Combine them for the total staff expense
    const staffExpense = totalWages + totalIncentives;

    // 4. Recalculate profit
    const report = await this.prisma.dailyReport.findUnique({
      where: { id: reportId },
    });

    if (report) {
      const totalExpenses = (Number(report.dieselExpense) || 0) +
                            (Number(report.harvestingExpense) || 0) +
                            staffExpense +
                            (Number(report.otherExpenses) || 0);

      const profit = (Number(report.totalSales) || 0) - totalExpenses;

      await this.prisma.dailyReport.update({
        where: { id: reportId },
        data: { staffExpense, profit },
      });
    }
  }
}