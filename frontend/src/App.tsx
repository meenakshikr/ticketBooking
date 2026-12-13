import { Outlet } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { AuthProvider } from '@/contexts/AuthContext';

export const App = () => {
  return (
    <AuthProvider>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-[#09090E] min-h-screen">
        <Outlet />
      </main>
    </AuthProvider>
  );
};
