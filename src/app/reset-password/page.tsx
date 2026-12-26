import { Suspense } from 'react';
import { AuthForm } from '@/components/auth/AuthForm';

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#1C1B1D]" />}>
      <AuthForm mode="reset" />
    </Suspense>
  );
}
