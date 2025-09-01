import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Patch, UseInterceptors, UploadedFile, Request, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserService } from './user.service';
import { User } from './entities/user.entity';
import { AuthGuard } from '../auth/auth.guard';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  async findAll(): Promise<User[]> {
    return this.userService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<User> {
    return this.userService.findOne(+id);
  }
  
  @UseGuards(AuthGuard)
  @Patch('/me')
  async updateCurrentUser(@Request() req, @Body() updateUserDto: UpdateUserDto): Promise<User> {
    const authId = req.user.sub; // auth_id from JWT
    return this.userService.update(authId, updateUserDto);
  }

  @UseGuards(AuthGuard)
  @Delete('/me')
  async removeCurrentUser(@Request() req): Promise<{ message: string }> {
    const authId = req.user.sub;
    await this.userService.remove(authId);
    return { message: 'User account deleted successfully.' };
  }

  @UseGuards(AuthGuard)
  @Patch('/me/photo')
  @UseInterceptors(FileInterceptor('photo'))
  async uploadProfilePhoto(@Request() req, @UploadedFile() file: Express.Multer.File): Promise<User> {
    const authId = req.user.sub;
    if (!file) {
      throw new BadRequestException('Photo file is required.');
    }
    return this.userService.uploadProfilePhoto(authId, file);
  }
}
