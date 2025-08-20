import {
  Controller,
  Post,
  Body,
  Patch,
  Param,
  Get, // The Get decorator is used for the new endpoint
} from '@nestjs/common';
import { ProfilesService, FindOrCreateProfileDto } from './profiles.service';
import { Prisma } from '@prisma/client';

@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  /**
   * Endpoint to find a profile by ID, or create it (and its associated Admin) if it doesn't exist.
   * @param findOrCreateProfileDto - The DTO from the request body.
   */
  @Post('find-or-create')
  findOrCreate(@Body() findOrCreateProfileDto: FindOrCreateProfileDto) {
    return this.profilesService.findOrCreate(findOrCreateProfileDto);
  }

  /**
   * NEW: Endpoint to find a single profile by its ID.
   * This resolves the 404 Not Found error for GET requests.
   * @param id - The user/profile ID from the URL parameter.
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.profilesService.findOne(id);
  }

  /**
   * Endpoint to update an existing profile.
   * @param id - The user/profile ID from the URL parameter.
   * @param updateProfileDto - The profile data to update from the request body.
   */
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateProfileDto: Prisma.ProfileUpdateInput,
  ) {
    return this.profilesService.update(id, updateProfileDto);
  }
}
