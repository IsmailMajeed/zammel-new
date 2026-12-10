'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLoginMutation } from '@/redux/api/Auth';
import { useDispatch } from 'react-redux';
import { setUser } from '@/redux/slices/User';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import { BRAND } from '@/utils/brandConstants';
import ZammelLogoSvg from '@/components/brand/ZammelLogoSvg';
import KineticButton from '@/components/motion/KineticButton';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useDispatch();
  const router = useRouter();

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await login({ email, password }).unwrap();
      if (res?.data?.token && res?.data?.user) {
        dispatch(setUser({ user: res.data.user, token: res.data.token }));
      }
      router.push('/');
    } catch (err) { }
  };

  return (
    <main className="min-h-screen bg-canvas text-ink flex flex-col">
      <div className="bg-obsidian text-cream border-b border-cream/15 py-2.5 px-4 text-center">
        <span className="spec-label text-cream/90">
          Open Parcel Delivery · Lahore Heavyweight Fleece
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-1.5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-burgundy"
            >
              <ZammelLogoSvg size={28} accentColor="#590907" inkColor="#1A1917" />
              <span className="brand-wordmark text-2xl tracking-[0.26em]">
                {BRAND.name}
              </span>
            </Link>
            <p className="text-sm text-ink-secondary">Customer account</p>
          </div>

          <div className="bg-surface rounded-2xl border border-hairline p-7 sm:p-8 shadow-sm">
            <div className="mb-6">
              <h1 className="text-2xl font-medium tracking-[-0.02em] text-ink">
                Sign in
              </h1>
              <p className="text-sm text-ink-secondary mt-1">
                Track your orders, saved pieces, and delivery details
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted w-[18px] h-[18px]"
                    strokeWidth={1.5}
                  />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-lg border border-hairline-strong bg-canvas pl-11 pr-4 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-burgundy transition-colors"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-medium text-ink"
                  >
                    Password
                  </label>
                  <Link
                    href="/contact"
                    className="text-xs text-ink-secondary hover:text-burgundy underline underline-offset-4 transition-colors"
                  >
                    Need help signing in
                  </Link>
                </div>
                <div className="relative">
                  <Lock
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted w-[18px] h-[18px]"
                    strokeWidth={1.5}
                  />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-lg border border-hairline-strong bg-canvas pl-11 pr-11 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-burgundy transition-colors"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink p-1 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-[18px] h-[18px]" strokeWidth={1.5} />
                    ) : (
                      <Eye className="w-[18px] h-[18px]" strokeWidth={1.5} />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-hairline-strong text-burgundy focus:ring-burgundy accent-[#590907]"
                />
                <span className="text-sm text-ink-secondary">Keep me signed in</span>
              </label>

              <KineticButton
                type="submit"
                disabled={isLoading}
                variant="primary"
                size="md"
                showArrow={false}
                className="w-full"
              >
                {isLoading ? 'Signing in...' : 'Sign in'}
              </KineticButton>
            </form>

            <div className="mt-6 border-t border-hairline pt-5 text-center text-sm text-ink-secondary">
              New to {BRAND.name}?{' '}
              <Link
                href="/auth/register"
                className="font-medium text-burgundy underline underline-offset-4 hover:text-obsidian-surface"
              >
                Create an account
              </Link>
            </div>
          </div>

          <p className="text-center text-xs text-ink-muted">
            By signing in, you agree to our{' '}
            <Link href="/terms" className="underline underline-offset-2 hover:text-ink">
              Terms
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}


