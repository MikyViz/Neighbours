import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { useAuthStore } from '@/store/authStore';
import Layout from '@/components/Layout';
import { api } from '@/lib/api';
import { getUserAvatarUrl } from '@/lib/gravatar';
import { Loader2, MapPin, Bell, User, Save } from 'lucide-react';

// Динамический импорт карты без SSR
const LocationPicker = dynamic(() => import('@/components/LocationPicker'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[400px] rounded-lg bg-gray-100 flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  ),
});

export default function Profile() {
  const router = useRouter();
  const { user, profile, isLoading: authLoading, setProfile } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [formData, setFormData] = useState({
    displayName: '',
    phoneNumber: '',
    address: '',
    latitude: null as number | null,
    longitude: null as number | null,
    notificationsEnabled: true,
    useGravatar: false,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (profile) {
      setFormData({
        displayName: profile.displayName || '',
        phoneNumber: profile.phoneNumber || '',
        address: profile.address || '',
        latitude: profile.latitude || null,
        longitude: profile.longitude || null,
        notificationsEnabled: profile.notificationsEnabled ?? true,
        useGravatar: profile.useGravatar ?? false,
      });
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      // Отправляем только не-null значения
      const updateData: any = {
        displayName: formData.displayName,
        phoneNumber: formData.phoneNumber || undefined,
        address: formData.address || undefined,
        notificationsEnabled: formData.notificationsEnabled,
        useGravatar: formData.useGravatar,
      };

      // Добавляем координаты только если они установлены
      if (formData.latitude !== null && formData.longitude !== null) {
        updateData.latitude = Number(formData.latitude);
        updateData.longitude = Number(formData.longitude);
      }

      const updated = await api.updateProfile(updateData);
      setProfile(updated);
      setIsEditing(false);
    } catch (error) {
      console.error('Ошибка обновления профиля:', error);
      alert('Не удалось обновить профиль');
    } finally {
      setIsSaving(false);
    }
  };

  const getLocation = () => {
    if (!navigator.geolocation) {
      alert('Геолокация не поддерживается вашим браузером');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        setFormData(prev => ({
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }));
      },
      error => {
        console.error('Ошибка получения геолокации:', error);
        alert('Не удалось получить вашу геолокацию');
      },
    );
  };

  const handleLocationChange = (lat: number, lng: number, address: string) => {
    setFormData(prev => ({ 
      ...prev, 
      latitude: lat, 
      longitude: lng,
      address: address 
    }));
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <Layout>
      <div className="container py-8 max-w-2xl">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-8 text-white">
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-center gap-3">
                <img
                  src={getUserAvatarUrl(
                    formData.useGravatar ? null : profile.photoURL,
                    user?.email || profile.email
                  )}
                  alt={profile.displayName || 'User'}
                  className="w-20 h-20 rounded-full border-4 border-white object-cover"
                />
                <a
                  href="https://gravatar.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5" />
                  Manage Gravatar
                </a>
              </div>
              <div>
                <h1 className="text-2xl font-bold">{profile.displayName}</h1>
                <p className="text-primary-100">{profile.email}</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Отображаемое имя
              </label>
              <input
                type="text"
                value={formData.displayName}
                onChange={e => setFormData({ ...formData, displayName: e.target.value })}
                disabled={!isEditing}
                className="input"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Номер телефона
              </label>
              <input
                type="tel"
                value={formData.phoneNumber}
                onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })}
                disabled={!isEditing}
                className="input"
                placeholder="+7 (999) 123-45-67"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Адрес
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
                disabled={!isEditing}
                className="input"
                placeholder="Город, улица, дом"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Местоположение
              </label>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={
                      formData.latitude && formData.longitude
                        ? `${Number(formData.latitude).toFixed(6)}, ${Number(formData.longitude).toFixed(6)}`
                        : 'Не установлена'
                    }
                    disabled
                    className="input flex-1"
                  />
                  {isEditing && (
                    <button
                      type="button"
                      onClick={getLocation}
                      className="btn btn-secondary flex items-center gap-2"
                    >
                      <MapPin className="w-4 h-4" />
                      Авто
                    </button>
                  )}
                </div>
                
                {isEditing && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowMap(!showMap)}
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                      {showMap ? '▼ Скрыть карту' : '▶ Выбрать на карте'}
                    </button>
                    
                    {showMap && (
                      <div>
                        <LocationPicker
                          latitude={formData.latitude || 55.7558}
                          longitude={formData.longitude || 37.6173}
                          onLocationChange={handleLocationChange}
                        />
                        <p className="mt-2 text-xs text-gray-500">
                          💡 Кликните на карте, чтобы выбрать своё местоположение
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="notifications"
                checked={formData.notificationsEnabled}
                onChange={e => setFormData({ ...formData, notificationsEnabled: e.target.checked })}
                disabled={!isEditing}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
              />
              <label htmlFor="notifications" className="text-sm text-gray-700 flex items-center gap-2">
                <Bell className="w-4 h-4" />
                Получать уведомления о новых событиях
              </label>
            </div>
            {profile.photoURL && (
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <input
                  type="checkbox"
                  id="useGravatar"
                  checked={formData.useGravatar}
                  onChange={e => setFormData({ ...formData, useGravatar: e.target.checked })}
                  disabled={!isEditing}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
                <label htmlFor="useGravatar" className="text-sm text-gray-700 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Использовать Gravatar вместо загруженной аватарки
                </label>
              </div>
            )}
            {isEditing && (
              <div className="flex gap-3 pt-4 border-t">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn btn-primary flex items-center gap-2 flex-1"
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Сохранить
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    if (profile) {
                      setFormData({
                        displayName: profile.displayName || '',
                        phoneNumber: profile.phoneNumber || '',
                        address: profile.address || '',
                        latitude: profile.latitude || null,
                        longitude: profile.longitude || null,
                        notificationsEnabled: profile.notificationsEnabled ?? true,
                      });
                    }
                  }}
                  className="btn btn-secondary"
                >
                  Отмена
                </button>
              </div>
            )}
          </form>

          {!isEditing && (
            <div className="px-6 pb-6">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setIsEditing(true);
                }}
                className="btn btn-primary w-full"
              >
                Редактировать профиль
              </button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
