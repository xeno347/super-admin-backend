// src/mailer/mailer.service.ts
import { Injectable } from '@nestjs/common';
import { MailerService as NestMailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailerService {
  constructor(private readonly mailerService: NestMailerService) {}

  async sendDailyReport(
    to: string,
    subject: string,
    template: string, // e.g., "report-summary" -> templates/report-summary.hbs
    context: any,
  ) {
    await this.mailerService.sendMail({
      to,
      subject,
      template, // looks inside /templates
      context,  // dynamic data for template
    });
  }
}
