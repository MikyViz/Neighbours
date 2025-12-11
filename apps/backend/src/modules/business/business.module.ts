import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module';
import { UsersModule } from '../users/users.module';
import { BusinessController } from './business.controller';

@Module({
  imports: [EventsModule, UsersModule],
  controllers: [BusinessController],
})
export class BusinessModule {}
