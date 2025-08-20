// src/reports/reports.controller.ts
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ReportsService } from './reports.service';
import type { DailyReport as ReportModel } from '@prisma/client';

@Controller('reports')
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly configService: ConfigService,
  ) {}

  @Post()
  async createReport(@Body() reportData: any): Promise<ReportModel> {
    return this.reportsService.create(reportData);
  }

  @Get()
  async getAllReports(): Promise<ReportModel[]> {
    return this.reportsService.findAll();
  }

  @Get('summary/:date')
  async getReportSummary(@Param('date') date: string) {
    return this.reportsService.getFullReportByDate(date);
  }

  @Post('send-summary')
  async sendReportSummary(@Body() body: { date: string }) {
    // The service now gets the recipient number from the .env file
    return this.reportsService.sendDailyReport(body.date);
  }
}
