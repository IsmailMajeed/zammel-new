'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Menu,
  X,
  Heart,
  ShoppingBag,
  User,
  LogOut,
  ArrowUpRight,
  ChevronDown,
} from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { openCart } from '@/redux/slices/Cart';
import { openWishlist } from '@/redux/slices/Wishlist';
import { logout as logoutAction } from '@/redux/slices/User';
import { useLogoutMutation } from '@/redux/api/Auth';
import { useGetCategoriesQuery } from '@/redux/api/Categories';
import { BRAND } from '@/utils/brandConstants';
import ZammelLogoSvg from '@/components/brand/ZammelLogoSvg';
import KineticButton from '@/components/motion/KineticButton';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [openMenuPath, setOpenMenuPath] = useState(null);
  const [openAccountPath, setOpenAccountPath] = useState(null);
  const [collectionsHoverOpen, setCollectionsHoverOpen] = useState(false);
  const isMenuOpen = openMenuPath === pathname;
  const isAccountOpen = openAccountPath === pathname;
  const setIsMenuOpen = (next) => setOpenMenuPath(next ? pathname : null);
  const setIsAccountOpen = (next) => setOpenAccountPath(next ? pathname : null);
  const accountRef = useRef(null);
  const collectionsHoverTimer = useRef(null);
  const dispatch = useDispatch();

  const { itemCount } = useSelector((state) => state.cart);
  const { items: wishlistItems } = useSelector((state) => state.wishlist);
  const { user } = useSelector((state) => state.user);
  const [triggerLogout] = useLogoutMutation();

  const { data: categoriesData } = useGetCategoriesQuery({
    status: 'active',
    limit: 100,
  });

  const categories = useMemo(
    () => categoriesData?.data?.categories || categoriesData?.data || [],
    [categoriesData]
  );

  const primaryLinks = useMemo(
    () => [
      { href: '/#catalog', label: 'Shop' },
      { href: '/collections', label: 'Collections', hasDropdown: true },
      { href: '/size-guide', label: 'Size Guide' },
      { href: '/about', label: 'About' },
      { href: '/faq', label: 'FAQ' },
    ],
    []
  );

  const collectionDropdownItems = useMemo(() => {
    const categoryLinks = categories.map((category) => ({
      href: `/collections/${category.slug || category._id}`,
      label: category.name,
    }));
    return [{ href: '/collections', label: 'All Collections' }, ...categoryLinks];
  }, [categories]);

  const navLinks = useMemo(
    () => [
      { href: '/#catalog', label: 'Shop' },
      ...collectionDropdownItems,
      { href: '/size-guide', label: 'Size Guide' },
      { href: '/about', label: 'About' },
      { href: '/faq', label: 'FAQ' },
      { href: '/contact', label: 'Contact' },
    ],
    [collectionDropdownItems]
  );

  const openCollectionsMenu = () => {
    if (collectionsHoverTimer.current) {
      clearTimeout(collectionsHoverTimer.current);
      collectionsHoverTimer.current = null;
    }
    setCollectionsHoverOpen(true);
  };

  const closeCollectionsMenu = () => {
    collectionsHoverTimer.current = setTimeout(() => {
      setCollectionsHoverOpen(false);
    }, 110);
  };

  useEffect(() => {
    const handleOutside = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setOpenAccountPath(null);
      }
    };
    const handleEsc = (event) => {
      if (event.key === 'Escape') {
        setOpenMenuPath(null);
        setOpenAccountPath(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
      if (collectionsHoverTimer.current) {
        clearTimeout(collectionsHoverTimer.current);
      }
    };
  }, []);

  const handleLogout = async () => {
    try {
      await triggerLogout().unwrap();
    } catch (_) {}
    dispatch(logoutAction());
    setIsAccountOpen(false);
    setIsMenuOpen(false);
    router.push('/auth/login');
  };

  return (
    <>
      {/* Editorial Announcement Strip */}
      <div className="bg-obsidian text-cream border-b border-cream/15">
        <div className="container flex items-center justify-between py-2 text-xs">
          <span className="spec-label text-cream">
            Open Parcel Delivery · Inspect Before Paying
          </span>
          <span className="hidden sm:inline spec-label text-cream/80">
            Free standard shipping above PKR 5,000
          </span>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-md border-b border-hairline">
        <div className="container">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Mobile Hamburger + Brand Wordmark */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex lg:hidden items-center justify-center rounded-lg p-2 text-ink transition-colors hover:bg-surface-muted"
              >
                <Menu className="w-5 h-5" strokeWidth={1.5} />
              </button>

              <Link
                href="/"
                className="inline-flex items-center gap-2.5 text-burgundy whitespace-nowrap group"
              >
                <ZammelLogoSvg
                  size={28}
                  className="shrink-0 transition-transform duration-200 group-hover:scale-105"
                  accentColor="#590907"
                  inkColor="#1A1917"
                />
                <span className="brand-wordmark text-lg sm:text-xl tracking-[0.22em]">
                  {BRAND.name}
                </span>
              </Link>
            </div>

            {/* Center: Single-Row Desktop Navigation with Trey-Style Collections Hover Dropdown */}
            <nav aria-label="Primary" className="hidden lg:flex items-center justify-center gap-7">
              {primaryLinks.map((item) => {
                const isActive =
                  item.href === '/#catalog'
                    ? pathname === '/'
                    : item.href === '/collections'
                      ? pathname === '/collections' || pathname.startsWith('/collections/')
                      : pathname === item.href;

                if (item.hasDropdown) {
                  return (
                    <div
                      key={item.href}
                      className="relative"
                      onMouseEnter={openCollectionsMenu}
                      onMouseLeave={closeCollectionsMenu}
                    >
                      <Link
                        href={item.href}
                        aria-expanded={collectionsHoverOpen}
                        onClick={() => setCollectionsHoverOpen(false)}
                        className={`relative inline-flex items-center gap-1 py-1 text-sm transition-colors whitespace-nowrap ${
                          isActive || collectionsHoverOpen
                            ? 'font-medium text-burgundy'
                            : 'text-ink-secondary hover:text-burgundy'
                        }`}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            collectionsHoverOpen ? 'rotate-180 text-burgundy' : ''
                          }`}
                          strokeWidth={1.5}
                        />
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-burgundy rounded-full"
                          />
                        )}
                      </Link>

                      <AnimatePresence>
                        {collectionsHoverOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 6 }}
                            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                            className="absolute left-0 top-full pt-3 z-50"
                          >
                            <div className="w-60 rounded-xl border border-hairline bg-surface p-5 shadow-xl">
                              <p className="spec-label text-[10px] tracking-[0.2em] text-ink-muted mb-3">
                                Catalog / Collections
                              </p>
                              <ul className="space-y-2.5">
                                {collectionDropdownItems.map((sub) => {
                                  const subActive = pathname === sub.href;
                                  return (
                                    <li key={sub.href}>
                                      <Link
                                        href={sub.href}
                                        onClick={() => setCollectionsHoverOpen(false)}
                                        className={`flex items-center justify-between text-sm transition-colors ${
                                          subActive
                                            ? 'font-medium text-burgundy'
                                            : 'text-ink-secondary hover:text-burgundy'
                                        }`}
                                      >
                                        <span>{sub.label}</span>
                                        <ArrowUpRight className="w-3.5 h-3.5 opacity-50" strokeWidth={1.5} />
                                      </Link>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative py-1 text-sm transition-colors whitespace-nowrap ${
                      isActive
                        ? 'font-medium text-burgundy'
                        : 'text-ink-secondary hover:text-burgundy'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-burgundy rounded-full"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Actions */}
            <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
              <Link
                href="/contact"
                className={`hidden xl:inline-flex h-9 items-center rounded-lg px-2.5 text-sm transition-colors ${
                  pathname === '/contact'
                    ? 'font-medium text-burgundy'
                    : 'text-ink-secondary hover:bg-surface-muted hover:text-burgundy'
                }`}
              >
                Contact
              </Link>

              <div className="relative hidden md:block" ref={accountRef}>
                {user ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenAccountPath((prev) => (prev === pathname ? null : pathname))
                      }
                      aria-label="Open account menu"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-transparent px-2.5 text-sm text-ink-secondary transition-colors hover:border-hairline hover:bg-surface-muted hover:text-ink"
                    >
                      <User className="w-4 h-4" strokeWidth={1.5} />
                      <span className="hidden xl:inline max-w-[90px] truncate">
                        {user.username || 'Account'}
                      </span>
                    </button>
                    <AnimatePresence>
                      {isAccountOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute right-0 mt-2 w-48 rounded-xl border border-hairline bg-surface p-1.5 shadow-lg z-50"
                        >
                          <Link
                            href="/profile"
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink transition-colors hover:bg-surface-muted"
                          >
                            <User className="w-4 h-4 text-ink-muted" strokeWidth={1.5} />
                            <span>Profile</span>
                          </Link>
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-ink transition-colors hover:bg-surface-muted"
                          >
                            <LogOut className="w-4 h-4 text-ink-muted" strokeWidth={1.5} />
                            <span>Sign out</span>
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                ) : (
                  <KineticButton
                    href="/auth/login"
                    ariaLabel="Sign in"
                    variant="outline"
                    size="sm"
                    showArrow={false}
                    leftIcon={<User className="w-4 h-4" strokeWidth={1.5} />}
                  >
                    <span className="hidden xl:inline">Sign in</span>
                  </KineticButton>
                )}
              </div>

              <button
                type="button"
                onClick={() => dispatch(openWishlist())}
                aria-label="Open wishlist"
                className="relative inline-flex h-9 items-center gap-1.5 rounded-lg border border-hairline bg-surface/70 px-2.5 text-sm text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
              >
                <Heart className="w-4 h-4" strokeWidth={1.5} />
                {wishlistItems.length > 0 && (
                  <span className="tabular-nums rounded-full bg-cream px-1.5 py-0.5 text-[11px] font-medium leading-none text-burgundy">
                    {wishlistItems.length}
                  </span>
                )}
              </button>

              <KineticButton
                type="button"
                onClick={() => dispatch(openCart())}
                ariaLabel="Open shopping bag"
                variant="primary"
                size="sm"
                showArrow={false}
                leftIcon={<ShoppingBag className="w-4 h-4" strokeWidth={1.5} />}
              >
                <span className="inline-flex items-center gap-1">
                  <span className="hidden sm:inline">Bag</span>
                  <span className="tabular-nums text-xs opacity-90">({itemCount})</span>
                </span>
              </KineticButton>
            </div>
          </div>
        </div>
      </header>

      {/* Slide-over Navigation Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px]"
              onClick={() => setIsMenuOpen(false)}
            />
            <motion.aside
              data-lenis-prevent
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Site navigation"
              className="fixed inset-y-0 left-0 z-50 flex w-full max-w-sm flex-col bg-canvas border-r border-hairline shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-hairline">
                <span className="brand-wordmark text-base text-ink">{BRAND.name}</span>
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-2 text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6">
                <p className="spec-label text-ink-muted mb-3">Directory</p>
                <nav className="divide-y divide-hairline border-y border-hairline">
                  {navLinks.map((item, idx) => (
                    <Link
                      key={`${item.href}-${idx}`}
                      href={item.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="group flex items-center justify-between py-3.5 text-base font-medium text-ink transition-colors hover:text-terracotta"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight
                        className="w-4 h-4 text-ink-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-terracotta"
                        strokeWidth={1.5}
                      />
                    </Link>
                  ))}
                </nav>

                <div className="mt-8 space-y-2">
                  <p className="spec-label text-ink-muted mb-3">Account</p>
                  {user ? (
                    <div className="flex flex-col gap-2">
                      <Link
                        href="/profile"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg border border-hairline bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-muted"
                      >
                        <User className="w-4 h-4 text-ink-muted" strokeWidth={1.5} />
                        <span>Profile ({user.username || 'Account'})</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-2 rounded-lg border border-hairline px-4 py-2.5 text-left text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
                      >
                        <LogOut className="w-4 h-4 text-ink-muted" strokeWidth={1.5} />
                        <span>Sign out</span>
                      </button>
                    </div>
                  ) : (
                    <KineticButton
                      href="/auth/login"
                      onClick={() => setIsMenuOpen(false)}
                      variant="primary"
                      size="md"
                      className="w-full justify-between"
                    >
                      Sign in or create account
                    </KineticButton>
                  )}
                </div>
              </div>

              <div className="border-t border-hairline px-6 py-4 text-xs text-ink-muted">
                Open Parcel COD · {BRAND.contact.address.city}, Pakistan
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
