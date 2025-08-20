import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { AttendanceService } from './attendance.service';

@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post()
  async markAttendance(@Body() body: { reportId: string; staffIds: string[] }) {
    return this.attendanceService.markAttendance(body.reportId, body.staffIds);
  }

  @Get(':reportId')
  async getAttendanceForReport(@Param('reportId') reportId: string) {
      return this.attendanceService.getAttendanceForReport(reportId);
  }
}