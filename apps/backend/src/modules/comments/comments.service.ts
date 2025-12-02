import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './comment.entity';
import { CreateCommentDto } from './dto/comment.dto';
import { User } from '../users/user.entity';
import { EventsService } from '../events/events.service';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
    private eventsService: EventsService,
  ) {}

  async create(createCommentDto: CreateCommentDto, user: User): Promise<Comment> {
    const event = await this.eventsService.findById(createCommentDto.eventId);

    const comment = this.commentsRepository.create({
      content: createCommentDto.content,
      user,
      event,
      parentId: createCommentDto.parentId,
    });

    return this.commentsRepository.save(comment);
  }

  async findByEventId(eventId: string): Promise<Comment[]> {
    return this.commentsRepository.find({
      where: { event: { id: eventId } },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async delete(id: string, userId: string): Promise<void> {
    const comment = await this.commentsRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!comment) {
      throw new NotFoundException('Комментарий не найден');
    }

    if (comment.user.id !== userId) {
      throw new NotFoundException('Вы не можете удалить этот комментарий');
    }

    await this.commentsRepository.delete(id);
  }
}
