import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { signInWithCredentials, verifyEmail, type AppUser } from '../../src/lib/auth';
import { LoginForm } from '../../src/components/Auth/LoginForm';

vi.mock('../../src/lib/auth', () => ({
  signInWithCredentials: vi.fn(),
  verifyEmail: vi.fn(),
}));

const signedInUser: AppUser = {
  uid: 'test-user',
  email: 'guest@example.com',
  displayName: 'Guest',
};

function renderLoginForm() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<LoginForm />} />
        <Route path="/dashboard" element={<h1>Dashboard</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders a required identifier field and password controls', () => {
    renderLoginForm();

    expect(screen.getByLabelText(/email address or username/i)).toBeRequired();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /show password/i })).toHaveAttribute('aria-pressed', 'false');
  });

  it('signs in with an email and navigates to the dashboard', async () => {
    const user = userEvent.setup();
    vi.mocked(signInWithCredentials).mockResolvedValue(signedInUser);

    renderLoginForm();

    await user.type(screen.getByLabelText(/email address or username/i), 'guest@example.com');
    await user.type(screen.getByLabelText(/password/i), 'correct-horse');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(signInWithCredentials).toHaveBeenCalledWith({ email: 'guest@example.com', password: 'correct-horse' });
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  });

  it('explains that username sign-in needs an account lookup', async () => {
    const user = userEvent.setup();

    renderLoginForm();

    await user.type(screen.getByLabelText(/email address or username/i), 'homeguest');
    await user.type(screen.getByLabelText(/password/i), 'correct-horse');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/username sign-in is not set up yet/i);
    expect(signInWithCredentials).not.toHaveBeenCalled();
  });

  it('shows a loading state and then an authentication error', async () => {
    const user = userEvent.setup();
    let rejectSignIn: (error: Error) => void = () => {};
    vi.mocked(signInWithCredentials).mockReturnValue(
      new Promise((_, reject) => {
        rejectSignIn = reject;
      }),
    );

    renderLoginForm();

    await user.type(screen.getByLabelText(/email address or username/i), 'guest@example.com');
    await user.type(screen.getByLabelText(/password/i), 'incorrect-pass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled();
    rejectSignIn(new Error('Incorrect email or password.'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password.');
    expect(screen.getByRole('button', { name: /sign in/i })).toBeEnabled();
  });

  it('retains email verification validation', async () => {
    const user = userEvent.setup();
    vi.mocked(verifyEmail).mockRejectedValue(new Error('Please enter a valid email address.'));

    renderLoginForm();

    await user.type(screen.getByLabelText(/email address or username/i), 'not-an-email');
    await user.click(screen.getByRole('button', { name: /verify email/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/please enter a valid email address/i);
  });

  it('toggles password visibility accessibly', async () => {
    const user = userEvent.setup();

    renderLoginForm();

    const password = screen.getByLabelText(/password/i);
    await user.click(screen.getByRole('button', { name: /show password/i }));

    expect(password).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: /hide password/i })).toHaveAttribute('aria-pressed', 'true');
  });
});
