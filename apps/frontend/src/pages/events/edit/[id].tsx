import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import Layout from '@/components/Layout';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/api';
import { Loader2, MapPin, ArrowLeft } from 'lucide-react';

// Динамический импорт карты без SSR
const LocationPicker = dynamic(() => import('@/components/LocationPicker'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[400px] rounded-lg bg-gray-100 flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  ),
});

export default function EditEvent() {
  const router = useRouter();
  const { id } = router.query;
  const { user, profile, isLoading: authLoading } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [showMap, setShowMap] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'event',
    eventDate: '',
    eventTime: '',
    address: '',
    latitude: 0,
    longitude: 0,
    imageUrl: '',
    maxParticipants: '',
    tags: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
      return;
    }

    if (user && id && typeof id === 'string') {
      loadEvent(id);
    }
  }, [id, user, authLoading, router]);

  const loadEvent = async (eventId: string) => {
    try {
      setIsLoading(true);
      const event = await api.getEventById(eventId);
      
      // Проверяем, что пользователь - создатель события
      if (event.creator.id !== profile?.id) {
        alert('Вы не можете редактировать это событие');
        router.push(`/events/${eventId}`);
        return;
      }

      // Разбираем eventDate на дату и время, если оно есть
      let eventDate = '';
      let eventTime = '';
      if (event.eventDate) {
        const date = new Date(event.eventDate);
        eventDate = date.toISOString().split('T')[0]; // YYYY-MM-DD
        eventTime = date.toTimeString().slice(0, 5); // HH:MM
      }

      setFormData({
        title: event.title,
        description: event.description,
        type: event.type,
        eventDate,
        eventTime,
        address: event.address,
        latitude: event.latitude,
        longitude: event.longitude,
        imageUrl: event.imageUrl || '',
        maxParticipants: event.maxParticipants ? event.maxParticipants.toString() : '',
        tags: event.tags ? event.tags.join(', ') : '',
      });
    } catch (err: any) {
      console.error('Ошибка загрузки события:', err);
      setError('Не удалось загрузить событие');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || typeof id !== 'string') return;
    
    setIsSaving(true);
    setError('');

    try {
      const eventData: any = {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        address: formData.address,
        latitude: Number(formData.latitude),
        longitude: Number(formData.longitude),
      };

      // Добавляем опциональные поля
      if (formData.eventDate) {
        // Комбинируем дату и время
        const dateTimeString = formData.eventTime 
          ? `${formData.eventDate}T${formData.eventTime}:00`
          : `${formData.eventDate}T00:00:00`;
        eventData.eventDate = new Date(dateTimeString).toISOString();
      }

      if (formData.imageUrl) {
        eventData.imageUrl = formData.imageUrl;
      }

      if (formData.maxParticipants) {
        eventData.maxParticipants = parseInt(formData.maxParticipants);
      }

      if (formData.tags) {
        eventData.tags = formData.tags.split(',').map(t => t.trim()).filter(t => t);
      }

      await api.updateEvent(id, eventData);
      router.push(`/events/${id}`);
    } catch (err: any) {
      console.error('Ошибка обновления события:', err);
      setError(err.response?.data?.message || 'Ошибка обновления события');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleLocationChange = (lat: number, lng: number, address: string) => {
    setFormData(prev => ({ 
      ...prev, 
      latitude: lat, 
      longitude: lng,
      address: address 
    }));
  };

  if (!user) {
    return null;
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="container py-8 flex items-center justify-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8 max-w-2xl">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Назад
        </button>

        <h1 className="text-3xl font-bold text-gray-900 mb-6">Редактировать событие</h1>

        {error && (
          <div className="rounded-md bg-red-50 p-4 mb-6">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="card space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Название *
            </label>
            <input
              type="text"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              className="input"
              placeholder="Название события"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Описание *
            </label>
            <textarea
              name="description"
              required
              value={formData.description}
              onChange={handleChange}
              className="input min-h-[120px]"
              placeholder="Подробное описание"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Тип события *
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="input"
            >
              <option value="event">Мероприятие</option>
              <option value="discount">Скидка</option>
              <option value="group_buy">Совместная покупка</option>
              <option value="announcement">Объявление</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Дата
              </label>
              <input
                type="date"
                name="eventDate"
                value={formData.eventDate}
                onChange={handleChange}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Время
              </label>
              <input
                type="time"
                name="eventTime"
                value={formData.eventTime}
                onChange={handleChange}
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Место проведения *
            </label>
            <div className="relative mb-2">
              <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                name="address"
                required
                value={formData.address}
                onChange={handleChange}
                className="input pl-10"
                placeholder="Улица, дом"
              />
            </div>
            
            <button
              type="button"
              onClick={() => setShowMap(!showMap)}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium mb-2"
            >
              {showMap ? '▼ Скрыть карту' : '▶ Выбрать место на карте'}
            </button>
            
            {showMap && (
              <div className="mb-2">
                <LocationPicker
                  latitude={Number(formData.latitude)}
                  longitude={Number(formData.longitude)}
                  onLocationChange={handleLocationChange}
                />
                <p className="mt-2 text-xs text-gray-500">
                  💡 Кликните на карте, чтобы выбрать точное место проведения события
                </p>
              </div>
            )}
            
            <p className="text-xs text-gray-500">
              Координаты: {Number(formData.latitude).toFixed(6)}, {Number(formData.longitude).toFixed(6)}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              URL изображения
            </label>
            <input
              type="url"
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleChange}
              className="input"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Максимум участников
            </label>
            <input
              type="number"
              name="maxParticipants"
              value={formData.maxParticipants}
              onChange={handleChange}
              className="input"
              placeholder="Оставьте пустым, если без ограничений"
              min="1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Теги
            </label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              className="input"
              placeholder="спорт, семья, дети (через запятую)"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 btn btn-primary flex items-center justify-center"
            >
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Сохранить изменения'}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="btn btn-secondary"
            >
              Отмена
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
