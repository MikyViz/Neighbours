import { ReactNode } from 'react';
import Header from './Header';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900">
      <Header />
      <main className="flex-1">{children}</main>
      <footer className="bg-gray-800 dark:bg-gray-950 text-white py-6 mt-12">
        <div className="container">
          <p className="text-center text-gray-400">
            © 2024 Neighbours. Все права защищены.
          </p>
        </div>
      </footer>
    </div>
  );
}
