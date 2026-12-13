import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { eventsApi } from '@/api/events';
import { bookingsApi } from '@/api/bookings';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/input';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;

const fmtPrice = (price: number) => (price / 100).toFixed(2);
const isPast = (dateTime: string) => new Date(dateTime) <= new Date();

export default function EventsPage() {
  const { user, token } = useAuth();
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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Events</h1>
          <p className="text-slate-500">Browse upcoming events and book tickets</p>
        </div>
        <div className="flex items-center gap-2">
          {user?.role === 'admin' && (
            <Link to="/admin" className="text-sm text-slate-600 hover:text-indigo-600 transition-colors">
              Admin
            </Link>
          )}
        </div>
      </div>

      <Card>
        <CardContent className="p-5">
          <form onSubmit={(e) => e.preventDefault()} className="grid grid-cols-1 md:grid-cols-6 gap-3">
            <div className="col-span-2 md:col-span-3 flex flex-col gap-1">
              <Label htmlFor="search">Search name or venue</Label>
              <Input id="search" placeholder="e.g. Rock Night" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="category">Category</Label>
              <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:ring-2">
                <option value="">All</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="dateFrom">From</Label>
              <Input id="dateFrom" type="datetime-local" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="dateTo">To</Label>
              <Input id="dateTo" type="datetime-local" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="minPrice">Min price</Label>
              <Input id="minPrice" type="number" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="maxPrice">Max price</Label>
              <Input id="maxPrice" type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" onClick={() => setPage(1)}>Search</Button>
              <Button variant="outline" onClick={() => { setQuery(''); setCategory(''); setDateFrom(''); setDateTo(''); setMinPrice(''); setMaxPrice(''); setPage(1); }}>Clear</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-slate-500">No events found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {events.map((event) => (
            <Card key={event.id} className="flex flex-col h-full cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/events/${event.id}`)}>
              <CardHeader className="pt-5">
                <CardTitle className="line-clamp-1">{event.name}</CardTitle>
                <p className="text-sm text-muted-foreground">{event.venue} · {event.category.charAt(0).toUpperCase() + event.category.slice(1)}</p>
                <p className="text-sm">{new Date(event.dateTime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm font-medium">₹{fmtPrice(event.price)}</p>
                <p className="text-xs text-muted-foreground">{event.seatsAvailable} seats left</p>
              </CardContent>
              <CardFooter>
                <Button
                  disabled={event.seatsAvailable < 1 || isPast(event.dateTime) || !token}
                  onClick={(e) => { e.stopPropagation(); bookMutation.mutate({ eventId: event.id, tickets: 1 }); }}
                >
                  {event.seatsAvailable < 1 ? 'Sold out' : isPast(event.dateTime) ? 'Started' : 'Book 1'}
                </Button>
              </CardFooter>
              {!token && (
                <p className="px-6 pb-4 text-xs text-slate-500">Sign in to book</p>
              )}
            </Card>
          ))}
        </div>
      )}

      {meta.page > 1 || (events.length === meta.limit) ? (
        <div className="flex items-center justify-between">
          <Button variant="outline" disabled={meta.page === 1} onClick={() => setPage(meta.page - 1)}><ChevronLeft size={16} /> Prev</Button>
          <span className="text-sm text-slate-500">Page {meta.page}</span>
          <Button variant="outline" disabled={events.length < meta.limit} onClick={() => setPage(meta.page + 1)}>Next <ChevronRight size={16} /></Button>
        </div>
      ) : null}
    </div>
  );
}
