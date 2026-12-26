import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthForm } from '@/components/auth/AuthForm';

const pushMock = vi.fn();
const refreshMock = vi.fn();
const signInWithPasswordMock = vi.fn();
const signInWithOAuthMock = vi.fn();
const singleMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, refresh: refreshMock }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/lib/supabase/config', () => ({
  isSupabaseConfigured: () => true,
}));

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      signInWithPassword: signInWithPasswordMock,
      signInWithOAuth: signInWithOAuthMock,
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          single: singleMock,
        }),
      }),
    }),
  }),
}));

describe('AuthForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates invalid email before calling Supabase', async () => {
    render(<AuthForm mode="login" />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'not-an-email' },
    });
    fireEvent.change(screen.getByLabelText(/password/i, { selector: 'input' }), {
      target: { value: 'secret123' },
    });
    fireEvent.submit(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /valid email address/i
    );
    expect(signInWithPasswordMock).not.toHaveBeenCalled();
  });

  it('signs in with email/password and redirects onboarded users to /home', async () => {
    signInWithPasswordMock.mockResolvedValue({
      data: { user: { id: 'user-1' } },
      error: null,
    });
    singleMock.mockResolvedValue({ data: { onboarding_completed: true } });

    render(<AuthForm mode="login" />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'emma@flex.app' },
    });
    fireEvent.change(screen.getByLabelText(/password/i, { selector: 'input' }), {
      target: { value: 'StrongPass1' },
    });
    fireEvent.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => {
      expect(signInWithPasswordMock).toHaveBeenCalledWith({
        email: 'emma@flex.app',
        password: 'StrongPass1',
      });
      expect(pushMock).toHaveBeenCalledWith('/home');
    });
  });

  it('initiates Google OAuth sign-in', async () => {
    signInWithOAuthMock.mockResolvedValue({ error: null });
    render(<AuthForm mode="login" />);

    fireEvent.click(screen.getByRole('button', { name: /continue with google/i }));

    await waitFor(() => {
      expect(signInWithOAuthMock).toHaveBeenCalledWith(
        expect.objectContaining({ provider: 'google' })
      );
    });
  });
});
