import { useCallback, useEffect, useState } from 'react';
import {
  X,
  Settings,
  Users,
  FileSpreadsheet,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Trash2,
  Database,
  RefreshCw,
} from 'lucide-react';
import {
  ApplicationStatus,
  AuthUser,
  LoanApplication,
  SystemSettings,
} from '../types';
import {
  deleteUserByAdmin,
  listAllApplicationsForAdmin,
  listUsersForAdmin,
  saveSettingsToFirestore,
  seedSampleApplicationsByAdmin,
  updateApplicationStatusByAdmin,
  updateUserByAdmin,
} from '../lib/firestoreStore';
import {
  isPermanentAdminEmail,
  PERMANENT_ADMIN_EMAILS,
} from '../lib/firebase';
import { formatPkr } from '../utils/finance';

type AdminTab = 'settings' | 'users' | 'applications' | 'security';

interface AdminDashboardModalProps {
  open: boolean;
  user: AuthUser | null;
  onClose: () => void;
  settings: SystemSettings;
  onSettingsUpdated: (next: SystemSettings) => void;
}

const ALL_STATUSES: ApplicationStatus[] = [
  'Submitted',
  'Bank Verification',
  'eCIB Check',
  'Field Appraisal',
  'Approved',
  'Disbursed',
  'Needs Info',
];

