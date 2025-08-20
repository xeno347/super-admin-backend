// src/admins/admins.service.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { Admin, Prisma } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';

@Injectable()
export class AdminsService {
  private supabaseAdmin;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
    const supabaseKey = this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Supabase URL or Service Role Key is not defined.');
    }

    this.supabaseAdmin = createClient(supabaseUrl, supabaseKey);
  }

  // --- Function to invite a user by email ---
  async createAdmin(email: string): Promise<Admin> {
    const { data, error } = await this.supabaseAdmin.auth.admin.inviteUserByEmail(email);

    if (error) {
      throw new Error(`Supabase invite error: ${error.message}`);
    }
    
    if (!data.user || !data.user.email) {
        throw new Error('User was not created properly in Supabase.');
    }

    return this.prisma.admin.create({
      data: {
        id: data.user.id,
        email: data.user.email,
      },
    });
  }

  // --- Function to create a user with a password ---
  async createUserWithPassword(email: string, password: string): Promise<Admin> {
    const { data, error } = await this.supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Marks the email as confirmed
    });

    if (error) {
      if (error.message.includes('Password should be at least 6 characters')) {
          throw new Error('Password must be at least 6 characters long.');
      }
      throw new Error(`Supabase create error: ${error.message}`);
    }

    if (!data.user || !data.user.email) {
      throw new Error('User was not created properly in Supabase.');
    }

    return this.prisma.admin.create({
      data: {
        id: data.user.id,
        email: data.user.email,
      },
    });
  }

  // --- Function to get all admins ---
  async admins(): Promise<Admin[]> {
    return this.prisma.admin.findMany();
  }

  // --- Function to delete an admin ---
  async deleteAdmin(where: Prisma.AdminWhereUniqueInput): Promise<Admin> {
    // Note: This only deletes from the Prisma DB. 
    // For a complete solution, you would also call:
    // await this.supabaseAdmin.auth.admin.deleteUser(where.id);
    return this.prisma.admin.delete({ where });
  }
}
