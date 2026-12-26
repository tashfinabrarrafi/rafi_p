'use client';

import {Download, KeyRound, Loader2, RotateCcw} from 'lucide-react';
import {type FormEvent, useState} from 'react';
import type {CmsData} from '../../data/cmsTypes';
import {resetCmsData, updateCredentials} from '../adminApi';
import {AdminCard, AdminField, AdminInput} from '../ui';

interface Props {
  token: string;
  username: string;
  envOverride: boolean;
  draft: CmsData;
  onTokenRotated: (token: string, username: string) => void;
  onResetComplete: () => void;
  onToast: (message: string, type?: 'success' | 'error') => void;
}

export default function SettingsManager({
  token,
  username,
  envOverride,
  draft,
  onTokenRotated,
  onResetComplete,
  onToast,
}: Props) {
  const [newUsername, setNewUsername] = useState(username);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingCreds, setUpdatingCreds] = useState(false);

  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleCredsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword && newPassword !== confirmPassword) {
      onToast('New passwords do not match.', 'error');
      return;
    }
    setUpdatingCreds(true);
    try {
      const res = await updateCredentials(token, {
        currentPassword,
        newUsername: newUsername.trim(),
        newPassword: newPassword || undefined,
      });
      onTokenRotated(res.token, res.username);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onToast('Admin credentials updated successfully.');
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Failed to update credentials.',
        'error',
      );
    } finally {
      setUpdatingCreds(false);
    }
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `portfolio-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onToast('Backup JSON downloaded.');
  };

  const handleResetAll = async () => {
    setResetting(true);
    try {
      await resetCmsData(token);
      setConfirmReset(false);
      onResetComplete();
      onToast('All content reverted to original live site defaults.');
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Reset failed.',
        'error',
      );
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminCard
        title="Admin Credentials"
        subtitle={
          envOverride
            ? 'Credentials are currently overridden by ADMIN_USERNAME / ADMIN_PASSWORD environment secrets.'
            : 'Change your private /admin username/email or password. Your current password is required to save changes.'
        }
      >
        {envOverride ? (
          <p className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
            This deployment uses environment secrets for admin access. Update
            ADMIN_USERNAME or ADMIN_PASSWORD in Settings &rarr; Secrets to
            change your login credentials.
          </p>
        ) : (
          <form onSubmit={handleCredsSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <AdminField label="Admin Username or Email">
                <AdminInput
                  required
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="tashfinabrarrafi@gmail.com"
                />
              </AdminField>
              <AdminField label="Current Password">
                <AdminInput
                  required
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                />
              </AdminField>
              <AdminField
                label="New Password (Optional)"
                hint="Leave blank to keep your current password (min 8 characters)."
              >
                <AdminInput
                  type="password"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                />
              </AdminField>
              <AdminField label="Confirm New Password">
                <AdminInput
                  type="password"
                  minLength={newPassword ? 8 : undefined}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                />
              </AdminField>
            </div>
            <button
              type="submit"
              disabled={updatingCreds}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#0a0912] transition-colors hover:bg-purple-100 disabled:cursor-wait disabled:opacity-70"
            >
              {updatingCreds ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Update Credentials</span>
            </button>
          </form>
        )}
      </AdminCard>

      <AdminCard
        title="Backup & Restore Defaults"
        subtitle="Export a JSON snapshot of your current CMS content, or restore all sections back to the original live defaults."
      >
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export JSON Backup</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset to Original Defaults</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-1.5">
              <span className="text-xs text-rose-100">
                Revert all saved edits?
              </span>
              <button
                type="button"
                disabled={resetting}
                onClick={() => void handleResetAll()}
                className="min-h-8 cursor-pointer rounded-lg bg-rose-500 px-3 text-xs font-semibold text-white hover:bg-rose-400 disabled:opacity-60"
              >
                {resetting ? 'Resetting...' : 'Yes, Reset'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-8 cursor-pointer rounded-lg border border-white/15 px-3 text-xs text-zinc-200 hover:bg-white/10"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </AdminCard>
    </div>
  );
}
