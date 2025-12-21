import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event, EventType } from './event.entity';
import { CreateEventDto, UpdateEventDto, EventFilterDto } from './dto/event.dto';
import { User } from '../users/user.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/notification.entity';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    private notificationsService: NotificationsService,
  ) {}

  async create(createEventDto: CreateEventDto, creator: User): Promise<Event> {
    const event = this.eventsRepository.create({
      ...createEventDto,
      creator,
    });
    const savedEvent = await this.eventsRepository.save(event);

    // Отправка уведомлений о новом событии (асинхронно)
    this.notificationsService
      .sendNewEventNotification(savedEvent)
      .catch(err => console.error('Ошибка отправки уведомлений:', err));

    return savedEvent;
  }

  async findNearby(filterDto: EventFilterDto): Promise<Event[]> {
    const { latitude, longitude, radius = 5000, type, limit = 50, offset = 0 } = filterDto;

    // Используем PostGIS для гео-запросов
    // ST_Distance с geography вычисляет расстояние между точками в метрах
    let query = this.eventsRepository
      .createQueryBuilder('event')
      .leftJoinAndSelect('event.creator', 'creator')
      .where('event.isActive = :isActive', { isActive: true })
      .andWhere(
        `ST_Distance(
          ST_MakePoint(event.longitude, event.latitude)::geography,
          ST_MakePoint(:longitude, :latitude)::geography
        ) <= :radius`,
        { latitude, longitude, radius },
      )
      .addSelect(
        `ROUND(ST_Distance(
          ST_MakePoint(event.longitude, event.latitude)::geography,
          ST_MakePoint(:longitude, :latitude)::geography
        ))`,
        'event_distance',
      )
      .orderBy('event_distance', 'ASC')
      .skip(offset)
      .take(limit);

    if (type) {
      query = query.andWhere('event.type = :type', { type });
    }

    const events = await query.getRawAndEntities();

    // Добавляем расстояние к каждому событию
    return events.entities.map((event, index) => {
      const rawEvent = events.raw[index];
      return {
        ...event,
        distance: parseInt(rawEvent.event_distance) || 0,
      };
    });
  }

  async findById(id: string): Promise<Event> {
    const event = await this.eventsRepository.findOne({
      where: { id },
      relations: ['creator', 'comments', 'comments.user'],
    });

    if (!event) {
      throw new NotFoundException('Событие не найдено');
    }

    return event;
  }

  async update(id: string, updateEventDto: UpdateEventDto, user: User): Promise<Event> {
    const event = await this.findById(id);

    if (event.creator.id !== user.id) {
      throw new ForbiddenException('Вы не можете редактировать это событие');
    }

    await this.eventsRepository.update(id, updateEventDto);
    return this.findById(id);
  }

  async delete(id: string, user: User): Promise<void> {
    const event = await this.findById(id);

    if (event.creator.id !== user.id) {
      throw new ForbiddenException('Вы не можете удалить это событие');
    }

    await this.eventsRepository.update(id, { isActive: false });
  }

  async getMyEvents(userId: string): Promise<Event[]> {
    return this.eventsRepository.find({
      where: { creator: { id: userId }, isActive: true },
      relations: ['creator'],
      order: { createdAt: 'DESC' },
    });
  }
}
