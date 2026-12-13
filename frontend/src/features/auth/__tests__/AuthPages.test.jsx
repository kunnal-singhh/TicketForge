import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../LoginPage';
import RegisterPage from '../RegisterPage';
import { AuthContext } from '../authContext';

function renderWithAuth(ui, authOverrides = {}) {
  const value = {
    user: null,
    token: null,
    loading: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    ...authOverrides,
  };

  return {
    ...render(
      <AuthContext.Provider value={value}>
        <MemoryRouter>{ui}</MemoryRouter>
      </AuthContext.Provider>
    ),
    authValue: value,
  };
}

describe('Auth Pages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('submits login credentials and displays API error on failure', async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn().mockRejectedValue(new Error('Invalid email or password.'));

    renderWithAuth(<LoginPage />, { login: loginMock });

    await user.type(screen.getByLabelText(/email/i), 'jane@ticketforge.dev');
    await user.type(screen.getByLabelText(/password/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith({
        email: 'jane@ticketforge.dev',
        password: 'wrongpass',
      });
    });

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
  });

  it('submits registration form with name, email, and password', async () => {
    const user = userEvent.setup();
    const registerMock = vi.fn().mockResolvedValue({});

    renderWithAuth(<RegisterPage />, { register: registerMock });

    await user.type(screen.getByLabelText(/full name/i), 'Jane Doe');
    await user.type(screen.getByLabelText(/email/i), 'jane@ticketforge.dev');
    await user.type(screen.getByLabelText(/password/i), 'StrongPass123!');
    await user.type(screen.getByLabelText(/workspace slug/i), 'nova-events');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(registerMock).toHaveBeenCalledWith({
        name: 'Jane Doe',
        email: 'jane@ticketforge.dev',
        password: 'StrongPass123!',
        tenantSlug: 'nova-events',
      });
    });
  });
});
