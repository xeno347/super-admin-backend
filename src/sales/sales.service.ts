import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Sale, Prisma } from '@prisma/client';

@Injectable()
export class SalesService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.SaleUncheckedCreateInput): Promise<Sale> {
    // Calculate the amount for this specific sale
    const amount = Number(data.rate) * Number(data.quantity);
    const saleData = { ...data, amount };

    // Create the new sale record in the database
    const newSale = await this.prisma.sale.create({ data: saleData });

    // IMPORTANT: After creating the sale, automatically update the parent daily report
    await this.updateDailyReportTotals(data.reportId);

    return newSale;
  }

  async findAll(): Promise<Sale[]> {
    return this.prisma.sale.findMany();
  }

  /**
   * This private method finds all sales for a report, calculates the new totals,
   * and updates the parent DailyReport record.
   */
  private async updateDailyReportTotals(reportId: string) {
    // Find all sales for the given report
    const salesForReport = await this.prisma.sale.findMany({
      where: { reportId: reportId },
    });

    // Calculate the total sum of all sales amounts
    const totalSales = salesForReport.reduce((sum, sale) => {
      return sum + (Number(sale.amount) || 0);
    }, 0);
    
    // Get the other expenses from the report to recalculate profit
    const report = await this.prisma.dailyReport.findUnique({
        where: { id: reportId }
    });

    if (report) {
        const totalExpenses = (Number(report.dieselExpense) || 0) + 
                              (Number(report.harvestingExpense) || 0) + 
                              (Number(report.staffExpense) || 0) + 
                              (Number(report.otherExpenses) || 0);
        
        const profit = totalSales - totalExpenses;

        // Update the DailyReport with the new totalSales and profit
        await this.prisma.dailyReport.update({
          where: { id: reportId },
          data: { 
              totalSales: totalSales,
              profit: profit
          },
        });
    }
  }
}