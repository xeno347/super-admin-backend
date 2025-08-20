import { Controller, Get, Post, Body } from '@nestjs/common';
import { ExpensesService } from './expenses.service';
import type { Expense as ExpenseModel } from '@prisma/client';

@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Post()
  async createExpense(@Body() expenseData: { category: string; description?: string; amount: number; reportId: string }): Promise<ExpenseModel> {
    return this.expensesService.create(expenseData);
  }

  @Get()
  async getAllExpenses(): Promise<ExpenseModel[]> {
    return this.expensesService.findAll();
  }
}