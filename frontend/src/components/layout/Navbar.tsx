import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { LogOut, ShieldCheck, Ticket } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const outlineSm = 'inline-flex items-center justify-center rounded-full text-sm border border-[#1E1E2A] bg-zinc-900/60 hover:bg-zinc-800 transition-colors disabled:pointer-events-none disabled:opacity-50';

export const Navbar = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') ?? '');
  const [cityOpen, setCityOpen] = useState(false);
  const cityRef = useRef<HTMLDivElement>(null);
  const selectedCity = params.get('city') ?? 'All cities';
  const cities = ['All cities', 'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata'];

  useEffect(() => {
    setSearch(params.get('q') ?? '');
  }, [params]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (cityRef.current && !cityRef.current.contains(e.target as Node)) setCityOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    const next = new URLSearchParams();
    if (q) next.set('q', q);
    if (selectedCity && selectedCity !== 'All cities') next.set('city', selectedCity);
    const qs = next.toString();
    navigate(qs ? `/events?${qs}` : '/events');
  };

  const pickCity = (city: string) => {
    setCityOpen(false);
    const next = new URLSearchParams(params);
    if (city === 'All cities') next.delete('city');
    else next.set('city', city);
    const qs = next.toString();
    navigate(qs ? `/events?${qs}` : '/events');
  };

  return (
    <nav className="h-16 flex items-center justify-between px-6 bg-[#09090E]/90 backdrop-blur-md border-b border-[#1E1E2A] sticky top-0 z-50">
      <div className="flex items-center gap-6">
        <Link to="/events" className="font-extrabold text-xl tracking-tight">
          Get<span className="text-[#7C3AED]">NGo</span>
          <span className="text-[#A78BFA]"> ✦</span>
        </Link>
        <Link to="/events" className="text-sm text-zinc-300 hover:text-white transition-colors">Explore</Link>
        <Link to="/events#venues" className="text-sm text-zinc-300 hover:text-white transition-colors">Venues</Link>
        <div className="relative" ref={cityRef}>
          <button
            type="button"
            onClick={() => setCityOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full border border-[#7C3AED]/40 px-3 py-1 text-xs text-zinc-300 hover:bg-[#7C3AED]/10"
          >
            📍 {selectedCity} <span className="text-[#A78BFA]">▾</span>
          </button>
          {cityOpen && (
            <div className="absolute left-0 top-full mt-2 w-40 rounded-xl border border-[#1E1E2A] bg-[#12121A] p-1 shadow-lg z-50">
              {cities.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => pickCity(city)}
                  className={`block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[#1E1E2A] ${selectedCity === city ? 'text-[#A78BFA]' : 'text-zinc-300'}`}
                >
                  {city}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <form onSubmit={submitSearch} className="hidden md:flex items-center gap-2 rounded-full border border-[#1E1E2A] bg-[#12121A] px-4 py-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            aria-label="Search events"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events, artists, venues..."
            className="w-48 bg-transparent text-sm text-zinc-300 outline-none placeholder:text-zinc-500"
          />
        </form>
        {!token ? (
          <>
            <Link to="/login" className="text-sm text-zinc-300 hover:text-white transition-colors">Login</Link>
            <Link to="/register" className={outlineSm}>
              Register
            </Link>
          </>
        ) : (
          <>
            {user?.isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white"
              >
                <ShieldCheck size={12} /> Admin
              </Link>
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
            <button type="button" onClick={logout} className="inline-flex items-center gap-1 text-sm text-zinc-300 hover:text-violet-400 transition-colors">
              <LogOut size={14} /> Sign out
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

const FullScreenLoader = () => (
  <div className="flex h-screen items-center justify-center">Loading…</div>
);

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { token, isLoading } = useAuth();

  if (isLoading) return <FullScreenLoader />;
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

export const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) return <FullScreenLoader />;
  if (!user?.isAdmin) return <Navigate to="/events" replace />;
  return children;
};
