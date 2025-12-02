import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../../config/typeorm.config';

const dataSource = new DataSource(dataSourceOptions);

async function seed() {
  await dataSource.initialize();

  console.log('🌱 Запуск seed данных...');

  // Здесь можно добавить тестовые данные
  // Например, создать тестового пользователя и несколько событий

  console.log('✅ Seed данных завершен');
  
  await dataSource.destroy();
}

seed().catch(error => {
  console.error('❌ Ошибка seed данных:', error);
  process.exit(1);
});
