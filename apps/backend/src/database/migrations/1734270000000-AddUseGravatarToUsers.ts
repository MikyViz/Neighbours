import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddUseGravatarToUsers1734270000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'users',
      new TableColumn({
        name: 'useGravatar',
        type: 'boolean',
        default: false,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('users', 'useGravatar');
  }
}
