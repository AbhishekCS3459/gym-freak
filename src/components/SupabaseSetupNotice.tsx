import { Database } from 'lucide-react';

export function SupabaseSetupNotice() {
  return (
    <div
      role="status"
      className="mx-auto my-6 max-w-2xl rounded-[22px] border border-[#D3A6F7]/30 bg-[#2C2B2F] p-5 text-left"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#356BF0]/20 text-[#356BF0]">
          <Database className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-heading text-base font-bold text-white">
            Connect Supabase to enable live data
          </h3>
          <p className="mt-1 text-sm text-[#A9A8B0]">
            Copy <code className="rounded bg-black/40 px-1.5 py-0.5 text-white">.env.example</code>{' '}
            to <code className="rounded bg-black/40 px-1.5 py-0.5 text-white">.env.local</code>, add
            your Supabase URL &amp; keys, and run the SQL migrations in{' '}
            <code className="rounded bg-black/40 px-1.5 py-0.5 text-white">supabase/migrations/</code>{' '}
            plus <code className="rounded bg-black/40 px-1.5 py-0.5 text-white">supabase/seed.sql</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
