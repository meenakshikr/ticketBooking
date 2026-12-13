import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Ticket, Plus, Minus, MapPin, Calendar } from 'lucide-react';
import { eventsApi } from '@/api/events';
import { bookingsApi } from '@/api/bookings';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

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

  const bookMutation = useMutation({
    mutationFn: (tickets: number) => bookingsApi.book(id!, { tickets }),
    onSuccess: () => {
      setTickets(1);
      queryClient.invalidateQueries({ queryKey: ['event', id] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      navigate('/bookings');
    },
  });

  if (isLoading) return <div className="flex h-screen items-center justify-center">Loading event…</div>;
  if (error || !event) return <div className="flex h-screen items-center justify-center">Event not found.</div>;

  const maxTickets = event.seatsAvailable;
  const disabled = !event.seatsAvailable || isPast(event.dateTime) || tickets < 1 || tickets > maxTickets || !token;
  const total = event.price * tickets;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft className="mr-2" size={16} />
          Back to events
        </Button>
        <h1 className="text-3xl font-bold">{event.name}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="flex flex-col h-full">
          <CardHeader>
            <CardTitle>{event.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="flex items-center gap-2">
              <MapPin size={16} className="text-slate-500" /> {event.venue}
            </p>
            <p className="flex items-center gap-2">
              <Calendar size={16} className="text-slate-500" />{' '}
              {new Date(event.dateTime).toLocaleString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="flex items-center gap-2">
              <Ticket size={16} className="text-slate-500" /> {event.seatsAvailable} seats available
            </p>
            <p className="text-lg font-semibold">₹{fmtPrice(event.price)} per ticket</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Book tickets</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tickets">Tickets</Label>
              <div className="flex items-center gap-3">
                <Button variant="outline" onClick={() => setTickets((t) => Math.max(1, t - 1))} disabled={tickets <= 1}>
                  <Minus size={16} />
                </Button>
                <span className="w-8 text-center font-mono">{tickets}</span>
                <Button variant="outline" onClick={() => setTickets((t) => Math.min(maxTickets, t + 1))} disabled={tickets >= maxTickets || maxTickets === 0}>
                  <Plus size={16} />
                </Button>
              </div>
              {maxTickets === 0 && <p className="text-xs text-destructive">Sold out</p>}
              {isPast(event.dateTime) && <p className="text-xs text-destructive">This event has already started</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="total">Total</Label>
              <p id="total" className="text-lg font-mono font-semibold">
                ₹{fmtPrice(total)}
              </p>
            </div>
            <Button
              type="button"
              onClick={() => bookMutation.mutate(tickets)}
              className="w-full"
              disabled={disabled || bookMutation.isPending}
            >
              {bookMutation.isPending ? 'Booking…' : 'Book now'}
            </Button>
            {!token && (
              <p className="text-xs text-slate-500">Sign in to book</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
