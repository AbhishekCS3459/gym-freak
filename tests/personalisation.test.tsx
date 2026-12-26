import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PersonaliseWizard } from '@/components/personalise/PersonaliseWizard';

const pushMock = vi.fn();
const updateMock = vi.fn();
const eqMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}));

vi.mock('@/lib/supabase/config', () => ({
  isSupabaseConfigured: () => true,
}));

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      getUser: async () => ({ data: { user: { id: 'user-123' } } }),
    },
    from: () => ({
      update: (payload: unknown) => {
        updateMock(payload);
        return { eq: eqMock };
      },
    }),
  }),
}));

describe('PersonaliseWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    eqMock.mockResolvedValue({ error: null });
  });

  it('completes all 3 steps and persists personalisation to Supabase', async () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <PersonaliseWizard />
      </QueryClientProvider>
    );

    expect(screen.getByText('Choose a Trainer')).toBeInTheDocument();
    expect(screen.getByText('1 of 3 Questions')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Male' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(screen.getByText('Choose Your Goal')).toBeInTheDocument();
    expect(screen.getByText('2 of 3 Questions')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Burn Fat & Tone/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(screen.getByText('Your Fitness Level')).toBeInTheDocument();
    expect(screen.getByText('3 of 3 Questions')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Intermediate/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Finish & Start Training/i })
    );

    await waitFor(() => {
      expect(updateMock).toHaveBeenCalledWith({
        trainer_preference: 'male',
        fitness_goal: 'fat_loss',
        fitness_level: 'intermediate',
        onboarding_completed: true,
      });
      expect(eqMock).toHaveBeenCalledWith('id', 'user-123');
      expect(pushMock).toHaveBeenCalledWith('/home');
    });
  });
});
