import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DailyReport, Prisma } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ReportsService {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  /**
   * Creates a new daily report.
   * @param data The data for the daily report.
   * @returns The created DailyReport.
   */
  async create(data: Prisma.DailyReportCreateInput): Promise<DailyReport> {
    return this.prisma.dailyReport.create({ data });
  }

  /**
   * Finds all daily reports.
   * @returns An array of DailyReport.
   */
  async findAll(): Promise<DailyReport[]> {
    return this.prisma.dailyReport.findMany();
  }

  /**
   * Retrieves a full daily report by date, including related sales, harvest logs,
   * vehicle logs, attendances, incentives, and expenses.
   * @param date The date for which to retrieve the report (e.g., 'YYYY-MM-DD').
   * @returns The full DailyReport object.
   * @throws NotFoundException if the report for the given date is not found.
   */
  async getFullReportByDate(date: string) {
    const reportDate = new Date(date);

    const report = await this.prisma.dailyReport.findUnique({
      where: { date: reportDate },
      include: {
        sales: true,
        harvestLogs: true,
        vehicleLogs: { include: { vehicle: true } },
        attendances: { include: { staff: true } },
        incentives: { include: { staff: true } },
        expenses: true,
      },
    });

    if (!report) {
      throw new NotFoundException(`Report for date ${date} not found.`);
    }
    return report;
  }
}