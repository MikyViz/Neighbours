import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuthStore } from '@/store/authStore';
import Layout from '@/components/Layout';
import { api } from '@/lib/api';
import { getUserAvatarUrl } from '@/lib/gravatar';
import { Loader2, Bell, User, Save } from 'lucide-react';

export default function Profile() {
  const router = useRouter();
  const { user, profile, isLoading: authLoading, setProfile } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    displayName: '',
    phoneNumber: '',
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
        notificationsEnabled: profile.notificationsEnabled ?? true,
        useGravatar: profile.useGravatar ?? false,
      });
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const updateData: any = {
        displayName: formData.displayName,
        phoneNumber: formData.phoneNumber || undefined,
        notificationsEnabled: formData.notificationsEnabled,
        useGravatar: formData.useGravatar,
      };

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

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="notifications"
                checked={formData.notificationsEnabled}
                onChange={e => setFormData({ ...formData, notificationsEnabled: e.target.checked })}
                disabled={!isEditing}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
              />
              <label htmlFor="notifications" className="text-sm text-gray-700 dark:text-gray-300 flex items-center gap-2">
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
                        notificationsEnabled: profile.notificationsEnabled ?? true,
                        useGravatar: profile.useGravatar ?? false,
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
