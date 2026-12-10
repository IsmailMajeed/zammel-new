"use client";

import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useSetAccountMutation, useChangePasswordMutation } from "@/redux/api/Auth";
import { setAdminUser } from "@/redux/slices/AdminUser";
import { AdminPageHeader, AdminInput, AdminButton } from "@/components/admin/AdminUi";

export default function AdminProfilePage() {
  const { user } = useSelector((state) => state.adminUser);
  const dispatch = useDispatch();
  const [nameInput, setNameInput] = useState(null);
  const name = nameInput ?? (user?.name || "");
  const setName = (val) => setNameInput(val);
  const [saving, setSaving] = useState(false);
  const [setAccount] = useSetAccountMutation();
  const [changePassword, { isLoading: changingPwd }] = useChangePasswordMutation();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  if (!user) return null;

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await setAccount({ name }).unwrap();
      if (res?.data?.user) {
        dispatch(setAdminUser({ user: res.data.user }));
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
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
    }
  };

  return (
    <main className="space-y-6">
      <AdminPageHeader
        kicker="Configuration"
        title="Admin Profile"
        description="Manage administrator display name and password credentials"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-cardBackground rounded-xl border border-hairline">
          <div className="px-6 py-4 border-b border-hairline">
            <h2 className="text-base font-medium text-ink">Profile information</h2>
          </div>
          <form onSubmit={onSubmit} className="px-6 py-6 space-y-5">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1.5">Full name</label>
                <AdminInput
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter full name"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1.5">Email</label>
                <AdminInput
                  type="email"
                  value={user.email}
                  disabled
                  className="bg-secondaryBackground/60 text-mutedForeground cursor-not-allowed"
                />
              </div>
            </div>
            <div className="flex items-center justify-end pt-2 border-t border-hairline">
              <AdminButton type="submit" variant="primary" disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </AdminButton>
            </div>
          </form>
        </div>

        <div className="bg-cardBackground rounded-xl border border-hairline">
          <div className="px-6 py-4 border-b border-hairline">
            <h2 className="text-base font-medium text-ink">Change password</h2>
          </div>
          <form onSubmit={onChangePassword} className="px-6 py-6 space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-ink-secondary mb-1.5">Current password</label>
                <AdminInput
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1.5">New password</label>
                <AdminInput
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1.5">Confirm new password</label>
                <AdminInput
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                />
              </div>
            </div>
            <div className="flex items-center justify-end pt-2 border-t border-hairline">
              <AdminButton type="submit" variant="primary" disabled={changingPwd}>
                {changingPwd ? "Changing..." : "Change password"}
              </AdminButton>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}