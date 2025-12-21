import { useState } from 'react';
import { MapPin, Plus, X, Navigation, Home, Briefcase, GraduationCap, Edit2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useSavedLocationsStore, SavedLocation } from '@/store/savedLocationsStore';
import { useLocationStore } from '@/store/locationStore';

const LocationPicker = dynamic(() => import('@/components/LocationPicker'), {
  ssr: false,
  loading: () => <div className="w-full h-[300px] bg-gray-100 rounded-lg animate-pulse" />,
});

interface LocationMenuProps {
  onClose: () => void;
  onLocationSelect: (lat: number, lng: number) => void;
}

const locationIcons: Record<string, any> = {
  'Дом': Home,
  'Работа': Briefcase,
  'Учеба': GraduationCap,
  'default': MapPin,
};

export default function LocationMenu({ onClose, onLocationSelect }: LocationMenuProps) {
  const { latitude, longitude, setLocation } = useLocationStore();
  const { locations, addLocation, removeLocation, currentLocationId, setCurrentLocation } = useSavedLocationsStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLocation, setNewLocation] = useState({
    name: '',
    address: '',
    latitude: latitude || 55.7558,
    longitude: longitude || 37.6173,
  });

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Геолокация не поддерживается вашим браузером');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setLocation(lat, lng);
        setCurrentLocation(null);
        onLocationSelect(lat, lng);
        onClose();
      },
      (error) => {
        console.error('Ошибка получения геолокации:', error);
        alert('Не удалось получить вашу геолокацию');
      }
    );
  };

  const handleSelectLocation = (location: SavedLocation) => {
    setLocation(location.latitude, location.longitude);
    setCurrentLocation(location.id);
    onLocationSelect(location.latitude, location.longitude);
    onClose();
  };

  const handleAddLocation = () => {
    if (!newLocation.name || !newLocation.address) {
      alert('Заполните название и адрес');
      return;
    }

    addLocation(newLocation);
    setShowAddForm(false);
    setNewLocation({
      name: '',
      address: '',
      latitude: latitude || 55.7558,
      longitude: longitude || 37.6173,
    });
  };

  const handleLocationChange = (lat: number, lng: number, address: string) => {
    setNewLocation(prev => ({
      ...prev,
      latitude: lat,
      longitude: lng,
      address: address,
    }));
  };

  const getIcon = (name: string) => {
    const Icon = locationIcons[name] || locationIcons.default;
    return <Icon className="w-5 h-5" />;
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      
      {/* Menu */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl z-50 w-full max-w-md max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b sticky top-0 bg-white z-10">
          <h2 className="text-lg font-semibold text-gray-900">Выбрать местоположение</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Current Location */}
        <div className="p-4 border-b">
          <button
            onClick={handleCurrentLocation}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
              currentLocationId === null && latitude && longitude
                ? 'bg-primary-50 text-primary-700'
                : 'hover:bg-gray-50'
            }`}
          >
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <Navigation className="w-5 h-5 text-primary-600" />
            </div>
            <div className="flex-1 text-left">
              <div className="font-medium text-gray-900">Текущее местоположение</div>
              <div className="text-sm text-gray-500">Определить автоматически</div>
            </div>
          </button>
        </div>

        {/* Saved Locations */}
        {locations.length > 0 && (
          <div className="p-4 border-b">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Сохраненные места</h3>
            <div className="space-y-2">
              {locations.map((location) => (
                <div
                  key={location.id}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                    currentLocationId === location.id
                      ? 'bg-primary-50'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <button
                    onClick={() => handleSelectLocation(location)}
                    className="flex-1 flex items-center gap-3 text-left"
                  >
                    <div className={`w-10 h-10 ${
                      currentLocationId === location.id ? 'bg-primary-100' : 'bg-gray-100'
                    } rounded-full flex items-center justify-center`}>
                      {getIcon(location.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900">{location.name}</div>
                      <div className="text-sm text-gray-500 truncate">{location.address}</div>
                    </div>
                  </button>
                  <button
                    onClick={() => removeLocation(location.id)}
                    className="p-2 hover:bg-red-50 text-red-600 rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add New Location */}
        <div className="p-4">
          {!showAddForm ? (
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors text-gray-600 hover:text-primary-600"
            >
              <Plus className="w-5 h-5" />
              <span className="font-medium">Добавить место</span>
            </button>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Название
                </label>
                <input
                  type="text"
                  value={newLocation.name}
                  onChange={(e) => setNewLocation({ ...newLocation, name: e.target.value })}
                  className="input"
                  placeholder="Дом, Работа, Учеба..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Адрес
                </label>
                <input
                  type="text"
                  value={newLocation.address}
                  onChange={(e) => setNewLocation({ ...newLocation, address: e.target.value })}
                  className="input"
                  placeholder="Улица, дом"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Местоположение на карте
                </label>
                <LocationPicker
                  latitude={newLocation.latitude}
                  longitude={newLocation.longitude}
                  onLocationChange={handleLocationChange}
                />
                <p className="mt-1 text-xs text-gray-500">
                  💡 Кликните на карте для выбора точного места
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleAddLocation}
                  className="btn btn-primary flex-1"
                >
                  Сохранить
                </button>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="btn btn-secondary flex-1"
                >
                  Отмена
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
