// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

// Core Services
import { AppController } from './app.controller';
import { AppService } from './app.service';

// Shared Modules
import { PrismaModule } from './prisma/prisma.module';

// Feature Modules
import { AdminsModule } from './admins/admins.module';
import { StaffModule } from './staff/staff.module';
import { ReportsModule } from './reports/reports.module';
import { SalesModule } from './sales/sales.module';
import { AttendanceModule } from './attendance/attendance.module';
import { IncentivesModule } from './incentives/incentives.module';
import { VehiclesModule } from './vehicles/vehicles.module';
import { HarvestModule } from './harvest/harvest.module';
import { ExpensesModule } from './expenses/expenses.module';
import { ProfilesModule } from './profiles/profiles.module';
import { MailingModule } from './mailing/mailing.module';
import { GrowthModule } from './growth/growth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,

    // Feature Modules
    AdminsModule,
    StaffModule,
    ReportsModule,
    SalesModule,
    AttendanceModule,
    IncentivesModule,
    VehiclesModule,
    HarvestModule,
    ExpensesModule,
    ProfilesModule,
    MailingModule,
    GrowthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
