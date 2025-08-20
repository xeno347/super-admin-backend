import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Staff, Prisma } from '@prisma/client';

@Injectable()
export class StaffService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.StaffCreateInput): Promise<Staff> {
    return this.prisma.staff.create({ data });
  }

  async findAll(): Promise<Staff[]> {
    return this.prisma.staff.findMany();
  }
}