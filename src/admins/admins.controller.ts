// src/admins/admins.controller.ts
import { Controller, Get, Post, Body, Delete, Param } from '@nestjs/common';
import { AdminsService } from './admins.service';
import { Admin as AdminModel } from '@prisma/client';

@Controller('admins')
export class AdminsController {
  constructor(private readonly adminsService: AdminsService) {}

  @Get()
  async getAdmins(): Promise<AdminModel[]> {
    return this.adminsService.admins();
  }

  // This is the "Invite" endpoint
  @Post()
  async createAdmin(@Body() adminData: { email: string }): Promise<AdminModel> {
    return this.adminsService.createAdmin(adminData.email);
  }

  // This is the new "Create User" endpoint
  @Post('create')
  async createUserWithPassword(@Body() userData: { email: string; password: string }): Promise<AdminModel> {
    return this.adminsService.createUserWithPassword(userData.email, userData.password);
  }

  @Delete(':id')
  async deleteAdmin(@Param('id') id: string): Promise<AdminModel> {
    return this.adminsService.deleteAdmin({ id });
  }
}