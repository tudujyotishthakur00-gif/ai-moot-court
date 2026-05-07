'use client';

import Link from 'next/link';
import { Button } from '@components/ui/Button';

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16 text-white">
      <div className="max-w-xl rounded-[2rem] border border-white/10 bg-white/5 p-10 text-center shadow-panel backdrop-blur-xl">
        <h1 className="text-4xl font-semibold">Something went wrong</h1>
        <p className="mt-4 text-white/70">{error.message}</p>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Button onClick={() => reset()}>Try again</Button>
          <Link href="/" className="inline-flex items-center justify-center rounded-full border border-transparent bg-white/5 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:bg-white/10">
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
