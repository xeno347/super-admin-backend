import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ReportsService } from './reports.service'; // Adjust path if your ReportsService is in a different module

@Injectable()
export class ReportSchedulerService {
  constructor(private readonly reportsService: ReportsService) {}

  /**
   * This method is decorated with @Cron and will execute daily at 8:00 AM.
   * It fetches the current date and calls the sendDailyReport method from ReportsService.
   * Error handling is included to log any failures during report generation or sending.
   */
  @Cron(CronExpression.EVERY_DAY_AT_8AM) // <-- CORRECTED: Changed to CronExpression.EVERY_DAY_AT_8AM
  async handleDailyReportSend() {
    // Get the current date in 'YYYY-MM-DD' format
    const today = new Date().toISOString().split('T')[0];
    
    console.log(`[Scheduler] Attempting to send daily report for ${today} at ${new Date().toLocaleTimeString()}`);
    
    try {
      // Call the sendDailyReport method from the ReportsService
      await this.reportsService.sendDailyReport(today);
      console.log(`[Scheduler] Daily report for ${today} sent successfully!`);
    } catch (error) {
      console.error(`[Scheduler] Failed to send daily report for ${today}:`, error.message);
      // Depending on your needs, you might want to send an alert or notification here
    }
  }

}
