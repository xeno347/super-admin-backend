import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, Profile } from '@prisma/client';

// DTO to ensure both ID and Email are provided for creation
export class FindOrCreateProfileDto {
  userId: string;
  userEmail: string;
}

@Injectable()
export class ProfilesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Finds a profile by ID. If not found, it creates a new Admin and an associated Profile.
   * This prevents foreign key constraint errors.
   * @param dto The data transfer object containing the userId and userEmail.
   * @returns The found or newly created Profile.
   */
  async findOrCreate(dto: FindOrCreateProfileDto): Promise<Profile> {
    const { userId, userEmail } = dto;

    const profile = await this.prisma.profile.findUnique({
      where: { id: userId },
    });

    // If the profile already exists, return it.
    if (profile) {
      return profile;
    }

    // If no profile is found, create a new Admin and a nested Profile.
    const newAdmin = await this.prisma.admin.create({
      data: {
        id: userId,
        email: userEmail,
        profile: {
          create: {
            role: 'Farm Manager',
          },
        },
      },
      include: {
        profile: true, // This ensures the created profile is returned
      },
    });

    return newAdmin.profile!;
  }

  /**
   * Finds a single profile by its ID.
   * @param id The ID of the profile to find.
   * @returns The found profile.
   * @throws NotFoundException if no profile with the given ID is found.
   */
  async findOne(id: string): Promise<Profile> {
    const profile = await this.prisma.profile.findUnique({
      where: { id },
    });

    if (!profile) {
      throw new NotFoundException(`Profile with ID "${id}" not found.`);
    }
    return profile;
  }

  /**
   * Updates an existing profile.
   * @param userId The ID of the profile to update.
   * @param data The data to update the profile with.
   * @returns The updated Profile.
   * @throws NotFoundException if the profile does not exist.
   */
  async update(
    userId: string,
    data: Prisma.ProfileUpdateInput,
  ): Promise<Profile> {
    // First, check if the profile exists to provide a clear error message.
    await this.findOne(userId);

    // If it exists, proceed with the update.
    return this.prisma.profile.update({
      where: { id: userId },
      data,
    });
  }
}
