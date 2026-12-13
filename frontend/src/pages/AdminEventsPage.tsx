import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, RefreshCw } from 'lucide-react';
import { eventsApi } from '@/api/events';
import { bookingsApi } from '@/api/bookings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const fmtPrice = (price: number) => (price / 100).toFixed(2);
const isPast = (dateTime: string) => new Date(dateTime) <= new Date();

const emptyForm = {
  code: '',
  name: '',
  venue: '',
  category: 'concert',
  dateTime: '',
  price: '',
  seatsAvailable: '',
  imageUrl: '',
};

type EventRow = {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: number;
  seatsAvailable: number;
};

export default function AdminEventsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [createForm, setCreateForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [seatInputs, setSeatInputs] = useState<Record<string, string>>({});

  const { data, isLoading } = useQuery({
    queryKey: ['events', 'admin'],
    queryFn: () => eventsApi.list({ page: 1, limit: 100 }),
  });

  const { data: bookings = [] } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => bookingsApi.list(),
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['events'] });
    queryClient.invalidateQueries({ queryKey: ['bookings'] });
  };

  const createMutation = useMutation({
    mutationFn: () =>
      eventsApi.create({
        ...createForm,
        price: Number(createForm.price),
        seatsAvailable: Number(createForm.seatsAvailable),
        imageUrl: createForm.imageUrl || undefined,
      }),
    onSuccess: () => {
      setFormError('');
      setCreateForm(emptyForm);
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: () => setFormError('Could not create event.'),
  });

  const addSeatsMutation = useMutation({
    mutationFn: ({ id, seats }: { id: string; seats: number }) =>
      eventsApi.addSeats(id, { seats }),
    onSuccess: (_event, { id }) => {
      setSeatInputs((current) => ({ ...current, [id]: '' }));
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => eventsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });

  if (isLoading) return <div className="flex h-screen items-center justify-center">Loading events…</div>;
  const evs = (data?.data ?? []) as EventRow[];
  const confirmed = bookings.filter((booking) => booking.status === 'confirmed');
  const ticketsSold = confirmed.reduce((sum, booking) => sum + booking.tickets, 0);
  const revenue = confirmed.reduce((sum, booking) => sum + booking.totalPrice, 0);

  return (
    <div className="space-y-6 py-8">
      <div className="flex justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Admin — Events Control</h1>
          <p className="text-zinc-400 text-sm">Manage events, seats and bookings</p>
        </div>
        <Button variant="outline" onClick={refresh} className="flex items-center gap-1">
          <RefreshCw size={16} className="mr-2" /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-[#12121A] border border-[#1E1E2A] rounded-xl p-5">
          <p className="text-3xl font-bold text-white">{evs.length}</p>
          <p className="text-sm text-zinc-400">Total Events</p>
        </Card>
        <Card className="bg-[#12121A] border border-[#1E1E2A] rounded-xl p-5">
          <p className="text-3xl font-bold text-white">{ticketsSold.toLocaleString()}</p>
          <p className="text-sm text-zinc-400">Tickets Sold</p>
        </Card>
        <Card className="bg-[#12121A] border border-[#1E1E2A] rounded-xl p-5">
          <p className="text-3xl font-bold text-white">₹{fmtPrice(revenue)}</p>
          <p className="text-sm text-zinc-400">Revenue</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create New Event</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(); }} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex flex-col gap-1">
              <Label htmlFor="code">Code</Label>
              <Input id="code" required value={createForm.code} onChange={(e) => setCreateForm({ ...createForm, code: e.currentTarget.value })} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="name">Name</Label>
              <Input id="name" required value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.currentTarget.value })} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="venue">Venue</Label>
              <Input id="venue" required value={createForm.venue} onChange={(e) => setCreateForm({ ...createForm, venue: e.currentTarget.value })} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="category">Category</Label>
              <select id="category" value={createForm.category} onChange={(e) => setCreateForm({ ...createForm, category: e.currentTarget.value })} className="flex h-10 w-full rounded-lg border border-[#1E1E2A] bg-[#09090E] px-3 py-2 text-sm text-zinc-300 outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/50">
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="dateTime">Date & time</Label>
              <Input id="dateTime" type="datetime-local" required value={createForm.dateTime} onChange={(e) => setCreateForm({ ...createForm, dateTime: e.currentTarget.value })} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="price">Price (smallest currency unit)</Label>
              <Input id="price" type="number" required value={createForm.price} onChange={(e) => setCreateForm({ ...createForm, price: e.currentTarget.value })} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="seatsAvailable">Seats</Label>
              <Input id="seatsAvailable" type="number" required value={createForm.seatsAvailable} onChange={(e) => setCreateForm({ ...createForm, seatsAvailable: e.currentTarget.value })} />
            </div>
            <div className="flex flex-col gap-1 md:col-span-2">
              <Label htmlFor="imageUrl">Image URL (optional)</Label>
              <Input id="imageUrl" type="url" placeholder="https://..." value={createForm.imageUrl} onChange={(e) => setCreateForm({ ...createForm, imageUrl: e.currentTarget.value })} />
            </div>
            {formError && <p className="md:col-span-4 text-sm text-red-400">{formError}</p>}
            <Button type="submit" disabled={createMutation.isPending} className="md:col-span-4 bg-[#7C3AED] hover:bg-[#8B5CF6]">
              {createMutation.isPending ? 'Creating…' : '+ Create Event'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {evs.map((event) => {
          const adding = addSeatsMutation.isPending && addSeatsMutation.variables?.id === event.id;
          const removing = deleteMutation.isPending && deleteMutation.variables === event.id;
          return (
            <Card key={event.id} className="flex flex-col md:flex-row items-start justify-between gap-4 bg-[#12121A] border border-[#1E1E2A] rounded-xl p-5">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-white">{event.name}</h3>
                  {isPast(event.dateTime) && <span className="text-xs px-2 py-1 rounded-full border bg-[#8B5CF6]/10 text-[#C084FC] border-[#8B5CF6]/20">Started</span>}
                </div>
                <p className="text-zinc-400 text-sm flex items-center gap-1"><MapPin size={14} /> {event.venue}</p>
                <p className="text-zinc-400 text-sm flex items-center gap-1"><Calendar size={14} /> {new Date(event.dateTime).toLocaleString()}</p>
                <p className="text-sm text-[#A78BFA]">₹{fmtPrice(event.price)} · {event.seatsAvailable} seats</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 items-start">
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`seats-${event.id}`}>Add seats</Label>
                  <div className="flex gap-2">
                    <Input
                      id={`seats-${event.id}`}
                      type="number"
                      min="1"
                      placeholder="0"
                      value={seatInputs[event.id] ?? ''}
                      onChange={(e) => setSeatInputs((current) => ({ ...current, [event.id]: e.target.value }))}
                    />
                    <Button
                      onClick={() => {
                        const seats = Number(seatInputs[event.id] ?? '');
                        if (Number.isInteger(seats) && seats >= 1) {
                          addSeatsMutation.mutate({ id: event.id, seats });
                        }
                      }}
                      disabled={adding}
                    >
                      {adding ? 'Adding…' : 'Add'}
                    </Button>
                  </div>
                </div>
                <Button variant="outline" onClick={() => navigate(`/events/${event.id}`)}>View</Button>
                <Button variant="outline" onClick={() => deleteMutation.mutate(event.id)} disabled={removing}>
                  {removing ? 'Deleting…' : 'Delete'}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
