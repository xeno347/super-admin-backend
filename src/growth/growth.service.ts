import { Injectable, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, Growth } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

@Injectable()
export class GrowthService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.GrowthCreateInput): Promise<Growth> {
    try {
      return await this.prisma.growth.create({ data });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Plot number must be unique.');
      }
      throw error;
    }
  }

  async createFromSimpleDate(input: {
    plotNumber: string;
    cropName?: string;
    soilType?: string;
    sowingDate: string;           // Expected dd/mm/yyyy
    ph?: number | null;
    organicCarbon?: number | null;
    nitrogen?: number | null;
    phosphorus?: number | null;
    potassium?: number | null;
  }): Promise<Growth> {
    const { sowingDate, ...rest } = input;
    const [day, month, year] = sowingDate.split('/').map(Number);

    if (![day, month, year].every(n => !isNaN(n))) {
      throw new BadRequestException('Invalid date format; use dd/mm/yyyy');
    }

    const dateObj = new Date(year, month - 1, day);
    if (isNaN(dateObj.getTime())) {
      throw new BadRequestException('Invalid date value.');
    }

    return this.create({ ...rest, sowingDate: dateObj });
  }

  findAll(): Promise<Growth[]> {
    return this.prisma.growth.findMany({ orderBy: { plotNumber: 'asc' } });
  }

  update(id: string, data: Prisma.GrowthUpdateInput): Promise<Growth> {
    return this.prisma.growth.update({ where: { id }, data });
  }

  async deleteAll(): Promise<{ deletedCount: number }> {
    const result = await this.prisma.growth.deleteMany();
    return { deletedCount: result.count };
  }

  analyzeSoil(growthData: Growth): string[] {
    const suggestions: string[] = [];
    if (growthData.ph && growthData.ph > 7.5) suggestions.push('Alkaline soil. Consider gypsum.');
    if (growthData.ph && growthData.ph < 6.5) suggestions.push('Acidic soil. Consider lime.');
    if (growthData.organicCarbon && growthData.organicCarbon < 0.5) suggestions.push('Low organic carbon. Add compost.');
    if (growthData.nitrogen && growthData.nitrogen < 280) suggestions.push('Low nitrogen. Apply urea.');
    if (growthData.phosphorus && growthData.phosphorus < 15) suggestions.push('Low phosphorus. Use DAP.');
    if (growthData.potassium && growthData.potassium > 280) suggestions.push('High potassium. Avoid K fertilizers.');
    if (!suggestions.length) suggestions.push('Soil is balanced. Great!');
    return suggestions;
  }
}
