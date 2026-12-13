import { Outlet } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';

export const App = () => {
  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </>
  );
};
