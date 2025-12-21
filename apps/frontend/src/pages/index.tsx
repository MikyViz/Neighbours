import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { useAuthStore } from '@/store/authStore';
import { useLocationStore } from '@/store/locationStore';
import { useSavedLocationsStore } from '@/store/savedLocationsStore';
import Layout from '@/components/Layout';
import EventsFeed from '@/components/EventsFeed';
import EventFilters from '@/components/EventFilters';
import { api } from '@/lib/api';
import { MapPin, Loader2, Settings } from 'lucide-react';

// Динамический импорт карты без SSR
const EventsMap = dynamic(() => import('@/components/EventsMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[600px] rounded-lg shadow-md flex items-center justify-center bg-gray-100">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  ),
});

const LocationMenu = dynamic(() => import('@/components/LocationMenu'), {
  ssr: false,
});

export default function Home() {
  const router = useRouter();
  const { profile, isLoading: authLoading } = useAuthStore();
  const { latitude, longitude, setLocation, setLoading, setError } = useLocationStore();
  const { currentLocationId, locations } = useSavedLocationsStore();
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState<string | null>(null);
  const [radius, setRadius] = useState(5000); // Default 5km
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [showRadiusMenu, setShowRadiusMenu] = useState(false);
  const [showLocationMenu, setShowLocationMenu] = useState(false);

  const radiusOptions = [
    { value: 1000, label: '1 км' },
    { value: 3000, label: '3 км' },
    { value: 5000, label: '5 км' },
    { value: 10000, label: '10 км' },
    { value: 20000, label: '20 км' },
  ];

  // Получаем название текущей локации
  const currentLocationName = currentLocationId
    ? locations.find(loc => loc.id === currentLocationId)?.name || 'Текущее местоположение'
    : 'Текущее местоположение';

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
  }, [latitude, longitude, filter, radius]);

  const loadEvents = async () => {
    try {
      setIsLoadingEvents(true);
      const data = await api.getEventsNearby({
        latitude: latitude!,
        longitude: longitude!,
        radius: radius,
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
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">События поблизости</h1>
            {latitude && longitude && (
              <div className="relative">
                <p className="text-gray-600 dark:text-gray-400 flex items-center gap-2 mt-1">
                  <button
                    onClick={() => setShowLocationMenu(true)}
                    className="flex items-center gap-1 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                    title="Изменить местоположение"
                  >
                    <MapPin className="w-4 h-4" />
                    <span className="font-medium">{currentLocationName}</span>
                    <span className="mx-1">•</span>
                    <span>радиус {radius >= 1000 ? `${radius / 1000} км` : `${radius} м`}</span>
                  </button>
                  <button
                    onClick={() => setShowRadiusMenu(!showRadiusMenu)}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                    title="Изменить радиус"
                  >
                    <Settings className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  </button>
                </p>
                
                {/* Dropdown menu для радиуса */}
                {showRadiusMenu && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setShowRadiusMenu(false)}
                    />
                    <div className="absolute top-full left-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-20 min-w-[120px]">
                      {radiusOptions.map(option => (
                        <button
                          key={option.value}
                          onClick={() => {
                            setRadius(option.value);
                            setShowRadiusMenu(false);
                          }}
                          className={`w-full text-left px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                            radius === option.value ? 'bg-primary-50 dark:bg-primary-900 text-primary-600 dark:text-primary-400 font-medium' : 'text-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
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

        <EventFilters 
          currentFilter={filter} 
          onFilterChange={setFilter}
        />

        {isLoadingEvents ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          </div>
        ) : viewMode === 'list' ? (
          <EventsFeed events={events} />
        ) : (
          <EventsMap events={events} userLocation={{ latitude: latitude!, longitude: longitude! }} />
        )}

        {/* Location Menu Modal */}
        {showLocationMenu && (
          <LocationMenu
            onClose={() => setShowLocationMenu(false)}
            onLocationSelect={loadEvents}
          />
        )}
      </div>
    </Layout>
  );
}
