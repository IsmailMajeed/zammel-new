'use client';

import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useSetAccountMutation, useChangePasswordMutation } from '@/redux/api/Auth';
import { setUser } from '@/redux/slices/User';
import Notifications from '@/components/Notifications';
import KineticButton from '@/components/motion/KineticButton';

export default function ProfilePage() {
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const router = useRouter();
  const [nameInput, setNameInput] = useState(null);
  const name = nameInput ?? (user?.name || '');
  const setName = (val) => setNameInput(val);
  const [saving, setSaving] = useState(false);
  const [setAccount] = useSetAccountMutation();
  const [changePassword, { isLoading: changingPwd }] = useChangePasswordMutation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (!user) {
      router.replace('/auth/login');
    }
  }, [user, router]);

  if (!user) return null;

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await setAccount({ name }).unwrap();
      if (res?.data?.user) {
        dispatch(setUser({ user: res.data.user }));
      }
    } catch (err) {
    } finally {
      setSaving(false);
    }
  };

  const onChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      return;
    }
    if (newPassword !== confirmPassword) {
      return;
    }
    try {
      await changePassword({ currentPassword, newPassword }).unwrap();
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
    }
  };

  return (
    <main className="min-h-screen bg-canvas text-ink">
      <div className="container py-10 md:py-12">
        <div className="mb-6 text-xs text-ink-muted">
          <nav className="flex items-center gap-2" aria-label="Breadcrumb">
            <span>Account</span>
            <span>/</span>
            <span className="font-medium text-burgundy">Profile</span>
          </nav>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 border-b border-hairline pb-5">
          <h1 className="text-2xl md:text-3xl font-medium tracking-[-0.02em] text-ink">
            Account Profile
          </h1>
          <span className="text-sm text-ink-secondary">
            Manage personal details, password, and order updates
          </span>
        </div>

        <div className="grid gap-6 md:gap-8 md:grid-cols-12">
          <aside className="md:col-span-4">
            <div className="bg-surface rounded-2xl border border-hairline p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-cream flex items-center justify-center text-base font-medium text-burgundy shrink-0">
                  {(user?.name || user?.email || 'U')
                    .toString()
                    .trim()
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-base font-medium text-ink truncate">
                    {user?.name || 'Your name'}
                  </p>
                  <p className="text-xs text-ink-secondary truncate">{user?.email}</p>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-muted"
                  onClick={() => {
                    const el = document.getElementById('profile-info');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                >
                  Profile Info
                </button>
                <button
                  type="button"
                  className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-muted"
                  onClick={() => {
                    const el = document.getElementById('security');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                >
                  Security
                </button>
                <button
                  type="button"
                  className="col-span-2 w-full rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-muted"
                  onClick={() => {
                    const el = document.getElementById('notifications');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                >
                  Notifications
                </button>
              </div>
            </div>
          </aside>

          <section className="md:col-span-8 space-y-6">
            <div id="profile-info" className="bg-surface rounded-2xl border border-hairline">
              <div className="px-6 py-4 border-b border-hairline">
                <h2 className="text-base font-medium text-ink">Profile information</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Update your display name for open-parcel orders
                </p>
              </div>
              <form onSubmit={onSubmit} className="px-6 py-6 space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-ink mb-1.5">
                      Full name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full border border-hairline-strong bg-canvas rounded-lg px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-burgundy transition-colors"
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-ink mb-1.5">
                      Email
                    </label>
                    <input
                      type="email"
                      value={user.email}
                      disabled
                      className="w-full border border-hairline bg-surface-muted text-ink-secondary rounded-lg px-4 py-2.5 text-sm cursor-not-allowed"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end pt-1">
                  <KineticButton
                    type="submit"
                    disabled={saving}
                    variant="primary"
                    size="sm"
                    showArrow={false}
                  >
                    {saving ? 'Saving...' : 'Save changes'}
                  </KineticButton>
                </div>
              </form>
            </div>

            <div id="security" className="bg-surface rounded-2xl border border-hairline">
              <div className="px-6 py-4 border-b border-hairline">
                <h2 className="text-base font-medium text-ink">Change password</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Use a unique password you do not reuse elsewhere
                </p>
              </div>
              <form onSubmit={onChangePassword} className="px-6 py-6 space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-ink mb-1.5">
                      Current password
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full border border-hairline-strong bg-canvas rounded-lg px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-burgundy transition-colors"
                      placeholder="Enter current password"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ink mb-1.5">
                      New password
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full border border-hairline-strong bg-canvas rounded-lg px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-burgundy transition-colors"
                      placeholder="Enter new password"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ink mb-1.5">
                      Confirm new password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full border border-hairline-strong bg-canvas rounded-lg px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-burgundy transition-colors"
                      placeholder="Confirm new password"
                      required
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end pt-1">
                  <KineticButton
                    type="submit"
                    disabled={changingPwd}
                    variant="primary"
                    size="sm"
                    showArrow={false}
                  >
                    {changingPwd ? 'Updating...' : 'Update password'}
                  </KineticButton>
                </div>
              </form>
            </div>

            <div id="notifications" className="bg-surface rounded-2xl border border-hairline">
              <Notifications />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}


