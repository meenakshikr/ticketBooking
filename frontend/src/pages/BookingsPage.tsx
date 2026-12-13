import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Ticket, RefreshCw } from 'lucide-react';
import { bookingsApi } from '@/api/bookings';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const fmtPrice = (price: number) => (price / 100).toFixed(2);

const statusBadge = (status: 'confirmed' | 'cancelled') => {
  if (status === 'confirmed') {
    return <span className="text-xs px-2.5 py-1 rounded-full border bg-[#10B981]/10 text-[#34D399] border-[#10B981]/20">● Confirmed</span>;
  }
  return <span className="text-xs px-2.5 py-1 rounded-full border bg-zinc-800/50 text-zinc-400 border-zinc-700/40">● Cancelled</span>;
};

export default function BookingsPage() {
  const queryClient = useQueryClient();

  const [cancelId, setCancelId] = useState<string | null>(null);

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['bookings'],
    queryFn: bookingsApi.mine,
  });

  const [cancelError, setCancelError] = useState('');

  const cancelMutation = useMutation({
    mutationFn: (id: string) => bookingsApi.cancel(id),
    onSuccess: () => {
      setCancelId(null);
      setCancelError('');
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (error: { code?: string }) => {
      setCancelId(null);
      if (error?.code === 'ERR_CANCELED') return;
      setCancelError('Could not cancel this booking.');
    },
  });

  if (isLoading) return <div className="flex h-screen items-center justify-center">Loading bookings…</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">My Bookings</h1>
          <p className="text-zinc-400 text-sm">Your ticket history & active reservations</p>
        </div>
        <Button variant="outline" onClick={() => queryClient.invalidateQueries({ queryKey: ['bookings'] })} className="flex items-center gap-1 px-4 py-2 text-sm">
          <RefreshCw size={16} className="mr-2" /> Refresh
        </Button>
      </div>

      {cancelError && <p className="text-sm text-red-400">{cancelError}</p>}

      {bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Ticket size={48} className="text-zinc-600 mb-4" />
          <p className="text-zinc-500">You have no bookings yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <Card key={booking.id} className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#12121A] border border-[#1E1E2A] rounded-xl p-5 relative overflow-hidden">
              <div className="flex-1">
                <h3 className="font-semibold text-white">Event {booking.eventId.slice(0, 8)}…</h3>
                <p className="text-sm text-zinc-400">
                  {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''} · booked{' '}
                  {new Date(booking.bookedAt).toLocaleDateString()}
                </p>
                {statusBadge(booking.status)}
              </div>
              <div className="flex flex-col md:items-end items-start gap-2">
                <p className="text-white font-bold text-xl">₹{fmtPrice(booking.totalPrice)}</p>
                {booking.status === 'confirmed' && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setCancelError('');
                        setCancelId(booking.id);
                        cancelMutation.mutate(booking.id);
                      }}
                      disabled={cancelMutation.isPending}
                    >
                      {cancelMutation.isPending && cancelId === booking.id ? 'Cancelling…' : 'Cancel Booking'}
                    </Button>
                    {cancelMutation.isPending && cancelId === booking.id && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          bookingsApi.abortCancel?.();
                          setCancelId(null);
                        }}
                      >
                        Never mind
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
