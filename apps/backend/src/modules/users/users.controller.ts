import {
  Controller,
  Get,
  Put,
  Body,
  UseGuards,
  Request,
  Post,
  Delete,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto, FcmTokenDto } from './dto/user.dto';
import { FirebaseAuthGuard } from '../auth/guards/firebase-auth.guard';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(FirebaseAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Получить профиль текущего пользователя' })
  async getProfile(@Request() req) {
    return this.usersService.findById(req.user.id);
  }

  @Put('me')
  @ApiOperation({ summary: 'Обновить профиль' })
  async updateProfile(@Request() req, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(req.user.id, updateUserDto);
  }

  @Post('fcm-token')
  @ApiOperation({ summary: 'Добавить FCM токен' })
  async addFcmToken(@Request() req, @Body() fcmTokenDto: FcmTokenDto) {
    await this.usersService.addFcmToken(req.user.id, fcmTokenDto.token);
    return { message: 'Токен добавлен' };
  }

  @Delete('fcm-token')
  @ApiOperation({ summary: 'Удалить FCM токен' })
  async removeFcmToken(@Request() req, @Body() fcmTokenDto: FcmTokenDto) {
    await this.usersService.removeFcmToken(req.user.id, fcmTokenDto.token);
    return { message: 'Токен удален' };
  }
}
