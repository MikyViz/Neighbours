import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { api } from '@/lib/api';
import Head from 'next/head';

export default function App({ Component, pageProps }: AppProps) {
  const { setUser, setProfile, setLoading } = useAuthStore();

  useEffect(() => {
    // Set initial loading state
    setLoading(true);

    const unsubscribe = onAuthStateChanged(auth, async user => {
      setUser(user);
      
      if (user) {
        try {
          const token = await user.getIdToken();
          localStorage.setItem('accessToken', token);
          
          // Only fetch profile if we have a valid token
          if (token) {
            try {
              const profile = await api.getProfile();
              setProfile(profile);
            } catch (apiError) {
              // Ignore network errors if backend is not running
              console.warn('Backend недоступен, продолжаем без профиля');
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
