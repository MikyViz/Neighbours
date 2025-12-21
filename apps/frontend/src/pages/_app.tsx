import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { api } from '@/lib/api';
import Head from 'next/head';

export default function App({ Component, pageProps }: AppProps) {
  const { setUser, setProfile, setLoading } = useAuthStore();
  const { theme, setTheme } = useThemeStore();

  // Initialize theme on mount
  useEffect(() => {
    setTheme(theme);
  }, []);

  useEffect(() => {
    // Set initial loading state
    setLoading(true);

    const unsubscribe = onAuthStateChanged(auth, async user => {
      setUser(user);
      
      if (user) {
        try {
          // Check if we have a JWT token from previous login
          const accessToken = localStorage.getItem('accessToken');
          
          if (accessToken) {
            // Try to fetch profile with existing JWT token
            try {
              const profile = await api.getProfile();
              setProfile(profile);
            } catch (apiError: any) {
              // If token is invalid, need to re-login
              if (apiError.response?.status === 401) {
                console.log('JWT token expired, need to re-login');
                const idToken = await user.getIdToken();
                const data = await api.login(idToken);
                localStorage.setItem('accessToken', data.accessToken);
                setProfile(data.user);
              } else {
                console.warn('Backend недоступен, продолжаем без профиля');
                setProfile(null);
              }
            }
          } else {
            // No JWT token, need to login with Firebase token
            try {
              const idToken = await user.getIdToken();
              const data = await api.login(idToken);
              localStorage.setItem('accessToken', data.accessToken);
              setProfile(data.user);
            } catch (error) {
              console.error('Ошибка при получении JWT токена:', error);
              setProfile(null);
            }
          }
        } catch (error) {
          console.error('Ошибка аутентификации:', error);
          setProfile(null);
        }
      } else {
        localStorage.removeItem('accessToken');
        setProfile(null);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <>
      <Head>
        <title>Neighbours</title>
        <meta name="description" content="Neighbours - платформа для жителей района" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0ea5e9" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
