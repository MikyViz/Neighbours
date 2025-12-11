import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  ForbiddenException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { FirebaseAuthGuard } from '../auth/guards/firebase-auth.guard';
import { EventsService } from '../events/events.service';
import { CreateEventDto, UpdateEventDto } from '../events/dto/event.dto';
import { UserRole } from '../users/user.entity';

@ApiTags('business')
@ApiBearerAuth()
@Controller('business')
@UseGuards(FirebaseAuthGuard)
export class BusinessController {
  constructor(private readonly eventsService: EventsService) {}

  private checkBusinessRole(user: any) {
    if (user.role !== UserRole.BUSINESS && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Только бизнес-аккаунты могут использовать эту функцию');
    }
  }

  @Get('promotions')
  @ApiOperation({ summary: 'Получить акции бизнес-аккаунта' })
  async getPromotions(@Request() req) {
    this.checkBusinessRole(req.user);
    return this.eventsService.getMyEvents(req.user.id);
  }

  @Post('promotions')
  @ApiOperation({ summary: 'Создать акцию' })
  async createPromotion(@Body() createEventDto: CreateEventDto, @Request() req) {
    this.checkBusinessRole(req.user);
    return this.eventsService.create(createEventDto, req.user);
  }

  @Put('promotions/:id')
  @ApiOperation({ summary: 'Обновить акцию' })
  async updatePromotion(
    @Param('id') id: string,
    @Body() updateEventDto: UpdateEventDto,
    @Request() req,
  ) {
    this.checkBusinessRole(req.user);
    return this.eventsService.update(id, updateEventDto, req.user);
  }

  @Delete('promotions/:id')
  @ApiOperation({ summary: 'Удалить акцию' })
  async deletePromotion(@Param('id') id: string, @Request() req) {
    this.checkBusinessRole(req.user);
    await this.eventsService.delete(id, req.user);
    return { message: 'Акция удалена' };
  }
}
