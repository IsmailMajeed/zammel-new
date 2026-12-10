'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRegisterMutation } from '@/redux/api/Auth';
import { useDispatch } from 'react-redux';
import { setUser } from '@/redux/slices/User';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, User } from 'lucide-react';
import { BRAND } from '@/utils/brandConstants';
import ZammelLogoSvg from '@/components/brand/ZammelLogoSvg';
import KineticButton from '@/components/motion/KineticButton';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [register, { isLoading }] = useRegisterMutation();
  const dispatch = useDispatch();
  const router = useRouter();

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await register({ name, email, password }).unwrap();
      if (res?.data?.token && res?.data?.user) {
        dispatch(setUser({ user: res.data.user, token: res.data.token }));
        router.push('/');
      } else {
        router.push('/auth/login');
      }
    } catch (err) { }
  };

  return (
    <main className="min-h-screen bg-canvas text-ink flex flex-col">
      <div className="bg-obsidian text-cream border-b border-cream/15 py-2.5 px-4 text-center">
        <span className="spec-label text-cream/90">
          Open Parcel Delivery · Inspect Before Paying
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
            <p className="text-sm text-ink-secondary">New customer account</p>
          </div>

          <div className="bg-surface rounded-2xl border border-hairline p-7 sm:p-8 shadow-sm">
            <div className="mb-6">
              <h1 className="text-2xl font-medium tracking-[-0.02em] text-ink">
                Create account
              </h1>
              <p className="text-sm text-ink-secondary mt-1">
                Save shipping details for faster open-parcel checkout
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="register-name"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  Full name
                </label>
                <div className="relative">
                  <User
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted w-[18px] h-[18px]"
                    strokeWidth={1.5}
                  />
                  <input
                    id="register-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full rounded-lg border border-hairline-strong bg-canvas pl-11 pr-4 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-burgundy transition-colors"
                    placeholder="Muhammad Ali"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="register-email"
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
                    id="register-email"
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
                <label
                  htmlFor="register-password"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted w-[18px] h-[18px]"
                    strokeWidth={1.5}
                  />
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-lg border border-hairline-strong bg-canvas pl-11 pr-11 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-burgundy transition-colors"
                    placeholder="Create a password"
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

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-hairline-strong text-burgundy focus:ring-burgundy accent-[#590907]"
                  required
                />
                <span className="text-xs leading-relaxed text-ink-secondary">
                  I agree to the{' '}
                  <Link href="/terms" className="text-ink underline underline-offset-2 hover:text-burgundy">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link href="/privacy" className="text-ink underline underline-offset-2 hover:text-burgundy">
                    Privacy Policy
                  </Link>
                </span>
              </label>

              <KineticButton
                type="submit"
                disabled={isLoading}
                variant="primary"
                size="md"
                showArrow={false}
                className="w-full"
              >
                {isLoading ? 'Creating account...' : 'Create account'}
              </KineticButton>
            </form>

            <div className="mt-6 border-t border-hairline pt-5 text-center text-sm text-ink-secondary">
              Already have an account?{' '}
              <Link
                href="/auth/login"
                className="font-medium text-burgundy underline underline-offset-4 hover:text-obsidian-surface"
              >
                Sign in
              </Link>
            </div>
          </div>

          <p className="text-center text-xs text-ink-muted">
            Cash on delivery with open parcel inspection across Pakistan
          </p>
        </div>
      </div>
    </main>
  );
}


