import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { WhatsappModule } from 'src/whatsapp/whatsapp.module'; // <-- IMPORT

@Module({
  imports: [WhatsappModule], // <-- ADD
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}