import Link from 'next/link';
import { Button } from '@components/ui/Button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16 text-white">
      <div className="max-w-xl rounded-[2rem] border border-white/10 bg-white/5 p-10 text-center shadow-panel backdrop-blur-xl">
        <h1 className="text-4xl font-semibold">Moot Not Found</h1>
        <p className="mt-4 text-white/70">We could not find the requested courtroom path. Return to the moot selection and start again.</p>
        <div className="mt-8">
          <Link href="/moots" className="inline-flex items-center justify-center rounded-full border border-transparent bg-white/5 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:bg-white/10">
            Browse Moots
          </Link>
        </div>
      </div>
    </div>
  );
}