export function AdminDashboardModal({
  open,
  user,
  onClose,
  settings,
  onSettingsUpdated,
}: AdminDashboardModalProps) {
  const [tab, setTab] = useState<AdminTab>('applications');
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [apps, setApps] = useState<LoanApplication[]>([]);
  const [busy, setBusy] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Settings form state
  const [applyPortalUrl, setApplyPortalUrl] = useState(settings.applyPortalUrl);
  const [portalLinkLabel, setPortalLinkLabel] = useState(settings.portalLinkLabel);
  const [announcement, setAnnouncement] = useState(settings.announcement);
  const [applicationsOpen, setApplicationsOpen] = useState(settings.applicationsOpen);
  const [helplinePhone, setHelplinePhone] = useState(settings.helplinePhone);
  const [helplineEmail, setHelplineEmail] = useState(settings.helplineEmail);
  const [tier1Rate, setTier1Rate] = useState(settings.tierRates.tier1Rate);
  const [tier2Rate, setTier2Rate] = useState(settings.tierRates.tier2Rate);
  const [tier3Rate, setTier3Rate] = useState(settings.tierRates.tier3Rate);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    setError(null);
    try {
      const [userList, appList] = await Promise.all([
        listUsersForAdmin(),
        listAllApplicationsForAdmin(),
      ]);
      setUsers(userList);
      setApps(appList);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load shared cloud records. Ensure you are signed in as administrator.'
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSuccess(null);
    setApplyPortalUrl(settings.applyPortalUrl);
    setPortalLinkLabel(settings.portalLinkLabel);
    setAnnouncement(settings.announcement);
    setApplicationsOpen(settings.applicationsOpen);
    setHelplinePhone(settings.helplinePhone);
    setHelplineEmail(settings.helplineEmail);
    setTier1Rate(settings.tierRates.tier1Rate);
    setTier2Rate(settings.tierRates.tier2Rate);
    setTier3Rate(settings.tierRates.tier3Rate);
    loadAll();
  }, [open, settings, loadAll]);

  if (!open) return null;

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const saved = await saveSettingsToFirestore({
        applyPortalUrl,
        portalLinkLabel,
        announcement,
        applicationsOpen,
        helplinePhone,
        helplineEmail,
        tierRates: {
          tier1Rate: Number(tier1Rate),
          tier1Max: 500000,
          tier2Rate: Number(tier2Rate),
          tier2Max: 1500000,
          tier3Rate: Number(tier3Rate),
          tier3Max: 7500000,
        },
        updatedAt: new Date().toISOString(),
      });
      onSettingsUpdated(saved);
      setSuccess('Settings saved to the shared cloud database for every visitor.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save settings.');
    } finally {
      setBusy(false);
    }
  };

  const updateUser = async (
    target: AuthUser,
    patch: { role?: 'user' | 'partner'; status?: 'active' | 'suspended' }
  ) => {
    if (isPermanentAdminEmail(target.email)) {
      setError('Permanent administrators cannot be modified, demoted, or suspended.');
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      await updateUserByAdmin(target.id, patch, target.email);
      setUsers((prev) => prev.map((u) => (u.id === target.id ? { ...u, ...patch } : u)));
      setSuccess('User record updated in cloud database.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user.');
    }
  };

  const removeUser = async (target: AuthUser) => {
    if (isPermanentAdminEmail(target.email)) {
      setError('Permanent administrators cannot be removed.');
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      await deleteUserByAdmin(target.id, target.email);
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      setSuccess('User removed from cloud database.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove user.');
    }
  };

  const updateApplicationStatus = async (
    app: LoanApplication,
    status: ApplicationStatus,
    officerNote: string
  ) => {
    setError(null);
    setSuccess(null);
    try {
      const updated = await updateApplicationStatusByAdmin(app, status, officerNote);
      setApps((prev) => prev.map((a) => (a.id === app.id ? updated : a)));
      setSuccess(`Updated ${app.trackingId} to ${status} for all viewers.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update application.');
    }
  };

  const handleSeedSamples = async () => {
    if (!user) return;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const added = await seedSampleApplicationsByAdmin(user.id);
      await loadAll();
      setSuccess(
        added > 0
          ? `Added ${added} official sample tracking record(s) to the shared database.`
          : 'Sample tracking records already exist in the database.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not seed sample records.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#15171A]/55 backdrop-blur-[4px]"
      role="dialog"
      aria-modal="true"
      aria-label="Administrator Control Panel"
    >
      <div className="w-full max-w-5xl bg-white border border-[#E5DDD0] rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E5DDD0] bg-[#FAF7F2]">
          <div>
            <h2 className="font-display text-[26px] font-normal text-[#1D1F22] leading-tight">
              Administrator Control Center
            </h2>
            <p className="text-[12.5px] text-[#6B645C] mt-0.5">
              Central cloud database — every application across all users, phones, and deployments appears here together
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin panel"
            className="w-9 h-9 inline-flex items-center justify-center rounded-full text-[#565A5F] hover:bg-[#EDE7DD] hover:text-[#1D1F22] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center justify-between gap-2 px-6 py-3 border-b border-[#EDE7DD] overflow-x-auto bg-white no-scrollbar">
          <div className="flex items-center gap-1.5">
            {[
              { id: 'applications' as AdminTab, label: `All Applications (${apps.length})`, icon: FileSpreadsheet },
              { id: 'settings' as AdminTab, label: 'System Settings', icon: Settings },
              { id: 'users' as AdminTab, label: `Users (${users.length})`, icon: Users },
              { id: 'security' as AdminTab, label: 'Cloud Security', icon: ShieldCheck },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setError(null);
                    setSuccess(null);
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-[13px] font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#013D1C] text-white'
                      : 'text-[#565A5F] hover:bg-[#EDE7DD] hover:text-[#1D1F22]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={loadAll}
            disabled={loadingData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DFD6C7] text-[12.5px] font-medium text-[#1D1F22] hover:bg-[#FAF7F2] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="flex items-start gap-2 text-[13px] text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 break-words">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 text-[13.5px] text-[#08543E] bg-[#E7F4F0] border border-[#B5DDD0] rounded-xl px-4 py-3">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* ALL APPLICATIONS QUEUE TAB */}
          {tab === 'applications' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF7F2] border border-[#E5DDD0] rounded-2xl px-4 py-3">
                <p className="text-[13px] text-[#3F4348]">
                  Showing <span className="font-mono font-semibold">{apps.length}</span> total applications stored in your central Firestore database.
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSeedSamples}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#CFC7BA] hover:border-[#013D1C] text-[12.5px] font-semibold text-[#013D1C] cursor-pointer whitespace-nowrap"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>Load 3 Sample Records</span>
                </button>
              </div>

              {loadingData && apps.length === 0 ? (
                <div className="py-12 text-center text-[14px] text-[#6B7280]">
                  Loading shared applications from cloud database...
                </div>
              ) : apps.length === 0 ? (
                <div className="border border-dashed border-[#D8CFC2] rounded-2xl p-10 text-center text-[#565A5F]">
                  <p className="font-display text-2xl text-[#1D1F22]">No applications submitted yet</p>
                  <p className="mt-1 text-[13.5px]">
                    Every application submitted by any visitor on any device will appear here automatically. You can also load the 3 starter sample records above.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {apps.map((a) => (
                    <div
                      key={a.id}
                      className="border border-gray-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6B7280]">
                          <span className="font-mono font-semibold text-[#111827]">{a.trackingId}</span>
                          <span>·</span>
                          <span>{a.tier}</span>
                          <span>·</span>
                          <span>{a.city}, {a.province}</span>
                          <span>·</span>
                          <span className="font-mono font-semibold text-[#0B6B4F] tabular-nums">
                            {formatPkr(a.requestedAmount)}
                          </span>
                        </div>
                        <p className="font-semibold text-[15px] text-[#111827] mt-1">{a.schemeTitle}</p>
                        <p className="text-[13px] text-[#4B5563]">
                          {a.applicantName} · {a.applicantEmail} · {a.applicantPhone || 'No phone'} · {a.bankPartner}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <select
                          value={a.status}
                          onChange={(e) =>
                            updateApplicationStatus(
                              a,
                              e.target.value as ApplicationStatus,
                              `Updated to ${e.target.value} by administrator.`
                            )
                          }
                          aria-label={`Update status for ${a.trackingId}`}
                          className="h-9 px-3 rounded-lg border border-gray-200 bg-white text-[13px] font-medium text-[#111827] focus:outline-none focus:border-[#2563EB]"
                        >
                          {ALL_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SYSTEM SETTINGS TAB */}
          {tab === 'settings' && (
            <form onSubmit={saveSettings} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2 bg-[#FAF7F2] border border-[#DFD6C7] rounded-2xl p-4 space-y-3">
                  <label className="block text-[14px] font-semibold text-[#1D1F22]">
                    External “Apply Now” Portal URL
                  </label>
                  <input
                    type="url"
                    value={applyPortalUrl}
                    onChange={(e) => setApplyPortalUrl(e.target.value)}
                    placeholder="https://pmyp.gov.pk/apply (paste your official portal link here)"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#DFD6C7] bg-white text-[14px] text-[#1D1F22] focus:outline-none focus:border-[#2563EB]"
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12.5px] text-[#565A5F]">
                    <span>Every Apply Now button across the live site updates instantly for all visitors.</span>
                    <input
                      type="text"
                      value={portalLinkLabel}
                      onChange={(e) => setPortalLinkLabel(e.target.value)}
                      placeholder="Portal label"
                      className="h-8 px-2.5 rounded-lg border border-[#DFD6C7] bg-white text-[12.5px] text-[#1D1F22]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13.5px] font-semibold text-[#111827] mb-1.5">
                    Helpline Phone
                  </label>
                  <input
                    type="text"
                    value={helplinePhone}
                    onChange={(e) => setHelplinePhone(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-gray-200 font-mono text-[14px] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div>
                  <label className="block text-[13.5px] font-semibold text-[#111827] mb-1.5">
                    Helpline Email
                  </label>
                  <input
                    type="email"
                    value={helplineEmail}
                    onChange={(e) => setHelplineEmail(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-gray-200 text-[14px] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div className="md:col-span-2 border-t border-gray-100 pt-4">
                  <h3 className="font-display font-semibold text-[16px] text-[#111827] mb-3">
                    Official Tier Markup Rates (%)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[12.5px] text-[#4B5563] mb-1">Tier 1 (up to 500K)</label>
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        max={25}
                        value={tier1Rate}
                        onChange={(e) => setTier1Rate(Number(e.target.value))}
                        className="w-full h-10 px-3 rounded-lg border border-gray-200 font-mono text-[14px] tabular-nums focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] text-[#4B5563] mb-1">Tier 2 (up to 1.5M)</label>
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        max={25}
                        value={tier2Rate}
                        onChange={(e) => setTier2Rate(Number(e.target.value))}
                        className="w-full h-10 px-3 rounded-lg border border-gray-200 font-mono text-[14px] tabular-nums focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] text-[#4B5563] mb-1">Tier 3 (up to 7.5M)</label>
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        max={25}
                        value={tier3Rate}
                        onChange={(e) => setTier3Rate(Number(e.target.value))}
                        className="w-full h-10 px-3 rounded-lg border border-gray-200 font-mono text-[14px] tabular-nums focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  </div>
                </div>

                <label className="md:col-span-2 flex items-center gap-3 cursor-pointer select-none pt-2">
                  <input
                    type="checkbox"
                    checked={applicationsOpen}
                    onChange={(e) => setApplicationsOpen(e.target.checked)}
                    className="w-4 h-4 accent-[#0B6B4F]"
                  />
                  <span className="text-[14px] font-medium text-[#111827]">
                    Accept new pre-qualification tracking submissions
                  </span>
                </label>
              </div>

              <div className="flex justify-end pt-3 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-[14px] font-semibold cursor-pointer transition-colors"
                >
                  {busy ? 'Saving...' : 'Save to Cloud Database'}
                </button>
              </div>
            </form>
          )}

          {/* USERS TAB */}
          {tab === 'users' && (
            <div className="overflow-x-auto border border-gray-200 rounded-xl">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-[#F9FAFB] border-b border-gray-200 text-[12.5px] font-semibold text-[#374151]">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Province</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-[13.5px]">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-[#6B7280]">
                        No signed-in user profiles yet.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => {
                      const lockedAdmin = isPermanentAdminEmail(u.email);
                      return (
                        <tr key={u.id}>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-[#111827]">{u.fullName}</div>
                            <div className="text-[12px] text-[#6B7280]">{u.email}</div>
                          </td>
                          <td className="py-3 px-4 text-[#4B5563]">{u.province}</td>
                          <td className="py-3 px-4">
                            {lockedAdmin ? (
                              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#013D1C]">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Permanent Admin
                              </span>
                            ) : (
                              <select
                                value={u.role === 'partner' ? 'partner' : 'user'}
                                onChange={(e) =>
                                  updateUser(u, { role: e.target.value as 'user' | 'partner' })
                                }
                                className="h-8 px-2 rounded border border-gray-200 bg-white text-[12.5px] font-medium"
                              >
                                <option value="user">Regular User</option>
                                <option value="partner">Partner (Cannot Edit Admins)</option>
                              </select>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {lockedAdmin ? (
                              <span className="text-[12.5px] font-semibold text-[#0B6B4F]">
                                Active (Locked)
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  updateUser(u, {
                                    status: u.status === 'active' ? 'suspended' : 'active',
                                  })
                                }
                                className={`text-[12.5px] font-semibold cursor-pointer hover:underline ${
                                  u.status === 'active' ? 'text-[#0B6B4F]' : 'text-red-700'
                                }`}
                              >
                                {u.status === 'active' ? 'Active' : 'Suspended'}
                              </button>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {lockedAdmin ? (
                              <span className="text-[11.5px] font-medium text-[#6B7280]">
                                Protected
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => removeUser(u)}
                                aria-label={`Remove ${u.email}`}
                                className="inline-flex items-center justify-center w-8 h-8 rounded text-gray-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* CLOUD SECURITY TAB */}
          {tab === 'security' && (
            <div className="max-w-xl space-y-4">
              <div className="bg-[#FAF7F2] border border-[#E5DDD0] rounded-2xl p-5 space-y-2.5 text-[14px] text-[#3F4348] leading-relaxed">
                <p className="font-semibold text-[#013D1C]">
                  Centralized Cloud Security Active
                </p>
                <p>
                  All portal settings, registered users, and loan applications are stored in your Google-owned{' '}
                  <span className="font-mono text-[13px] font-semibold">Cloud Firestore</span> database — shared across AI Studio, GitHub-connected Cloudflare Pages deployments, and every mobile or desktop visitor.
                </p>
                <p>
                  Permanent administrator access is strictly locked server-side to verified Google Sign-In for:
                </p>
                <ul className="list-disc list-inside font-mono text-[13px] font-semibold text-[#013D1C] space-y-1">
                  {PERMANENT_ADMIN_EMAILS.map((em) => (
                    <li key={em}>{em}</li>
                  ))}
                </ul>
                <p className="text-[13px] text-[#52565E]">
                  No other account can be promoted to admin, and neither permanent administrator can be demoted, suspended, or removed — including by future Partner accounts. Raw applicant emails and phone numbers remain isolated inside private subcollections.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
