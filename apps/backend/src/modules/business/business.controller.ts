import {import { Module } from '@nestjs/common';
































































}  }    return { message: 'Акция удалена' };    await this.eventsService.delete(id, req.user);    this.checkBusinessRole(req.user);  async deletePromotion(@Param('id') id: string, @Request() req) {  @ApiOperation({ summary: 'Удалить акцию' })  @Delete('promotions/:id')  }    return this.eventsService.update(id, updateEventDto, req.user);    this.checkBusinessRole(req.user);  ) {    @Request() req,    @Body() updateEventDto: UpdateEventDto,    @Param('id') id: string,  async updatePromotion(  @ApiOperation({ summary: 'Обновить акцию' })  @Put('promotions/:id')  }    return this.eventsService.create(createEventDto, req.user);    this.checkBusinessRole(req.user);  async createPromotion(@Body() createEventDto: CreateEventDto, @Request() req) {  @ApiOperation({ summary: 'Создать акцию' })  @Post('promotions')  }    return this.eventsService.getMyEvents(req.user.id);    this.checkBusinessRole(req.user);  async getPromotions(@Request() req) {  @ApiOperation({ summary: 'Получить акции бизнес-аккаунта' })  @Get('promotions')  }    }      throw new ForbiddenException('Только бизнес-аккаунты могут использовать эту функцию');    if (user.role !== UserRole.BUSINESS && user.role !== UserRole.ADMIN) {  private checkBusinessRole(user: any) {  constructor(private readonly eventsService: EventsService) {}export class BusinessController {@UseGuards(FirebaseAuthGuard)@Controller('business')@ApiBearerAuth()@ApiTags('business')import { UserRole } from '../users/user.entity';import { CreateEventDto, UpdateEventDto } from '../events/dto/event.dto';import { EventsService } from '../events/events.service';import { FirebaseAuthGuard } from '../auth/guards/firebase-auth.guard';import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';} from '@nestjs/common';  ForbiddenException,  Request,  UseGuards,  Param,  Body,  Delete,  Put,  Post,  Get,  Controller,import { EventsModule } from '../events/events.module';
import { UsersModule } from '../users/users.module';
import { BusinessController } from './business.controller';

@Module({
  imports: [EventsModule, UsersModule],
  controllers: [BusinessController],
})
export class BusinessModule {}
