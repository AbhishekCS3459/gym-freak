'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useState } from 'react';
import { FlexLogo } from '@/components/ui/FlexLogo';
import { PillButton } from '@/components/ui/PillButton';
import { demoSignIn } from '@/data/demoStore';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import {
  loginSchema,
  resetPasswordSchema,
  signupSchema,
} from '@/lib/validations/flex';

interface AuthFormProps {
  mode: 'login' | 'signup' | 'reset';
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') || '/home';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!configured) {
      if (mode === 'login') {
        const parsed = loginSchema.safeParse({ email, password });
        if (!parsed.success) {
          setErrorMsg(parsed.error.issues[0]?.message ?? 'Invalid input');
          return;
        }
        demoSignIn({ email: parsed.data.email });
        router.push(redirectTo);
        return;
      }
      if (mode === 'signup') {
        const parsed = signupSchema.safeParse({ fullName, email, password });
        if (!parsed.success) {
          setErrorMsg(parsed.error.issues[0]?.message ?? 'Invalid input');
          return;
        }
        demoSignIn({ email: parsed.data.email, fullName: parsed.data.fullName });
        router.push('/personalise');
        return;
      }
      const parsed = resetPasswordSchema.safeParse({ email });
      if (!parsed.success) {
        setErrorMsg(parsed.error.issues[0]?.message ?? 'Enter a valid email');
        return;
      }
      setSuccessMsg('Preview mode: password reset simulated for ' + parsed.data.email);
      return;
    }

    const supabase = createClient();

    if (mode === 'login') {
      const parsed = loginSchema.safeParse({ email, password });
      if (!parsed.success) {
        setErrorMsg(parsed.error.issues[0]?.message ?? 'Invalid input');
        return;
      }

      setLoading(true);
      const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
      setLoading(false);

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('onboarding_completed')
          .eq('id', data.user.id)
          .single();

        router.push(
          profile?.onboarding_completed ? redirectTo : '/personalise'
        );
        router.refresh();
      }
      return;
    }

    if (mode === 'signup') {
      const parsed = signupSchema.safeParse({ fullName, email, password });
      if (!parsed.success) {
        setErrorMsg(parsed.error.issues[0]?.message ?? 'Invalid input');
        return;
      }

      setLoading(true);
      const origin = window.location.origin;
      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo: `${origin}/auth/callback`,
          data: { full_name: parsed.data.fullName },
        },
      });
      setLoading(false);

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data.session) {
        router.push('/personalise');
        router.refresh();
      } else {
        setSuccessMsg(
          'Account created! Check your inbox for the confirmation link to continue.'
        );
      }
      return;
    }

    // Reset password
    const parsed = resetPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Enter a valid email');
      return;
    }

    setLoading(true);
    const origin = window.location.origin;
    const { error } = await supabase.auth.resetPasswordForEmail(
      parsed.data.email,
      {
        redirectTo: `${origin}/auth/callback?next=/profile`,
      }
    );
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setSuccessMsg(
      'Password reset instructions have been sent to your email address.'
    );
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    if (!configured) {
      demoSignIn({ email: 'emma@flex.app', fullName: 'Emma Watson' });
      router.push(mode === 'signup' ? '/personalise' : redirectTo);
      return;
    }
    setGoogleLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setGoogleLoading(false);
      setErrorMsg(error.message);
    }
  };

  const title =
    mode === 'login'
      ? 'Welcome back'
      : mode === 'signup'
      ? 'Create your Flex account'
      : 'Reset your password';

  const subtitle =
    mode === 'login'
      ? 'Sign in to continue your training streak.'
      : mode === 'signup'
      ? 'Start personalised studio workouts and track every session.'
      : 'Enter your email and we will send you a secure reset link.';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-5 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/onboarding">
            <FlexLogo size="md" />
          </Link>
          <Link
            href="/onboarding"
            className="text-xs font-semibold text-[#A9A8B0] hover:text-white"
          >
            ← Back
          </Link>
        </div>

        {!configured && (
          <div className="mb-4 flex items-center justify-between rounded-2xl border border-[#D3A6F7]/25 bg-[#2C2B2F]/80 px-4 py-2.5 text-xs">
            <span className="text-[#D3A6F7]">UI Preview Mode (local demo data)</span>
            <button
              type="button"
              onClick={() => {
                demoSignIn({ email: 'emma@flex.app', fullName: 'Emma Watson' });
                router.push('/home');
              }}
              className="min-h-[44px] px-2 font-bold text-[#7AA2FF] hover:underline"
            >
              Quick Enter →
            </button>
          </div>
        )}

        <div className="flex-card p-6 sm:p-8">
          <h1 className="font-heading text-2xl font-extrabold text-white">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-[#A9A8B0]">{subtitle}</p>

          {errorMsg && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-[#E6197F]/45 bg-[#E6197F]/15 px-4 py-3 text-xs font-medium text-[#FF90C2]"
            >
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mt-5 rounded-2xl border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-4 py-3 text-xs font-medium text-[#8CEBFF]"
            >
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-fullname"
                  className="mb-1.5 block text-xs font-semibold tracking-wide text-[#A9A8B0] uppercase"
                >
                  Full name
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#A9A8B0]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-fullname"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Emma Watson"
                    className="h-12 w-full rounded-2xl border border-white/10 bg-[#1C1B1D] pr-4 pl-11 text-sm text-white placeholder:text-[#A9A8B0]/60 focus:border-[#356BF0] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-[#A9A8B0] uppercase"
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#A9A8B0]"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-12 w-full rounded-2xl border border-white/10 bg-[#1C1B1D] pr-4 pl-11 text-sm text-white placeholder:text-[#A9A8B0]/60 focus:border-[#356BF0] focus:outline-none"
                />
              </div>
            </div>

            {mode !== 'reset' && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold tracking-wide text-[#A9A8B0] uppercase"
                  >
                    Password
                  </label>
                  {mode === 'login' && (
                    <Link
                      href="/reset-password"
                      className="text-xs font-semibold text-[#D3A6F7] hover:text-white"
                    >
                      Forgot password?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#A9A8B0]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      mode === 'login' ? 'current-password' : 'new-password'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'signup'
                        ? 'Min 8 chars, 1 uppercase & 1 number'
                        : 'Enter your password'
                    }
                    className="h-12 w-full rounded-2xl border border-white/10 bg-[#1C1B1D] pr-11 pl-11 text-sm text-white placeholder:text-[#A9A8B0]/60 focus:border-[#356BF0] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-[#A9A8B0] hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <PillButton
              type="submit"
              loading={loading}
              className="mt-2 h-12 w-full"
            >
              {mode === 'login'
                ? 'Log in'
                : mode === 'signup'
                ? 'Create Account'
                : 'Send Reset Link'}
            </PillButton>
          </form>

          {mode !== 'reset' && (
            <>
              <div className="my-5 flex items-center gap-3 text-xs text-[#A9A8B0]">
                <div className="h-px flex-1 bg-white/10" />
                <span>or</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              <PillButton
                type="button"
                variant="secondary"
                loading={googleLoading}
                onClick={handleGoogleSignIn}
                className="h-12 w-full"
              >
                Continue with Google
              </PillButton>
            </>
          )}

          <p className="mt-6 text-center text-xs text-[#A9A8B0]">
            {mode === 'login' && (
              <>
                New to Flex?{' '}
                <Link
                  href="/signup"
                  className="font-bold text-white underline decoration-[#356BF0] underline-offset-4"
                >
                  Sign up
                </Link>
              </>
            )}
            {mode === 'signup' && (
              <>
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="font-bold text-white underline decoration-[#356BF0] underline-offset-4"
                >
                  Log in
                </Link>
              </>
            )}
            {mode === 'reset' && (
              <>
                Remembered it?{' '}
                <Link
                  href="/login"
                  className="font-bold text-white underline decoration-[#356BF0] underline-offset-4"
                >
                  Back to log in
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
