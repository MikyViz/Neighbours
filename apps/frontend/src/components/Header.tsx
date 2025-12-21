import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserAvatarUrl } from '@/lib/gravatar';
import { Menu, X, Bell, User, LogOut, PlusCircle, Home, Moon, Sun } from 'lucide-react';

export default function Header() {
  const router = useRouter();
  const { user, profile, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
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
    <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-50">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">Neighbours</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <Link href="/events/create" className="btn btn-primary flex items-center gap-2">
                  <PlusCircle className="w-4 h-4" />
                  Создать событие
                </Link>
                <button
                  onClick={toggleTheme}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300"
                  title={theme === 'dark' ? 'Светлая тема' : 'Темная тема'}
                >
                  {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
                <Link href="/notifications" className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                  <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </Link>
                <Link href="/profile" className="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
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
                    <User className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                  )}
                  <span className="text-sm text-gray-700 dark:text-gray-300">{profile?.displayName || user?.email?.split('@')[0]}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={toggleTheme}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300"
                  title={theme === 'dark' ? 'Светлая тема' : 'Темная тема'}
                >
                  {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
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
          <div className="md:hidden py-4 border-t dark:border-gray-700">
            {user ? (
              <div className="flex flex-col gap-2">
                <Link href="/events/create" className="btn btn-primary">
                  Создать событие
                </Link>
                <button onClick={toggleTheme} className="btn btn-secondary flex items-center justify-center gap-2">
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  {theme === 'dark' ? 'Светлая тема' : 'Темная тема'}
                </button>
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
                <button onClick={toggleTheme} className="btn btn-secondary flex items-center justify-center gap-2">
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  {theme === 'dark' ? 'Светлая тема' : 'Темная тема'}
                </button>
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
