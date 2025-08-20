import { Controller, Get, Post, Body } from '@nestjs/common';
import { SalesService } from './sales.service';
import { Sale as SaleModel } from '@prisma/client';

@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

 @Post()
 async createSale(@Body() saleData: { buyer: string; rate: number; quantity: number; reportId: string }): Promise<SaleModel> {
 return this.salesService.create(saleData);
  }

  @Get()
  async getAllSales(): Promise<SaleModel[]> {
    return this.salesService.findAll();
  }


}