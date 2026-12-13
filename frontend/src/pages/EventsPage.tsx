import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { eventsApi } from '@/api/events';
import { bookingsApi } from '@/api/bookings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;
const CATEGORY_LABELS: Record<(typeof CATEGORIES)[number], string> = {
  concert: '🎵 Concerts',
  conference: '🎤 Conferences',
  sports: '⚽ Sports',
  theatre: '🎭 Theatre',
};
const LIMIT = 12;

const fmtPrice = (price: number) => (price / 100).toFixed(2);
const isPast = (dateTime: string) => new Date(dateTime) <= new Date();

const categoryChip = (active: boolean) =>
  `rounded-full px-4 py-1.5 text-sm transition-colors ${active ? 'bg-[#7C3AED] text-white' : 'border border-[#1E1E2A] bg-[#12121A] text-zinc-400 hover:text-zinc-200'}`;

type Draft = {
  query: string;
  from: string;
  to: string;
  minPrice: string;
  maxPrice: string;
};

const emptyDraft = (query = ''): Draft => ({
  query,
  from: '',
  to: '',
  minPrice: '',
  maxPrice: '',
});

export default function EventsPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQ = searchParams.get('q') ?? '';
  const urlCity = searchParams.get('city') ?? '';
  const queryClient = useQueryClient();

  const [draft, setDraft] = useState<Draft>(() => emptyDraft(urlQ));
  const [applied, setApplied] = useState<Draft>(() => emptyDraft(urlQ));
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [bookError, setBookError] = useState('');

  useEffect(() => {
    setDraft((current) => ({ ...current, query: urlQ }));
    setApplied((current) => ({ ...current, query: urlQ }));
    setPage(1);
  }, [urlQ, urlCity]);

  useEffect(() => {
    if (location.hash !== '#venues') return;
    document.getElementById('venues')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.getElementById('search')?.focus();
  }, [location.hash]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['events', applied, category, page, urlCity],
    queryFn: () =>
      eventsApi.list({
        page,
        limit: LIMIT,
        q: applied.query || undefined,
        venue: urlCity || undefined,
        category: category || undefined,
        from: applied.from || undefined,
        to: applied.to || undefined,
        minPrice: applied.minPrice !== '' ? Number(applied.minPrice) : undefined,
        maxPrice: applied.maxPrice !== '' ? Number(applied.maxPrice) : undefined,
      }),
  });

  const events = data?.data ?? [];
  const meta = data?.meta ?? { page, limit: LIMIT };
  const showPagination = page > 1 || events.length >= (meta.limit || LIMIT);

  const bookMutation = useMutation({
    mutationFn: ({ eventId, tickets }: { eventId: string; tickets: number }) =>
      bookingsApi.book(eventId, { tickets }),
    onSuccess: () => {
      setBookError('');
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      navigate('/bookings');
    },
    onError: () => setBookError('Could not book this event.'),
  });

  const applyFilters = () => {
    setApplied(draft);
    setPage(1);
    const next: Record<string, string> = {};
    if (draft.query.trim()) next.q = draft.query.trim();
    if (urlCity) next.city = urlCity;
    setSearchParams(next);
  };

  const clearFilters = () => {
    const cleared = emptyDraft();
    setDraft(cleared);
    setApplied(cleared);
    setCategory('');
    setPage(1);
    const next: Record<string, string> = {};
    if (urlCity) next.city = urlCity;
    setSearchParams(next);
  };

  const selectCategory = (next: string) => {
    setCategory(next);
    setPage(1);
  };

  return (
    <div className="space-y-6 py-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Discover Events</h1>
        <p className="text-zinc-400 text-sm">Live experiences, concerts, sports, and theatre near you</p>
      </div>

      <Card id="venues">
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            <button type="button" className={categoryChip(category === '')} onClick={() => selectCategory('')}>
              All Events
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className={categoryChip(category === c)}
                onClick={() => selectCategory(c)}
              >
                {CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              applyFilters();
            }}
            className="grid grid-cols-1 md:grid-cols-6 gap-3"
          >
            <div className="flex flex-col gap-1">
              <Label htmlFor="search">Search name or venue</Label>
              <Input
                id="search"
                placeholder="e.g. Rock Night"
                value={draft.query}
                onChange={(e) => setDraft({ ...draft, query: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="dateFrom">From</Label>
              <Input
                id="dateFrom"
                type="datetime-local"
                value={draft.from}
                onChange={(e) => setDraft({ ...draft, from: e.currentTarget.value })}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="dateTo">To</Label>
              <Input
                id="dateTo"
                type="datetime-local"
                value={draft.to}
                onChange={(e) => setDraft({ ...draft, to: e.currentTarget.value })}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="minPrice">Min price</Label>
              <Input
                id="minPrice"
                type="number"
                min="0"
                value={draft.minPrice}
                onChange={(e) => setDraft({ ...draft, minPrice: e.currentTarget.value })}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="maxPrice">Max price</Label>
              <Input
                id="maxPrice"
                type="number"
                min="0"
                value={draft.maxPrice}
                onChange={(e) => setDraft({ ...draft, maxPrice: e.currentTarget.value })}
              />
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" className="bg-[#7C3AED] hover:bg-[#8B5CF6]">Search</Button>
              <Button type="button" variant="outline" onClick={clearFilters}>Clear</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {bookError && <p className="text-sm text-red-400">{bookError}</p>}

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">Loading events…</div>
      ) : isError ? (
        <div className="flex h-64 items-center justify-center">Failed to load events.</div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-zinc-500">No events found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => {
            const soldOut = event.seatsAvailable < 1;
            const past = isPast(event.dateTime);
            const bookable = !soldOut && !past;
            return (
              <Card
                key={event.id}
                className="overflow-hidden flex flex-col cursor-pointer hover:border-[#7C3AED]/40 transition-colors"
                onClick={() => navigate(`/events/${event.id}`)}
              >
                <div className="relative h-40 w-full bg-gradient-to-br from-[#1E1E2A] to-[#09090E] flex items-center justify-center overflow-hidden">
                  {event.imageUrl ? (
                    <img src={event.imageUrl} alt={event.name} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <span className="text-4xl">🎭</span>
                  )}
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
                <CardFooter className="flex-col items-stretch gap-1">
                  <Button
                    disabled={soldOut || past || (bookMutation.isPending && !!token)}
                    title={!token && bookable ? 'Sign in to book' : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!token) {
                        navigate('/login');
                        return;
                      }
                      bookMutation.mutate({ eventId: event.id, tickets: 1 });
                    }}
                  >
                    {soldOut ? 'Sold out' : past ? 'Started' : 'Book 1'}
                  </Button>
                  {!token && bookable && (
                    <p className="text-xs text-zinc-500">Sign in to book</p>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {!isLoading && !isError && showPagination && (
        <div className="flex items-center justify-between">
          <Button variant="outline" disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>
            <ChevronLeft size={16} /> Prev
          </Button>
          <span className="text-sm text-zinc-500">Page {page}</span>
          <Button variant="outline" disabled={events.length < (meta.limit || LIMIT)} onClick={() => setPage((current) => current + 1)}>
            Next <ChevronRight size={16} />
          </Button>
        </div>
      )}
    </div>
  );
}

const MapPinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);
