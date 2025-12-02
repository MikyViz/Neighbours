import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  Index,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Comment } from '../comments/comment.entity';

export enum EventType {
  EVENT = 'event',
  DISCOUNT = 'discount',
  GROUP_BUY = 'group_buy',
  ANNOUNCEMENT = 'announcement',
}

@Entity('events')
export class Event {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column({
    type: 'enum',
    enum: EventType,
  })
  type: EventType;

  @Column({ type: 'timestamp', nullable: true })
  eventDate: Date;

  @Column({ nullable: true })
  eventTime: string;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  @Index()
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  @Index()
  longitude: number;

  @Column()
  address: string;

  @Column({ nullable: true })
  imageUrl: string;

  @Column({ default: 0 })
  participantsCount: number;

  @Column({ type: 'int', nullable: true })
  maxParticipants: number;

  @Column({ type: 'simple-array', nullable: true })
  tags: string[];

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => User, user => user.events, { eager: true })
  creator: User;

  @OneToMany(() => Comment, comment => comment.event)
  comments: Comment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Вычисляемое поле для расстояния (используется в запросах)
  distance?: number;
}
