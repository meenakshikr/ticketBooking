import { Link } from 'react-router-dom';
import { LogOut, ShieldCheck, Ticket, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

const outlineSm = 'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 h-9 px-3';

export const Navbar = () => {
  const { user, token, logout } = useAuth();

  const brand = (
    <Link to="/events" className="font-bold text-xl tracking-tight">
      Event<span className="text-indigo-600">Ticket</span>Booking
    </Link>
  );

  if (!token) {
    return (
      <nav className="flex items-center justify-between px-4 py-3 bg-white border-b">
        <div className="flex items-center gap-2">{brand}</div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm text-slate-600 hover:text-indigo-600 transition-colors">
            Login
          </Link>
          <Link to="/register" className={outlineSm}>
            Register
          </Link>
        </div>
      </nav>
    );
  }

  return (
    <nav className="flex items-center justify-between px-4 py-3 bg-white border-b">
      <div className="flex items-center gap-2">{brand}</div>
      <div className="flex items-center gap-3">
        {user?.role === 'admin' && (
          <Link to="/admin" className={outlineSm}>
            <ShieldCheck size={16} className="mr-2" /> Admin
          </Link>
        )}
        <Link to="/bookings" className={outlineSm}>
          <Ticket size={16} className="mr-2" /> My Bookings
        </Link>
        <button onClick={logout} className={outlineSm}>
          <LogOut size={16} className="mr-2" /> Sign out
        </button>
        <span className="text-xs text-slate-500">{user?.name}</span>
      </div>
    </nav>
  );
};

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Loading…</div>;
  }

  return user ? children : null;
};

export const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  return user?.role === 'admin' ? children : null;
};
