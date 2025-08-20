import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Expense, Prisma } from '@prisma/client';

@Injectable()
export class ExpensesService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.ExpenseUncheckedCreateInput): Promise<Expense> {
    const newExpense = await this.prisma.expense.create({ data });
    await this.updateDailyReportTotals(data.reportId);
    return newExpense;
  }

  async findAll(): Promise<Expense[]> {
    return this.prisma.expense.findMany();
  }

  private async updateDailyReportTotals(reportId: string) {
    const expensesForReport = await this.prisma.expense.findMany({
      where: { reportId: reportId },
    });

    const otherExpenses = expensesForReport.reduce((sum, expense) => {
      return sum + (Number(expense.amount) || 0);
    }, 0);

    const report = await this.prisma.dailyReport.findUnique({
      where: { id: reportId },
    });

    if (report) {
      const totalExpenses = (Number(report.dieselExpense) || 0) +
                            (Number(report.harvestingExpense) || 0) +
                            (Number(report.staffExpense) || 0) +
                            otherExpenses; // Use the new total

      const profit = (Number(report.totalSales) || 0) - totalExpenses;

      await this.prisma.dailyReport.update({
        where: { id: reportId },
        data: {
          otherExpenses: otherExpenses,
          profit: profit,
        },
      });
    }
  }
}