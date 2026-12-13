import { Link } from 'react-router-dom';
import { LogOut, ShieldCheck, Ticket } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

const outlineSm = 'inline-flex items-center justify-center rounded-full text-sm border border-[#1E1E2A] bg-zinc-900/60 hover:bg-zinc-800 transition-colors disabled:pointer-events-none disabled:opacity-50';

export const Navbar = () => {
  const { user, token, logout } = useAuth();

  const brand = (
    <Link to="/events" className="font-extrabold text-xl tracking-tight">
      Get<span className="text-[#7C3AED]">NGo</span>
      <span className="text-[#A78BFA]"> ✦</span>
    </Link>
  );

  const locationPill = (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#7C3AED]/40 px-3 py-1 text-xs text-zinc-300">
      📍 Mumbai <span className="text-[#A78BFA]">▾</span>
    </span>
  );

  const searchPill = (
    <div className="hidden md:flex items-center gap-2 rounded-full border border-[#1E1E2A] bg-[#12121A] px-4 py-1.5">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input
        placeholder="Search events, artists, venues..."
        className="w-48 bg-transparent text-sm text-zinc-300 outline-none placeholder:text-zinc-500"
      />
    </div>
  );

  if (!token) {
    return (
      <nav className="h-16 flex items-center justify-between px-6 bg-[#09090E]/90 backdrop-blur-md border-b border-[#1E1E2A] sticky top-0 z-50">
        <div className="flex items-center gap-6">
          {brand}
          <Link to="/events" className="text-sm text-zinc-300 hover:text-white transition-colors">Explore</Link>
          <Link to="/events" className="text-sm text-zinc-300 hover:text-white transition-colors">Venues</Link>
          {locationPill}
        </div>
        <div className="flex items-center gap-4">
          {searchPill}
          <Link to="/login" className="text-sm text-zinc-300 hover:text-white transition-colors">Login</Link>
          <Link to="/register" className={outlineSm}>
            Register
          </Link>
        </div>
      </nav>
    );
  }

  return (
    <nav className="h-16 flex items-center justify-between px-6 bg-[#09090E]/90 backdrop-blur-md border-b border-[#1E1E2A] sticky top-0 z-50">
      <div className="flex items-center gap-6">
        {brand}
        <Link to="/events" className="text-sm text-zinc-300 hover:text-white transition-colors">Explore</Link>
        <Link to="/events" className="text-sm text-zinc-300 hover:text-white transition-colors">Venues</Link>
        {locationPill}
      </div>
      <div className="flex items-center gap-4">
        {searchPill}
        {user?.role === 'admin' && (
          <span className="text-xs px-2.5 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300">
            Admin
          </span>
        )}
        <Link to="/bookings" className={outlineSm}>
          <Ticket size={14} className="mr-1.5" /> My Bookings
        </Link>
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7C3AED] text-xs font-bold text-white">
            {user?.name?.[0]?.toUpperCase() ?? 'A'}
          </div>
          <span className="text-sm text-zinc-300">{user?.name}</span>
          <span className="text-zinc-500">▾</span>
        </div>
        <button onClick={logout} className="text-sm text-zinc-300 hover:text-violet-400 transition-colors">
          Sign out
        </button>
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
