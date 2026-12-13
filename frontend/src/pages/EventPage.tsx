import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Ticket, Plus, Minus, MapPin, Calendar } from 'lucide-react';
import { eventsApi } from '@/api/events';
import { bookingsApi } from '@/api/bookings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

const fmtPrice = (price: number) => (price / 100).toFixed(2);
const isPast = (dateTime: string) => new Date(dateTime) <= new Date();

export default function EventPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const { data: event, isLoading, error } = useQuery({
    queryKey: ['event', id],
    queryFn: () => eventsApi.get(id!),
    enabled: !!id,
  });

  const [tickets, setTickets] = useState(1);

  const [bookError, setBookError] = useState('');

  const bookMutation = useMutation({
    mutationFn: (count: number) => bookingsApi.book(id!, { tickets: count }),
    onSuccess: () => {
      setBookError('');
      setTickets(1);
      queryClient.invalidateQueries({ queryKey: ['event', id] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      navigate('/bookings');
    },
    onError: () => setBookError('Could not complete this booking.'),
  });

  if (isLoading) return <div className="flex h-screen items-center justify-center">Loading event…</div>;
  if (error || !event) return <div className="flex h-screen items-center justify-center">Event not found.</div>;

  const maxTickets = event.seatsAvailable;
  const disabled = !event.seatsAvailable || isPast(event.dateTime) || tickets < 1 || tickets > maxTickets || !token;
  const total = event.price * tickets;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={() => navigate('/events')}>
          <ArrowLeft className="mr-2" size={16} />
          Back to events
        </Button>
      </div>

      {/* Hero header */}
      <div className="relative h-56 w-full overflow-hidden rounded-xl border border-[#1E1E2A] bg-gradient-to-br from-[#1E1E2A] to-[#09090E]">
        {event.imageUrl && (
          <img src={event.imageUrl} alt={event.name} className="absolute inset-0 h-full w-full object-cover" />
        )}
        <span className="absolute inset-0 bg-black/50" />
        <div className="relative h-full flex flex-col items-center justify-center gap-2 p-6 text-center">
          <span className="text-xs px-3 py-1 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/10 text-[#C084FC]">
            {event.category} • 3.5 hrs
          </span>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">{event.name}</h1>
          <p className="text-zinc-400 text-sm">{event.venue} • All Ages welcome</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Event details (2/3) */}
        <Card className="lg:col-span-2 bg-[#12121A] border border-[#1E1E2A] p-6 rounded-xl">
          <h2 className="text-xl font-bold text-white tracking-tight mb-4">Event Details</h2>
          <div className="space-y-3">
            <p className="flex items-center gap-2 text-zinc-300">
              <MapPin size={16} className="text-zinc-400" /> {event.venue}
            </p>
            <p className="flex items-center gap-2 text-zinc-300">
              <Calendar size={16} className="text-zinc-400" />{' '}
              {new Date(event.dateTime).toLocaleString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="flex items-center gap-2 text-zinc-300">
              <Ticket size={16} className="text-zinc-400" /> {event.seatsAvailable} seats remaining
            </p>
            <p className="text-lg font-semibold text-[#A78BFA]">₹{fmtPrice(event.price)} per ticket</p>
          </div>
          <div className="flex flex-wrap gap-2 mt-6">
            {['Instant Booking', 'E-Ticket Entry', 'Food Stalls'].map((p) => (
              <span key={p} className="text-xs px-3 py-1 rounded-full border border-[#1E1E2A] bg-[#12121A] text-zinc-300">
                {p}
              </span>
            ))}
          </div>
        </Card>

        {/* Right: Booking interface (1/3) */}
        <Card className="bg-[#161622] border border-[#7C3AED]/30 shadow-xl p-6 rounded-xl">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-white tracking-tight">Select Tickets</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between border border-[#1E1E2A] bg-[#09090E] p-3 rounded-lg">
              <Button variant="outline" size="sm" onClick={() => setTickets((t) => Math.max(1, t - 1))} disabled={tickets <= 1}>
                <Minus size={16} />
              </Button>
              <span className="font-bold text-white">Count: {tickets}</span>
              <Button variant="outline" size="sm" onClick={() => setTickets((t) => Math.min(maxTickets, t + 1))} disabled={tickets >= maxTickets || maxTickets === 0}>
                <Plus size={16} />
              </Button>
            </div>
            <div className="space-y-1">
              <Label>Selected tickets</Label>
              <p className="text-sm text-zinc-400">{tickets} Tickets × ₹{fmtPrice(event.price)}</p>
            </div>
            <div className="space-y-1">
              <Label>Total</Label>
              <p className="text-2xl font-bold text-white">₹{fmtPrice(total)}</p>
            </div>
            <Button
              type="button"
              onClick={() => bookMutation.mutate(tickets)}
              className="w-full py-3.5 rounded-xl font-semibold bg-[#7C3AED] hover:bg-[#8B5CF6]"
              disabled={disabled || bookMutation.isPending}
            >
              {bookMutation.isPending ? 'Booking…' : 'Book Tickets →'}
            </Button>
            {bookError && <p className="text-sm text-red-400">{bookError}</p>}
            {!token && (
              <p className="text-xs text-zinc-500">
                <Link to="/login" className="text-[#A78BFA] hover:underline">Sign in to book</Link>
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
