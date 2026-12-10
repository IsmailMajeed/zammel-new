'use client';

import { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useAdminLoginMutation } from '@/redux/api/Auth';
import { useDispatch, useSelector } from 'react-redux';
import { setAdminUser } from '@/redux/slices/AdminUser';
import { useRouter } from 'next/navigation';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowLeft,
  PackageCheck,
  Layers,
  SlidersHorizontal,
} from 'lucide-react';
import { BRAND } from '@/utils/brandConstants';
import { toast } from 'sonner';
import { accessKey } from '@/utils/constants';
import ZammelLogoSvg from '@/components/brand/ZammelLogoSvg';
import KineticButton from '@/components/motion/KineticButton';

const CONSOLE_MODULES = [
  {
    icon: PackageCheck,
    title: 'Orders & Open-Parcel Dispatch',
    detail: 'Verify COD shipments, city couriers, and live order transitions.',
  },
  {
    icon: Layers,
    title: 'Catalog, Variants & Sizing',
    detail: 'Manage heavyweight fleece inventory, colors, and category merchandising.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Storefront Rules & Customers',
    detail: 'Configure sales tax, delivery rates, and newsletter dispatches.',
  },
];

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [adminLogin, { isLoading }] = useAdminLoginMutation();
  const dispatch = useDispatch();
  const router = useRouter();
  const { user } = useSelector((state) => state.adminUser);
  const token = useSyncExternalStore(
    () => () => {},
    () => window.localStorage.getItem(accessKey),
    () => null
  );

  useEffect(() => {
    if (token && user?.isAdmin) {
      router.replace('/admin');
    }
  }, [token, user, router]);

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await adminLogin({ email, password }).unwrap();
      if (res?.data?.token && res?.data?.user) {
        dispatch(setAdminUser({ user: res.data.user, token: res.data.token }));
      }
      router.push('/admin');
    } catch (err) {
      const message = err?.data?.message || 'Invalid credentials';
      toast.error(message);
    }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-canvas text-ink">
      {/* Left Enterprise CRM Brand & Context Panel */}
      <aside className="lg:col-span-5 bg-obsidian text-cream p-8 sm:p-10 lg:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-cream/15">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-3 text-cream">
            <ZammelLogoSvg
              size={30}
              accentColor="#E8D2B5"
              inkColor="#FBF9F5"
            />
            <span className="brand-wordmark text-lg tracking-[0.22em]">
              {BRAND.name}
            </span>
          </Link>
          <span className="spec-label rounded-md border border-cream/25 bg-obsidian-surface px-2.5 py-1 text-[10px] text-cream/90">
            Commerce CRM
          </span>
        </div>

        <div className="my-10 lg:my-0 space-y-8">
          <div className="space-y-3">
            <p className="spec-label text-cream/70">Operations Workspace</p>
            <h1 className="text-3xl sm:text-4xl font-medium tracking-[-0.02em] leading-[1.12] text-surface">
              Inventory, fulfillment &amp; order control for Zammel.
            </h1>
            <p className="text-sm leading-relaxed text-cream/80 max-w-md">
              Centralized internal console for managing garment variants, verifying open-parcel COD dispatches, and tuning delivery rules.
            </p>
          </div>

          <div className="divide-y divide-cream/15 border-y border-cream/15">
            {CONSOLE_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <div key={mod.title} className="py-4 flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cream/20 bg-obsidian-surface text-cream">
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h2 className="text-sm font-medium text-surface">{mod.title}</h2>
                    <p className="text-xs leading-relaxed text-cream/75 mt-0.5">
                      {mod.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-cream/70">
          <span>Lahore HQ · Role-Verified Access</span>
          <span className="font-mono text-[11px]">TLS / JWT</span>
        </div>
      </aside>

      {/* Right CRM Authentication Form */}
      <section className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14 bg-canvas">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-burgundy transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Back to Storefront</span>
          </Link>
          <span className="spec-label text-ink-muted">Staff Portal</span>
        </div>

        <div className="w-full max-w-[440px] mx-auto my-8">
          <div className="bg-surface rounded-2xl border border-hairline-strong p-7 sm:p-9 shadow-sm">
            <div className="mb-7">
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-ink">
                Administrator sign in
              </h2>
              <p className="text-sm text-ink-secondary mt-1.5">
                Enter your staff credentials to open the operations dashboard
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="crm-admin-email"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  Work email
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted w-[18px] h-[18px]"
                    strokeWidth={1.5}
                  />
                  <input
                    id="crm-admin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-lg border border-hairline-strong bg-canvas pl-11 pr-4 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-burgundy transition-colors"
                    placeholder="admin@zammel.store"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="crm-admin-password"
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
                    id="crm-admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-lg border border-hairline-strong bg-canvas pl-11 pr-11 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-burgundy transition-colors"
                    placeholder="Enter password"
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

              <KineticButton
                type="submit"
                disabled={isLoading}
                variant="primary"
                size="md"
                className="w-full"
              >
                {isLoading ? 'Authenticating...' : 'Sign in to Console'}
              </KineticButton>
            </form>

            <div className="mt-6 border-t border-hairline pt-5 flex items-center justify-between text-xs text-ink-secondary">
              <span>Shopping on Zammel?</span>
              <Link
                href="/auth/login"
                className="font-medium text-burgundy underline underline-offset-4 hover:text-obsidian-surface"
              >
                Customer sign in
              </Link>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-ink-muted">
          Authorized store personnel only · All workspace sessions are authenticated
        </p>
      </section>
    </main>
  );
}
