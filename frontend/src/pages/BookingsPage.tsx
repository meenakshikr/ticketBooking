import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Ticket, RefreshCw } from 'lucide-react';
import { bookingsApi } from '@/api/bookings';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const fmtPrice = (price: number) => (price / 100).toFixed(2);

export default function BookingsPage() {
  const queryClient = useQueryClient();

  const [cancelId, setCancelId] = useState<string | null>(null);

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['bookings'],
    queryFn: bookingsApi.mine,
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => bookingsApi.cancel(id),
    onSuccess: () => {
      setCancelId(null);
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });

  if (isLoading) return <div className="flex h-screen items-center justify-center">Loading bookings…</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Bookings</h1>
        <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['bookings'] })}>
          <RefreshCw size={16} className="mr-2" /> Refresh
        </Button>
      </div>

      {bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Ticket size={48} className="text-slate-300 mb-4" />
          <p className="text-slate-500">You have no bookings yet.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking) => (
            <Card key={booking.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <CardContent className="flex-1">
                <h3 className="font-semibold">Event {booking.eventId.slice(0, 8)}…</h3>
                <p className="text-sm text-slate-500">
                  {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''} · booked{' '}
                  {new Date(booking.bookedAt).toLocaleDateString()}
                </p>
              </CardContent>
              <CardFooter className="flex flex-col md:flex-row md:items-end justify-between gap-2">
                <span className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${
                  booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  {booking.status}
                </span>
                <p className="text-sm font-mono font-semibold">₹{fmtPrice(booking.totalPrice)}</p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setCancelId(booking.id);
                    cancelMutation.mutate(booking.id);
                  }}
                  disabled={booking.status !== 'confirmed' || cancelMutation.isPending}
                >
                  {cancelId === booking.id ? 'Cancelling…' : 'Cancel'}
                </Button>
                {cancelId === booking.id && (
                  <Button variant="outline" onClick={() => setCancelId(null)} size="sm">
                    Never mind
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
