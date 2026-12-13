/// <reference types="vitest/globals" />
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, beforeEach } from 'vitest';
import { AuthProvider } from '@/contexts/AuthContext';
import { authApi } from '../../api/auth';
import LoginPage from '../LoginPage';

vi.mock('../../api/auth', () => ({
  authApi: { login: vi.fn(), register: vi.fn() },
}));

const renderPage = () =>
  render(
    <MemoryRouter>
      <QueryClientProvider client={new QueryClient()}>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );

beforeEach(() => {
  vi.mocked(authApi.login).mockReset();
});

test('submits email and password to the login API', async () => {
  vi.mocked(authApi.login).mockResolvedValueOnce({
    user: { id: '1', name: 'Jane Doe', email: 'jane@example.com', role: 'user' },
    token: 'test-token',
  });

  renderPage();

  fireEvent.change(screen.getByLabelText(/email address/i), {
    target: { value: 'jane@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/password/i), {
    target: { value: 'password123' },
  });
  fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

  await waitFor(() =>
    expect(vi.mocked(authApi.login)).toHaveBeenCalledWith({
      email: 'jane@example.com',
      password: 'password123',
    }),
  );
  await waitFor(() => expect(localStorage.getItem('token')).toBe('test-token'));
});

test('shows an error when login fails', async () => {
  vi.mocked(authApi.login).mockRejectedValueOnce({
    response: {
      data: { error: { code: 'UNAUTHORIZED', message: 'Invalid email or password' } },
    },
  });

  renderPage();

  fireEvent.change(screen.getByLabelText(/email address/i), {
    target: { value: 'jane@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/password/i), {
    target: { value: 'wrong' },
  });
  fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

  await waitFor(() =>
    expect(screen.getByText(/invalid email or password/i)).toBeInTheDocument(),
  );
});
