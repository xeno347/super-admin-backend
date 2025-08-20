// src/reports/dto/create-report.dto.ts
import { IsDateString, IsNumber, IsOptional } from 'class-validator';

export class CreateReportDto {
  @IsDateString()
  date: string;

  @IsNumber()
  @IsOptional()
  totalProduction?: number;

  @IsNumber()
  @IsOptional()
  dieselExpense?: number;

  @IsNumber()
  @IsOptional()
  harvestingExpense?: number;

  @IsNumber()
  @IsOptional()
  totalSales?: number;

  @IsNumber()
  @IsOptional()
  staffExpense?: number;

  @IsNumber()
  @IsOptional()
  otherExpenses?: number;

  @IsNumber()
  @IsOptional()
  profit?: number;
}
