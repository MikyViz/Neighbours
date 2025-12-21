import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { useAuthStore } from '@/store/authStore';
import { useLocationStore } from '@/store/locationStore';
import Layout from '@/components/Layout';
import EventsFeed from '@/components/EventsFeed';
import EventFilters from '@/components/EventFilters';
import { api } from '@/lib/api';
import { MapPin, Loader2 } from 'lucide-react';

// Динамический импорт карты без SSR
const EventsMap = dynamic(() => import('@/components/EventsMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[600px] rounded-lg shadow-md flex items-center justify-center bg-gray-100">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  ),
});

export default function Home() {
  const router = useRouter();
  const { profile, isLoading: authLoading } = useAuthStore();
  const { latitude, longitude, setLocation, setLoading, setError } = useLocationStore();
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);

  // Получение геолокации
  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Геолокация не поддерживается вашим браузером');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      position => {
        setLocation(position.coords.latitude, position.coords.longitude);
        setLoading(false);
      },
      error => {
        console.error('Ошибка получения геолокации:', error);
        setError('Не удалось получить вашу геолокацию');
        // Используем координаты по умолчанию (например, центр Москвы)
        setLocation(55.7558, 37.6173);
        setLoading(false);
      },
    );
  }, []);

  // Загрузка событий
  useEffect(() => {
    if (latitude && longitude) {
      loadEvents();
    }
  }, [latitude, longitude, filter]);

  const loadEvents = async () => {
    try {
      setIsLoadingEvents(true);
      const data = await api.getEventsNearby({
        latitude: latitude!,
        longitude: longitude!,
        radius: 5000,
        type: filter || undefined,
      });
      setEvents(data);
    } catch (error) {
      console.error('Ошибка загрузки событий:', error);
      // Mock данные для демонстрации без backend
      setEvents([]);
    } finally {
      setIsLoadingEvents(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <Layout>
      <div className="container py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">События поблизости</h1>
            {latitude && longitude && (
              <p className="text-gray-600 flex items-center gap-2 mt-1">
                <MapPin className="w-4 h-4" />
                Показаны события в радиусе 5 км
              </p>
            )}
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('list')}
              className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Лента
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`btn ${viewMode === 'map' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Карта
            </button>
          </div>
        </div>

        <EventFilters currentFilter={filter} onFilterChange={setFilter} />

        {isLoadingEvents ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          </div>
        ) : viewMode === 'list' ? (
          <EventsFeed events={events} />
        ) : (
          <EventsMap events={events} userLocation={{ latitude: latitude!, longitude: longitude! }} />
        )}
      </div>
    </Layout>
  );
}
