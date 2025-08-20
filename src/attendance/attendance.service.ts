import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  async markAttendance(reportId: string, staffIds: string[]) {
    // First, clear existing attendance for this report to handle updates
    await this.prisma.staffAttendance.deleteMany({
      where: { reportId: reportId },
    });

    // Create new attendance records for the provided staff IDs
    const attendanceData = staffIds.map((staffId) => ({
      reportId,
      staffId,
    }));
    await this.prisma.staffAttendance.createMany({
      data: attendanceData,
    });

    // After marking attendance, update the parent daily report
    await this.updateDailyReportTotals(reportId);

    return { message: 'Attendance marked successfully' };
  }

  async getAttendanceForReport(reportId: string) {
      return this.prisma.staffAttendance.findMany({
          where: { reportId },
          select: { staffId: true } // Only return the staff IDs
      });
  }

  private async updateDailyReportTotals(reportId: string) {
    // Find the staff members who were marked present
    const presentStaff = await this.prisma.staff.findMany({
        where: {
            attendances: {
                some: { reportId: reportId }
            }
        }
    });

    // Calculate the total staff expense for the day
    const staffExpense = presentStaff.reduce((sum, staff) => {
      return sum + (Number(staff.wages) || 0);
    }, 0);

    const report = await this.prisma.dailyReport.findUnique({
        where: { id: reportId }
    });

    if (report) {
        const totalExpenses = (Number(report.dieselExpense) || 0) + 
                              (Number(report.harvestingExpense) || 0) + 
                              staffExpense + // Use the newly calculated staff expense
                              (Number(report.otherExpenses) || 0);

        const profit = (Number(report.totalSales) || 0) - totalExpenses;

        await this.prisma.dailyReport.update({
          where: { id: reportId },
          data: { 
              staffExpense: staffExpense,
              profit: profit
          },
        });
    }
  }
}