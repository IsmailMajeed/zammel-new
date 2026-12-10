'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { accessKey } from '@/utils/constants';
import { AdminDashboardSkeleton } from '@/components/ui/Skeletons';

export default function ProtectedRoutes({
  children,
  requireAdmin = false,
  redirectTo = '/auth/admin/login',
}) {
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const token = useSyncExternalStore(
    () => () => {},
    () => window.localStorage.getItem(accessKey),
    () => null
  );
  const { user } = useSelector((state) => (requireAdmin ? state.adminUser : state.user));
  const router = useRouter();

  useEffect(() => {
    if (!isMounted) return;
    if (!token || !user) {
      router.replace(redirectTo);
      return;
    }
    if (requireAdmin && !user?.isAdmin) {
      router.replace(redirectTo);
    }
  }, [isMounted, user, token, requireAdmin, router, redirectTo]);

  if (!isMounted) {
    return requireAdmin ? <AdminDashboardSkeleton /> : null;
  }
  if (!token || !user) return null;
  if (requireAdmin && !user?.isAdmin) return null;

  return children;
}
