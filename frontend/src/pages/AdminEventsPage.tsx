import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Ticket, Calendar, MapPin, Clock, RefreshCw } from 'lucide-react';
import { eventsApi } from '@/api/events';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const fmtPrice = (price: number) => (price / 100).toFixed(2);
const isPast = (dateTime: string) => new Date(dateTime) <= new Date();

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

  const [isCreating, setIsCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    code: '',
    name: '',
    venue: '',
    category: 'concert',
    dateTime: '',
    price: '',
    seatsAvailable: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-events'],
    queryFn: () => eventsApi.list(),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      eventsApi.create({
        ...createForm,
        price: Number(createForm.price),
        seatsAvailable: Number(createForm.seatsAvailable),
      }),
    onSuccess: () => {
      setIsCreating(false);
      setCreateForm({
        code: '',
        name: '',
        venue: '',
        category: 'concert',
        dateTime: '',
        price: '',
        seatsAvailable: '',
      });
      queryClient.invalidateQueries({ queryKey: ['admin-events'] });
    },
  });

  const addSeatsMutation = useMutation({
    mutationFn: ({ id, seats }: { id: string; seats: number }) =>
      eventsApi.addSeats(id, { seats }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-events'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) =>
      eventsApi.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-events'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => eventsApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-events'] }),
  });

  if (isLoading) return <div className="flex h-screen items-center justify-center">Loading events…</div>;
  const evs = (data?.data ?? []) as EventRow[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Admin — Events</h1>
        <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-events'] })}>
          <RefreshCw size={16} className="mr-2" /> Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create event</CardTitle>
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
              <select id="category" value={createForm.category} onChange={(e) => setCreateForm({ ...createForm, category: e.currentTarget.value })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm">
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
            <Button type="submit" className="col-span-2 md:col-span-4" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating…' : 'Create event'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {evs.map((event) => (
          <Card key={event.id} className="flex flex-col md:flex-row items-start justify-between gap-4">
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">{event.name}</h3>
                {isPast(event.dateTime) && <span className="text-xs bg-amber-100 text-amber-800 rounded px-2 py-1">Started</span>}
              </div>
              <p className="text-sm text-slate-500">{event.venue} · {event.category}</p>
              <p className="text-sm">{new Date(event.dateTime).toLocaleString()}</p>
              <p className="text-sm">₹{fmtPrice(event.price)} · {event.seatsAvailable} seats</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor={`seats-${event.id}`}>Add seats</Label>
                <div className="flex gap-2">
                  <Input id={`seats-${event.id}`} type="number" min="1" placeholder="0" />
                  <Button onClick={() => {
                    const input = document.getElementById(`seats-${event.id}`) as HTMLInputElement | null;
                    const seats = input ? Number(input.value) : 0;
                    if (seats >= 1) addSeatsMutation.mutate({ id: event.id, seats });
                  }} disabled={addSeatsMutation.isPending}>
                    Add
                  </Button>
                </div>
                {addSeatsMutation.isPending && <p className="text-xs text-slate-500">Adding…</p>}
              </div>
              <Button variant="outline" onClick={() => navigate(`/events/${event.id}`)}>View</Button>
              <Button variant="outline" onClick={() => deleteMutation.mutate(event.id)} disabled={deleteMutation.isPending}>
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
