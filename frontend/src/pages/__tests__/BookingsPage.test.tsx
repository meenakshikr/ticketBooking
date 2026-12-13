/// <reference types="vitest/globals" />
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { vi, beforeEach } from 'vitest';
import { AuthProvider } from '@/contexts/AuthContext';
import { bookingsApi } from '../../api/bookings';
import BookingsPage from '../BookingsPage';

vi.mock('../../api/bookings', () => ({
  bookingsApi: { mine: vi.fn(), cancel: vi.fn() },
}));

const booking = (status: 'confirmed' | 'cancelled' = 'confirmed') => ({
  id: 'b-1',
  userId: 'u-1',
  eventId: 'e-1',
  tickets: 2,
  totalPrice: 5000,
  bookedAt: new Date().toISOString(),
  status,
});

const renderPage = () =>
  render(
    <MemoryRouter>
      <QueryClientProvider client={new QueryClient()}>
        <AuthProvider>
          <BookingsPage />
        </AuthProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );

beforeEach(() => {
  vi.mocked(bookingsApi.cancel).mockReset();
  vi.mocked(bookingsApi.mine).mockResolvedValueOnce([booking('confirmed')]);
});

test('cancels a booking when the user confirms', async () => {
  vi.mocked(bookingsApi.cancel).mockResolvedValueOnce(booking('cancelled'));
  // The refetch after cancellation returns the cancelled booking.
  vi.mocked(bookingsApi.mine).mockResolvedValueOnce([booking('cancelled')]);

  renderPage();

  await waitFor(() => expect(screen.getByText(/Event e-1/i)).toBeInTheDocument());
  fireEvent.click(screen.getByRole('button', { name: /cancel/i }));
  await waitFor(() =>
    expect(vi.mocked(bookingsApi.cancel)).toHaveBeenCalledWith('b-1'),
  );
  await waitFor(() => expect(screen.getByText(/cancelled/i)).toBeInTheDocument());
});
