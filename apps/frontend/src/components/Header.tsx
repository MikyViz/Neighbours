import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuthStore } from '@/store/authStore';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserAvatarUrl } from '@/lib/gravatar';
import { Menu, X, Bell, User, LogOut, PlusCircle, Home } from 'lucide-react';

export default function Header() {
  const router = useRouter();
  const { user, profile, logout } = useAuthStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      logout();
      router.push('/auth/login');
    } catch (error) {
      console.error('Ошибка выхода:', error);
    }
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">Neighbours</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <Link href="/events/create" className="btn btn-primary flex items-center gap-2">
                  <PlusCircle className="w-4 h-4" />
                  Создать событие
                </Link>
                <Link href="/notifications" className="relative p-2 hover:bg-gray-100 rounded-lg">
                  <Bell className="w-5 h-5 text-gray-600" />
                </Link>
                <Link href="/profile" className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg">
                  {profile?.photoURL || user?.email ? (
                    <img
                      src={getUserAvatarUrl(
                        profile?.useGravatar ? null : (profile?.photoURL || user?.photoURL),
                        user?.email
                      )}
                      alt={profile?.displayName || 'User'}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-5 h-5 text-gray-600" />
                  )}
                  <span className="text-sm text-gray-700">{profile?.displayName || user?.email?.split('@')[0]}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="btn btn-secondary">
                  Войти
                </Link>
                <Link href="/auth/register" className="btn btn-primary">
                  Регистрация
                </Link>
              </>
            )}
          </nav>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t">
            {user ? (
              <div className="flex flex-col gap-2">
                <Link href="/events/create" className="btn btn-primary">
                  Создать событие
                </Link>
                <Link href="/notifications" className="btn btn-secondary">
                  Уведомления
                </Link>
                <Link href="/profile" className="btn btn-secondary">
                  Профиль
                </Link>
                <button onClick={handleLogout} className="btn btn-secondary">
                  Выход
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link href="/auth/login" className="btn btn-secondary">
                  Войти
                </Link>
                <Link href="/auth/register" className="btn btn-primary">
                  Регистрация
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
