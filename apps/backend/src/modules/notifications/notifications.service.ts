import { Injectable, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as admin from 'firebase-admin';
import { Notification, NotificationType } from './notification.entity';
import { User } from '../users/user.entity';
import { Event } from '../events/event.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationsRepository: Repository<Notification>,
    @Inject('FIREBASE_APP')
    private firebaseApp: admin.app.App,
  ) {}

  async create(
    user: User,
    type: NotificationType,
    title: string,
    body: string,
    data?: Record<string, any>,
  ): Promise<Notification> {
    const notification = this.notificationsRepository.create({
      user,
      type,
      title,
      body,
      data,
    });

    return this.notificationsRepository.save(notification);
  }

  async sendPushNotification(
    tokens: string[],
    title: string,
    body: string,
    data?: Record<string, any>,
  ): Promise<void> {
    if (!tokens || tokens.length === 0) return;

    const message: admin.messaging.MulticastMessage = {
      notification: { title, body },
      data: data || {},
      tokens,
    };

    try {
      const response = await admin.messaging().sendEachForMulticast(message);
      console.log(`Отправлено уведомлений: ${response.successCount}/${tokens.length}`);
    } catch (error) {
      console.error('Ошибка отправки push-уведомлений:', error);
    }
  }

  async sendNewEventNotification(event: Event): Promise<void> {
    // Здесь можно реализовать логику отправки уведомлений пользователям поблизости
    // Для MVP просто создаем запись в БД
    console.log(`Новое событие создано: ${event.title}`);
  }

  async getUserNotifications(userId: string, limit = 50): Promise<Notification[]> {
    return this.notificationsRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async markAsRead(id: string, userId: string): Promise<void> {
    await this.notificationsRepository.update(
      { id, user: { id: userId } },
      { read: true },
    );
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationsRepository.update(
      { user: { id: userId }, read: false },
      { read: true },
    );
  }
}
