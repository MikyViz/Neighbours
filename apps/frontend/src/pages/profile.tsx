import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuthStore } from '@/store/authStore';
import Layout from '@/components/Layout';
import { api } from '@/lib/api';
import { Loader2, MapPin, Bell, User, Save } from 'lucide-react';

export default function Profile() {
  const router = useRouter();
  const { profile, isLoading: authLoading, setProfile } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    displayName: '',
    phoneNumber: '',
    address: '',
    latitude: null as number | null,
    longitude: null as number | null,
    notificationsEnabled: true,
  });

  useEffect(() => {
    if (!authLoading && !profile) {
      router.push('/auth/login');
    }
  }, [authLoading, profile, router]);

  useEffect(() => {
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
              {profile.photoURL ? (
                <img
                  src={profile.photoURL}
                  alt={profile.displayName}
                  className="w-20 h-20 rounded-full border-4 border-white"
                />
              ) : (
                <div className="w-20 h-20 rounded-full border-4 border-white bg-primary-500 flex items-center justify-center">
                  <User className="w-10 h-10" />
                </div>
              )}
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
                Геолокация
              </label>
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
                    Определить
                  </button>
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
