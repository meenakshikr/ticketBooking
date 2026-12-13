import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { eventsApi } from '@/api/events';
import { bookingsApi } from '@/api/bookings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;

const fmtPrice = (price: number) => (price / 100).toFixed(2);
const isPast = (dateTime: string) => new Date(dateTime) <= new Date();

const categoryChip = (label: string, active: boolean) =>
  `rounded-full px-4 py-1.5 text-sm transition-colors ${active ? 'bg-[#7C3AED] text-white' : 'border border-[#1E1E2A] bg-[#12121A] text-zinc-400 hover:text-zinc-200'}`;

export default function EventsPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [page, setPage] = useState(1);

  const filters = {
    name: query || undefined,
    category: category || undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
  };

  const { data, isLoading, error } = useQuery({
    queryKey: ['events', filters, page],
    queryFn: () => eventsApi.search(filters, { page, limit: 12 }),
  });

  const events = data?.data ?? [];
  const meta = data?.meta ?? { page: 1, limit: 12 };

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['events'] });

  const bookMutation = useMutation({
    mutationFn: ({ eventId, tickets }: { eventId: string; tickets: number }) =>
      bookingsApi.book(eventId, { tickets }),
    onSuccess: () => {
      refresh();
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      navigate('/bookings');
    },
  });

  if (isLoading) return <div className="flex h-screen items-center justify-center">Loading events…</div>;
  if (error) return <div className="flex h-screen items-center justify-center">Failed to load events.</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Discover Events</h1>
        <p className="text-zinc-400 text-sm">Live experiences, concerts, sports, and theatre near you</p>
      </div>

      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            <button className={categoryChip('All Events', category === '')} onClick={() => setCategory('')}>All Events</button>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                className={categoryChip(c.charAt(0).toUpperCase() + c.slice(1), category === c)}
                onClick={() => setCategory(category === c ? '' : c)}
              >
                {c === 'concert' ? ' ' : c === 'conference' ? ' ' : c === 'sports' ? ' ' : ' '}{c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>
          <form onSubmit={(e) => e.preventDefault()} className="grid grid-cols-1 md:grid-cols-6 gap-3">
            <div className="flex flex-col gap-1">
              <Label htmlFor="search">Search name or venue</Label>
              <Input id="search" placeholder="e.g. Rock Night" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="dateFrom">From</Label>
              <Input id="dateFrom" type="datetime-local" value={dateFrom} onChange={(e) => setDateFrom(e.currentTarget.value)} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="dateTo">To</Label>
              <Input id="dateTo" type="datetime-local" value={dateTo} onChange={(e) => setDateTo(e.currentTarget.value)} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="minPrice">Min price</Label>
              <Input id="minPrice" type="number" value={minPrice} onChange={(e) => setMinPrice(e.currentTarget.value)} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="maxPrice">Max price</Label>
              <Input id="maxPrice" type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.currentTarget.value)} />
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" onClick={() => setPage(1)} className="bg-[#7C3AED] hover:bg-[#8B5CF6]">Search</Button>
              <Button variant="outline" onClick={() => { setQuery(''); setCategory(''); setDateFrom(''); setDateTo(''); setMinPrice(''); setMaxPrice(''); setPage(1); }}>Clear</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-zinc-500">No events found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => {
            const soldOut = event.seatsAvailable < 1;
            const past = isPast(event.dateTime);
            return (
              <Card key={event.id} className="overflow-hidden flex flex-col">
                <div className="relative h-40 w-full bg-gradient-to-br from-[#1E1E2A] to-[#09090E] flex items-center justify-center">
                  <span className="text-4xl">🎭</span>
                  <span className={`absolute top-2 right-2 text-xs px-2 py-1 rounded-full border ${event.category === 'concert' ? 'bg-[#7C3AED]/20 text-[#C084FC] border-[#7C3AED]/40' : 'bg-[#12121A]/80 text-zinc-300 border-[#1E1E2A]'}`}>
                    {event.category}
                  </span>
                </div>
                <CardHeader className="pt-5">
                  <CardTitle className="line-clamp-1 text-white">{event.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 space-y-1">
                  <p className="text-zinc-400 text-xs flex items-center gap-1">
                    <MapPinIcon /> {event.venue} · {new Date(event.dateTime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <p className="text-[#A78BFA] font-bold text-lg">₹{fmtPrice(event.price)}</p>
                  <p className={`text-xs ${soldOut ? 'text-zinc-500' : 'text-[#34D399]'}`}>
                    ● {soldOut ? 'Sold out' : `${event.seatsAvailable} seats available`}
                  </p>
                </CardContent>
                <CardFooter>
                  <Button
                    disabled={soldOut || past || !token}
                    onClick={(e) => { e.stopPropagation(); bookMutation.mutate({ eventId: event.id, tickets: 1 }); }}
                  >
                    {soldOut ? 'Sold out' : past ? 'Past' : 'Book 1'}
                  </Button>
                  {!token && !soldOut && !past && (
                    <p className="text-xs text-zinc-500 mt-1">Sign in to book</p>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {meta.page > 1 || (events.length === meta.limit) ? (
        <div className="flex items-center justify-between">
          <Button variant="outline" disabled={meta.page === 1} onClick={() => setPage(meta.page - 1)}><ChevronLeft size={16} /> Prev</Button>
          <span className="text-sm text-zinc-500">Page {meta.page}</span>
          <Button variant="outline" disabled={events.length < meta.limit} onClick={() => setPage(meta.page + 1)}>Next <ChevronRight size={16} /></Button>
        </div>
      ) : null}
    </div>
  );
}

const MapPinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);
