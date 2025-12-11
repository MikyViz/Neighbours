import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialMigration1700000000000 implements MigrationInterface {
  name = 'InitialMigration1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Включаем необходимые расширения PostgreSQL
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS postgis`);

    // Создаем таблицу users
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "email" varchar NOT NULL UNIQUE,
        "displayName" varchar NOT NULL,
        "photoURL" varchar,
        "phoneNumber" varchar,
        "role" varchar NOT NULL DEFAULT 'user',
        "firebaseUid" varchar NOT NULL UNIQUE,
        "latitude" decimal(10,7),
        "longitude" decimal(10,7),
        "address" varchar,
        "notificationsEnabled" boolean NOT NULL DEFAULT true,
        "fcmTokens" text[],
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now()
      )
    `);

    // Создаем таблицу events
    await queryRunner.query(`
      CREATE TABLE "events" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "title" varchar NOT NULL,
        "description" text NOT NULL,
        "type" varchar NOT NULL,
        "eventDate" timestamp,
        "eventTime" varchar,
        "latitude" decimal(10,7) NOT NULL,
        "longitude" decimal(10,7) NOT NULL,
        "address" varchar NOT NULL,
        "imageUrl" varchar,
        "participantsCount" integer NOT NULL DEFAULT 0,
        "maxParticipants" integer,
        "tags" text[],
        "isActive" boolean NOT NULL DEFAULT true,
        "creatorId" uuid NOT NULL,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "fk_creator" FOREIGN KEY ("creatorId") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // Создаем индексы для геолокации
    await queryRunner.query(`CREATE INDEX "idx_events_location" ON "events" ("latitude", "longitude")`);

    // Создаем таблицу comments
    await queryRunner.query(`
      CREATE TABLE "comments" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "content" text NOT NULL,
        "userId" uuid NOT NULL,
        "eventId" uuid NOT NULL,
        "parentId" uuid,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "fk_comment_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_comment_event" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE
      )
    `);

    // Создаем таблицу notifications
    await queryRunner.query(`
      CREATE TABLE "notifications" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "type" varchar NOT NULL,
        "title" varchar NOT NULL,
        "body" text NOT NULL,
        "data" jsonb,
        "userId" uuid NOT NULL,
        "read" boolean NOT NULL DEFAULT false,
        "sent" boolean NOT NULL DEFAULT false,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "fk_notification_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // Создаем индексы
    await queryRunner.query(`CREATE INDEX "idx_notifications_user" ON "notifications" ("userId", "read")`);
    await queryRunner.query(`CREATE INDEX "idx_comments_event" ON "comments" ("eventId")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "notifications"`);
    await queryRunner.query(`DROP TABLE "comments"`);
    await queryRunner.query(`DROP TABLE "events"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP EXTENSION IF EXISTS postgis`);
  }
}
