import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DailyReport, Prisma } from '@prisma/client';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ReportsService {
  constructor(
    private prisma: PrismaService,
    private whatsappService: WhatsappService,
    private configService: ConfigService,
  ) {}

  /**
   * Creates a new daily report.
   * It takes the input data, explicitly converts the date string to a Date object,
   * and then creates the record in the database.
   * @param data The data for the daily report, where `date` is a string (e.g., 'YYYY-MM-DD').
   * @returns The created DailyReport.
   */
  async create(data: Prisma.DailyReportCreateInput): Promise<DailyReport> {
    // FIX: Convert the date string from the frontend into a proper Date object for Prisma.
    return this.prisma.dailyReport.create({
      data: {
        ...data,
        date: new Date(data.date),
      },
    });
  }

  /**
   * Finds all daily reports.
   * @returns An array of DailyReport.
   */
  async findAll(): Promise<DailyReport[]> {
    return this.prisma.dailyReport.findMany({
      orderBy: {
        date: 'desc', // Optional: order reports by date
      },
    });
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

  /**
   * Generates a daily report summary and sends it via WhatsApp.
   * It fetches the report data, formats it into a human-readable text,
   * retrieves the recipient's phone number from configuration,
   * and then uses the WhatsappService to send the message.
   * @param date The date for which to send the report (e.g., 'YYYY-MM-DD').
   * @returns A message indicating the report has been sent.
   * @throws Error if the recipient phone number is not configured.
   */
  async sendDailyReport(date: string) {
    const reportData = await this.getFullReportByDate(date);
    const reportDate = new Date(date).toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    // 1. Generate the text message for WhatsApp
    const messageBody = this.generateReportText(reportData, reportDate);

    // 2. Get the recipient's phone number from .env
    const recipientPhoneNumber = this.configService.get<string>(
      'YOUR_PERSONAL_PHONE_NUMBER',
    );

    // 3. Validate that the recipient phone number is defined
    if (!recipientPhoneNumber) {
      throw new Error(
        'Recipient phone number is not configured. Please set YOUR_PERSONAL_PHONE_NUMBER in the .env file.',
      );
    }

    // 4. Send the message via WhatsApp
    await this.whatsappService.sendMessage(recipientPhoneNumber, messageBody);

    return { message: `Report for ${date} sent to ${recipientPhoneNumber}` };
  }

  /**
   * Helper function to generate a formatted text message for the daily report.
   * Uses WhatsApp Markdown-like formatting for bold text and code blocks.
   * @param report The daily report data.
   * @param reportDate The formatted date string for the report.
   * @returns A formatted string ready for WhatsApp.
   */
  private generateReportText(report: any, reportDate: string): string {
    const totalExpenses =
      (Number(report.dieselExpense) || 0) +
      (Number(report.harvestingExpense) || 0) +
      (Number(report.staffExpense) || 0) +
      (Number(report.otherExpenses) || 0);

    // Using WhatsApp formatting like *bold* and ```code blocks```
    return `
*Amrit Dairy Report: ${reportDate}*
-----------------------------------
*Key Metrics:*
\`\`\`
Total Sales:       ₹${Number(report.totalSales).toFixed(2)}
Total Production:  ${Number(report.totalProduction)} kg
Total Expenses:    ₹${totalExpenses.toFixed(2)}
Profit:            ₹${Number(report.profit).toFixed(2)}
\`\`\`
-----------------------------------
*Sales Details (${report.sales.length} transactions):*
${
  report.sales.map((s) => `- ${s.buyer}: ₹${Number(s.amount).toFixed(2)}`).join('\n') ||
  '- No sales recorded.'
}
-----------------------------------
*Staff Present (${report.attendances.length}):*
${
  report.attendances.map((a) => `- ${a.staff.name}`).join('\n') ||
  '- No staff marked present.'
}
    `;
  }
}
