import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Shield,
  ShieldCheck,
  CreditCard,
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  LogOut,
  RefreshCw,
  Phone,
  Mail,
  Crown,
  Key,
  Flame,
  Target,
  BookOpen,
  RotateCcw,
  Volume2,
  VolumeX,
  Volume1,
  Music,
  Sparkles as SparklesIcon,
  Zap,
  Copy,
  Check,
  Users,
  UserCheck,
  Coins,
  FileCode,
  Lock,
  Unlock,
  Sliders,
  Server,
  Cloud,
  CloudOff,
  FileText,
  Wifi,
  HardDrive,
} from 'lucide-react';
import { UserProfile, isFreeUser, isPaidUser, APP_CONTACT, getRankFromLevel, HunterRank, LicenseKeyRecord, LicenseSecurityLog } from '../types';
import { sound, SoundPreset } from '../utils/soundEffects';
import { api } from '../services/api';
import { syncService, SyncState } from '../services/syncService';
import { PWAInstallButton } from './PWAInstallButton';
import { LegalModal, LegalTabType } from './LegalModal';

interface SettingsProps {
  user: UserProfile | null;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
  onLogout: () => void;
  onOpenUpgradeModal: (reason?: string) => void;
  onResetAllData: () => void;
  onOpenOnboardingModal?: () => void;
  onSimulateMonthlyDemotion?: () => void;
  onSimulateSkillUpgrade?: (type: 'phase' | 'cycle') => void;
}

export const Settings: React.FC<SettingsProps> = ({
  user,
  onUpdateUser,
  onLogout,
  onOpenUpgradeModal,
  onResetAllData,
  onOpenOnboardingModal,
  onSimulateMonthlyDemotion,
  onSimulateSkillUpgrade,
}) => {
  const [newPunishment, setNewPunishment] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(sound.isSoundEnabled());
  const [masterVolume, setMasterVolume] = useState(Math.round(sound.getVolume() * 100));
  const [activeSoundPlaying, setActiveSoundPlaying] = useState<string | null>(null);

  // Admin Console States
  const [adminKeys, setAdminKeys] = useState<string[]>([]);
  const [adminKeyRecords, setAdminKeyRecords] = useState<LicenseKeyRecord[]>([]);
  const [securityAuditLogs, setSecurityAuditLogs] = useState<LicenseSecurityLog[]>([]);
  const [activeKeysCount, setActiveKeysCount] = useState<number>(0);
  const [redeemedKeysCount, setRedeemedKeysCount] = useState<number>(0);
  const [revokedKeysCount, setRevokedKeysCount] = useState<number>(0);
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminMessage, setAdminMessage] = useState<string | null>(null);
  const [customKeyInput, setCustomKeyInput] = useState('');
  const [targetVipEmail, setTargetVipEmail] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showKeysList, setShowKeysList] = useState(false);
  const [showSecurityLogs, setShowSecurityLogs] = useState(false);
  const [showUsersList, setShowUsersList] = useState(false);
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<LegalTabType>('terms');

  const isFree = isFreeUser(user);
  const isPaid = isPaidUser(user);
  // Admin privileges & Project Owner status reserved exclusively for the system owner email
  const isOwner = Boolean(
    user?.email && (
      user.email.toLowerCase().trim() === 'darth.thechnologies2@gmail.com' ||
      user.email.toLowerCase().trim() === 'lord.plageius2@gmail.com'
    )
  );

  useEffect(() => {
    if (isOwner) {
      loadAdminData();
    }
  }, [isOwner]);

  const loadAdminData = async () => {
    try {
      setAdminLoading(true);
      const [keysRes, usersRes] = await Promise.all([
        api.getAdminKeys().catch(() => ({
          success: false,
          totalKeys: 0,
          activeCount: 0,
          redeemedCount: 0,
          revokedCount: 0,
          keys: [] as string[],
          allKeyRecords: [] as LicenseKeyRecord[],
          securityAuditLogs: [] as LicenseSecurityLog[],
          sellableBatchPriceKes: 400,
          ownerEmail: 'darth.thechnologies2@gmail.com',
        })),
        api.getAdminUsers().catch(() => ({ success: false, users: [] })),
      ]);
      if (keysRes.success) {
        if (keysRes.keys) setAdminKeys(keysRes.keys);
        if (keysRes.allKeyRecords) setAdminKeyRecords(keysRes.allKeyRecords);
        if (keysRes.securityAuditLogs) setSecurityAuditLogs(keysRes.securityAuditLogs);
        if (keysRes.activeCount !== undefined) setActiveKeysCount(keysRes.activeCount);
        if (keysRes.redeemedCount !== undefined) setRedeemedKeysCount(keysRes.redeemedCount);
        if (keysRes.revokedCount !== undefined) setRevokedKeysCount(keysRes.revokedCount);
      }
      if (usersRes.success && usersRes.users) {
        setAdminUsers(usersRes.users);
      }
    } catch (e) {
      console.error('Failed to load admin data:', e);
    } finally {
      setAdminLoading(false);
    }
  };

  const handleGenerateKeys = async (qty = 1) => {
    try {
      setAdminLoading(true);
      const res = await api.generateAdminKey(customKeyInput.trim() || undefined, qty);
      if (res.success) {
        sound.play('goldPurchase');
        setCustomKeyInput('');
        setAdminMessage(res.message);
        loadAdminData();
      }
    } catch (e: any) {
      setAdminMessage('Failed to generate key: ' + e.message);
    } finally {
      setAdminLoading(false);
      setTimeout(() => setAdminMessage(null), 5000);
    }
  };

  const handleGrantVip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetVipEmail.trim()) return;
    try {
      setAdminLoading(true);
      const res = await api.grantVipToUser(targetVipEmail.trim());
      if (res.success) {
        sound.play('questComplete');
        setTargetVipEmail('');
        setAdminMessage(res.message);
        loadAdminData();
      } else {
        setAdminMessage('Failed: ' + res.message);
      }
    } catch (e: any) {
      setAdminMessage('Error granting VIP: ' + e.message);
    } finally {
      setAdminLoading(false);
      setTimeout(() => setAdminMessage(null), 5000);
    }
  };

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    sound.play('uiClick');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleRevokeKey = async (key: string) => {
    if (!confirm(`Are you sure you want to revoke license key ${key}? This will permanently invalidate it and downgrade any linked user.`)) return;
    try {
      setAdminLoading(true);
      const res = await api.revokeKey(key, 'Revoked from Admin Sovereign Console');
      if (res.success) {
        sound.play('penalty');
        setAdminMessage(res.message);
        loadAdminData();
      } else {
        setAdminMessage('Failed to revoke key: ' + res.message);
      }
    } catch (e: any) {
      setAdminMessage('Error revoking key: ' + e.message);
    } finally {
      setAdminLoading(false);
      setTimeout(() => setAdminMessage(null), 5000);
    }
  };

  const handleClearLockouts = async () => {
    try {
      setAdminLoading(true);
      const res = await api.clearLockout();
      if (res.success) {
        sound.play('truthVerification');
        setAdminMessage('All security lockouts and rate-limits successfully reset.');
        loadAdminData();
      } else {
        setAdminMessage('Failed to clear lockouts: ' + res.message);
      }
    } catch (e: any) {
      setAdminMessage('Error clearing lockouts: ' + e.message);
    } finally {
      setAdminLoading(false);
      setTimeout(() => setAdminMessage(null), 5000);
    }
  };

  const handleToggleSound = (enabled: boolean) => {
    sound.setMuted(!enabled);
    setSoundEnabled(enabled);
    if (enabled) {
      sound.play('uiClick');
    }
  };

  const handleVolumeChange = (volPercent: number) => {
    setMasterVolume(volPercent);
    sound.setVolume(volPercent / 100);
  };

  const handleTestSound = (preset: SoundPreset) => {
    setActiveSoundPlaying(preset);
    sound.play(preset);
    setTimeout(() => {
      setActiveSoundPlaying(null);
    }, 600);
  };

  const handleToggleInstant = (checked: boolean) => {
    if (!user) return;
    onUpdateUser({
      settings: { ...user.settings, instantPunishment: checked },
    });
  };

  const handleToggleGrace = (checked: boolean) => {
    if (!user) return;
    onUpdateUser({
      settings: { ...user.settings, graceBuffer: checked },
    });
  };

  const handleAddPunishment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newPunishment.trim()) return;
    onUpdateUser({
      punishments: [...(user.punishments || []), newPunishment.trim()],
    });
    setNewPunishment('');
  };

  const handleDeletePunishment = (index: number) => {
    if (!user) return;
    const updated = (user.punishments || []).filter((_, idx) => idx !== index);
    onUpdateUser({ punishments: updated });
  };

  const [syncState, setSyncState] = useState<SyncState>(syncService.getState());
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  useEffect(() => {
    return syncService.subscribe((s) => setSyncState(s));
  }, []);

  const handleManualSync = async () => {
    setSyncing(true);
    setSyncFeedback(null);
    try {
      const res = await syncService.syncPending(user);
      if (res.success) {
        if (res.user) onUpdateUser(res.user);
        setSyncFeedback(
          res.syncedCount > 0
            ? `Cloud sync successful! ${res.syncedCount} queued action(s) synced to Monarch servers.`
            : 'Cloud sync verified! All hunter stats, routines, and levels are up to date.'
        );
      } else {
        setSyncFeedback(`Sync status: ${res.error || 'Changes saved in local queue and will sync automatically.'}`);
      }
    } catch (e: any) {
      setSyncFeedback('Sync notification: ' + (e?.message || 'Offline mode active. Progress is saved locally.'));
    } finally {
      setSyncing(false);
      setTimeout(() => setSyncFeedback(null), 6000);
    }
  };

  const handleExportBackup = () => {
    if (!user) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(user, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `darth_hunter_backup_${user.email || 'profile'}_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // 30-day cycle calculation
  const cycleStarted = user?.skillsCycleStartedAt ? new Date(user.skillsCycleStartedAt).getTime() : Date.now();
  const msElapsed = Date.now() - cycleStarted;
  const daysElapsed = Math.floor(msElapsed / (1000 * 60 * 60 * 24));
  const daysRemainingInCycle = Math.max(1, 30 - (daysElapsed % 30));

  const targetSkills = user?.targetSkills && user.targetSkills.length > 0
    ? user.targetSkills
    : (user?.currentLearning ? [user.currentLearning] : ['Core Discipline Track']);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
          <SettingsIcon className="w-6 h-6" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold text-white">System Settings</h2>
          <p className="text-xs text-slate-400">
            Manage your account tier, 30-day target skills, license activation, penalty rules, and data sync.
          </p>
        </div>
      </div>

      {/* Account & License Overview */}
      <div className="system-panel p-6 space-y-4">
        <span className="system-tag gold text-xs">Hunter Identification & License</span>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.name || 'Hunter'}`}
              alt="Avatar"
              className="w-14 h-14 rounded-full border-2 border-indigo-500/50 bg-slate-950"
            />
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                {user?.name || 'Awakened Hunter'}
              </h3>
              <p className="text-xs font-mono text-slate-400">{user?.email}</p>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <span
                  className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-lg border ${
                    isPaid
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  }`}
                >
                  {isPaid ? '👑 PAID VERSION (ALL FIELDS OPEN)' : '⏳ FREE VERSION (LIMITED)'}
                </span>

                <span className="text-[10px] font-mono text-amber-400 px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center gap-1">
                  <Flame className="w-3 h-3 text-amber-400" />
                  {user?.loginStreak || 1}d Login Streak
                </span>

                {user?.isEmailVerified ? (
                  <span className="text-[10px] font-mono text-indigo-300 px-2 py-0.5 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-indigo-400" />
                    {user.googleVerified
                      ? '✓ Google Verified'
                      : '✓ Email OTP Verified'}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-slate-400 px-2 py-0.5 rounded-lg bg-slate-800/60 border border-slate-700/60 flex items-center gap-1">
                    <Shield className="w-3 h-3 text-slate-400" />
                    Unverified Account
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleManualSync}
              disabled={syncing}
              className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-mono flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>Sync Cloud</span>
            </button>
            <button
              onClick={onLogout}
              className="py-2 px-3 rounded-xl bg-rose-950/40 hover:bg-rose-900/50 border border-rose-800/40 text-rose-300 text-xs font-mono flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* SUPREME PROJECT OWNER & FIREBASE MASTER DECK */}
        {isOwner && (
          <div className="p-5 rounded-2xl bg-gradient-to-b from-purple-950/40 via-slate-900 to-indigo-950/30 border-2 border-purple-500/40 space-y-4 shadow-xl shadow-purple-950/30">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-purple-500/20">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-amber-400">
                  <Crown className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-white tracking-wide flex items-center gap-2">
                    <span>SUPREME MONARCH // PROJECT OWNER DECK</span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40">
                      ROOT PERMISSIONS
                    </span>
                  </h3>
                  <p className="text-[11px] font-mono text-purple-300/80">
                    Recognised Owner: <strong className="text-amber-300">darth.thechnologies2@gmail.com</strong> • Cloud: <strong className="text-indigo-300">enhanced-entity-9c9s2</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Firebase Rules Deployed
                </span>
              </div>
            </div>

            {/* Admin Action Feedback Banner */}
            {adminMessage && (
              <div className="p-3 rounded-xl bg-purple-900/40 border border-purple-400/50 text-xs font-mono text-purple-200 flex items-center gap-2 animate-in fade-in">
                <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{adminMessage}</span>
              </div>
            )}

            {/* Supreme Command Actions Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3">
              {/* Cryptographic License Key Vault & Anti-Hack Shield */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-purple-500/30 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-indigo-300 font-mono">
                    <span className="flex items-center gap-2">
                      <Key className="w-4 h-4 text-indigo-400" />
                      <span>CRYPTOGRAPHIC KEY VAULT</span>
                    </span>
                    <span className="text-[10px] text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 rounded flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      <span>UNHACKABLE</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-2 font-mono text-[10px]">
                    <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      {activeKeysCount || adminKeys.length} Active
                    </span>
                    <span className="text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                      {redeemedKeysCount} Bound
                    </span>
                    {revokedKeysCount > 0 && (
                      <span className="text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">
                        {revokedKeysCount} Revoked
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    HMAC-SHA256 signed, single-use binding, and anti-brute-force rate limiting shield active.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleGenerateKeys(10)}
                    disabled={adminLoading}
                    className="flex-1 py-2 px-2.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-200 font-mono text-[11px] font-bold uppercase transition-all flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3 h-3" />
                    <span>+10 Signed Keys</span>
                  </button>
                  <button
                    onClick={() => setShowKeysList(!showKeysList)}
                    className="py-2 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-mono text-[11px] font-bold uppercase transition-all flex items-center justify-center gap-1.5"
                  >
                    <FileCode className="w-3 h-3" />
                    <span>{showKeysList ? 'Hide' : 'Keys'}</span>
                  </button>
                  <button
                    onClick={() => setShowSecurityLogs(!showSecurityLogs)}
                    className={`py-2 px-2.5 rounded-lg border font-mono text-[11px] font-bold uppercase transition-all flex items-center justify-center gap-1.5 ${
                      showSecurityLogs
                        ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                        : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    <Shield className="w-3 h-3 text-rose-400" />
                    <span>Logs</span>
                  </button>
                </div>
              </div>

              {/* Grant VIP Access to Any Email */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-purple-500/30 flex flex-col justify-between gap-3 sm:col-span-2 lg:col-span-1">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-300 font-mono">
                    <span className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-emerald-400" />
                      <span>ELEVATE USER VIP</span>
                    </span>
                    <button
                      onClick={handleClearLockouts}
                      disabled={adminLoading}
                      title="Clear all 15-minute brute-force lockout shields"
                      className="text-[10px] text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-1.5 py-0.5 rounded transition-colors"
                    >
                      Reset Lockouts
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Directly grant permanent Paid Version status to any hunter email.
                  </p>
                </div>
                <form onSubmit={handleGrantVip} className="flex gap-1.5">
                  <input
                    type="email"
                    required
                    placeholder="user@gmail.com"
                    value={targetVipEmail}
                    onChange={(e) => setTargetVipEmail(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={adminLoading}
                    className="py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold shrink-0"
                  >
                    Grant
                  </button>
                </form>
              </div>
            </div>

            {/* Custom Key Generator Form */}
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <span className="text-xs font-mono text-slate-300 flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-purple-400" />
                <span>Generate Custom Cryptographically Signed Key:</span>
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="e.g. DARTH-VIP-SPECIAL"
                  value={customKeyInput}
                  onChange={(e) => setCustomKeyInput(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white uppercase font-mono placeholder-slate-500 focus:border-purple-500"
                />
                <button
                  onClick={() => handleGenerateKeys(1)}
                  disabled={adminLoading || !customKeyInput.trim()}
                  className="py-1.5 px-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold uppercase transition-all disabled:opacity-40"
                >
                  Create
                </button>
              </div>
            </div>

            {/* Security Audit Shield Logs */}
            {showSecurityLogs && (
              <div className="p-3.5 rounded-xl bg-slate-950 border border-rose-500/30 space-y-2 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-rose-300 uppercase flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-rose-400" />
                    <span>Security Audit Logs & Anti-Brute-Force Shield ({securityAuditLogs.length} events)</span>
                  </span>
                  <button
                    onClick={handleClearLockouts}
                    className="text-[10px] font-mono text-amber-400 hover:text-amber-300 underline"
                  >
                    Clear All Lockouts
                  </button>
                </div>
                {securityAuditLogs.length === 0 ? (
                  <p className="text-xs text-slate-500 font-mono py-2">No security warnings or tampering attempts recorded.</p>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {securityAuditLogs.map((log) => (
                      <div
                        key={log.id}
                        className={`p-2 rounded-lg font-mono text-[11px] flex items-center justify-between border ${
                          log.severity === 'critical'
                            ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                            : log.severity === 'warning'
                            ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                            : 'bg-slate-900/60 border-slate-800 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="text-[10px] text-slate-400 shrink-0">{log.timestamp.slice(11, 19)}</span>
                          <span className="font-bold uppercase text-[10px] px-1 py-0.2 rounded bg-slate-800 shrink-0">
                            {log.action}
                          </span>
                          <span className="truncate">{log.email} ({log.ip}): {log.reason}</span>
                        </div>
                        {log.attemptedKey && (
                          <span className="text-[10px] text-slate-400 shrink-0 ml-2 font-mono">
                            {log.attemptedKey.slice(0, 16)}...
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Expandable Key Vault List with Revocation & Single-Use Details */}
            {showKeysList && (
              <div className="p-3.5 rounded-xl bg-slate-950 border border-purple-500/30 space-y-2 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-white uppercase flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-400" />
                    <span>Unhackable License Key Registry ({adminKeyRecords.length || adminKeys.length} total)</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Click to copy key</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                  {(adminKeyRecords.length > 0 ? adminKeyRecords : adminKeys.map(k => ({ key: k, status: 'active' as const, batchId: 'VAULT' }))).map((rec, idx) => (
                    <div
                      key={idx}
                      className={`p-2 rounded-lg border text-xs font-mono transition-colors flex flex-col justify-between gap-1.5 ${
                        rec.status === 'redeemed'
                          ? 'bg-amber-950/20 border-amber-500/30 text-amber-200'
                          : rec.status === 'revoked'
                          ? 'bg-rose-950/20 border-rose-500/30 text-rose-300 opacity-60'
                          : 'bg-slate-900 hover:bg-purple-950/60 border-slate-800 hover:border-purple-500/50 text-purple-200'
                      }`}
                    >
                      <div
                        onClick={() => handleCopyKey(rec.key)}
                        className="cursor-pointer flex items-center justify-between"
                      >
                        <span className="truncate font-bold">{rec.key}</span>
                        {copiedKey === rec.key ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-slate-500 shrink-0 hover:text-white" />
                        )}
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-800/60">
                        <span className="capitalize">
                          {rec.status === 'redeemed' ? (
                            <span className="text-amber-400">Bound: {rec.redeemedBy?.split('@')[0]}</span>
                          ) : rec.status === 'revoked' ? (
                            <span className="text-rose-400">Revoked</span>
                          ) : (
                            <span className="text-emerald-400">Active / Sellable</span>
                          )}
                        </span>
                        {rec.status === 'active' && (
                          <button
                            onClick={() => handleRevokeKey(rec.key)}
                            title="Revoke license key"
                            className="text-[10px] text-rose-400 hover:text-rose-300 underline"
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 30-Day Skill Focus Codex Overview */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                30-Day Target Skills Codex
              </span>
            </div>
            <span className="text-[10px] font-mono text-indigo-300 px-2 py-0.5 rounded bg-indigo-500/15 border border-indigo-500/30">
              {daysRemainingInCycle} Days Left in Cycle
            </span>
          </div>

          {user?.currentLearning && (
            <div className="text-xs text-slate-300 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>Current Study Domain: <strong className="text-white">{user.currentLearning}</strong></span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            {targetSkills.map((s, idx) => (
              <div key={idx} className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80 text-xs text-slate-200 flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-indigo-500/20 text-indigo-400 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="truncate">{s}</span>
              </div>
            ))}
          </div>

          {onOpenOnboardingModal && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onOpenOnboardingModal}
                className="text-xs font-mono text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Re-configure 30-Day Skill Focus Cycle</span>
              </button>

              {onSimulateSkillUpgrade && (
                <>
                  <button
                    onClick={() => onSimulateSkillUpgrade('phase')}
                    className="text-xs font-mono text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                  >
                    <SparklesIcon className="w-3 h-3" />
                    <span>Simulate 30-Day Skill Upgrade</span>
                  </button>
                  <button
                    onClick={() => onSimulateSkillUpgrade('cycle')}
                    className="text-xs font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Simulate 90-Day Cycle Complete</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* License Details & Upgrade Card */}
        {isPaid ? (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono text-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>
                Activated License: <strong>{user.licenseKey || 'PAID-ACTIVATED'}</strong>
              </span>
            </div>
            <span className="text-[11px] text-emerald-400/80">All Features & Boss Battles Unlocked • All stats preserved</span>
          </div>
        ) : (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/30 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <span className="font-bold text-white block text-sm">
                Unlock Full Paid Version (All Fields Open)
              </span>
              <p className="text-slate-300 text-[11px]">
                To access the whole version and receive the downloadable app via email (seamlessly retains all your existing progress and stats):
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-slate-200 font-mono text-[11px]">
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3 text-amber-400" /> {APP_CONTACT.phoneFormatted}
                </span>
                <span className="flex items-center gap-1">
                  <Mail className="w-3 h-3 text-amber-400" /> {APP_CONTACT.email}
                </span>
                <span className="text-amber-400 font-bold">Ksh {APP_CONTACT.priceKes}</span>
              </div>
            </div>
            <button
              onClick={() => onOpenUpgradeModal('Unlock Paid Version Instructions')}
              className="py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider shrink-0 transition-colors shadow-sm flex items-center gap-1.5"
            >
              <Key className="w-3.5 h-3.5" />
              <span>Upgrade / Enter Code</span>
            </button>
          </div>
        )}
      </div>

      {/* System Audio & Soundboard Engine */}
      <div className="system-panel p-6 space-y-5">
        <div className="flex items-center justify-between">
          <span className="system-tag gold text-xs flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-amber-400" />
            System Audio Synthesizer & Sound FX Engine
          </span>
          <span className="text-[11px] font-mono text-slate-400">Web Audio API • Zero-Latency</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Master Audio Toggle */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-white text-xs font-semibold flex items-center gap-2">
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-500" />
                )}
                Master Sound FX Synthesizer
              </span>
              <span className="text-[11px] text-slate-400 block">
                {soundEnabled ? 'Enabled — Dynamic Holographic Feedback' : 'Muted — Silent Audio'}
              </span>
            </div>
            <button
              onClick={() => handleToggleSound(!soundEnabled)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border ${
                soundEnabled
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {soundEnabled ? 'ACTIVE' : 'MUTED'}
            </button>
          </div>

          {/* Master Volume Slider */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-white font-semibold flex items-center gap-1.5">
                <Volume1 className="w-3.5 h-3.5 text-indigo-400" />
                Master FX Volume
              </span>
              <span className="font-mono text-indigo-300 font-bold">{masterVolume}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={masterVolume}
              onChange={(e) => handleVolumeChange(parseInt(e.target.value, 10))}
              disabled={!soundEnabled}
              className="w-full accent-indigo-500 cursor-pointer disabled:opacity-40"
            />
          </div>
        </div>

        {/* Interactive Soundboard Diagnostics */}
        <div className="pt-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block mb-2.5 flex items-center gap-1.5">
            <Music className="w-3.5 h-3.5 text-indigo-400" />
            Interactive System Soundboard (Click to Preview)
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {[
              { id: 'uiClick' as SoundPreset, label: 'UI Blip / Click', icon: '⚡' },
              { id: 'questComplete' as SoundPreset, label: 'Quest Complete', icon: '📜' },
              { id: 'levelUp' as SoundPreset, label: 'Level Up Fanfare', icon: '👑' },
              { id: 'bossSlash' as SoundPreset, label: 'Boss Slash Hit', icon: '⚔️' },
              { id: 'bossVictory' as SoundPreset, label: 'Boss Victory', icon: '🏆' },
              { id: 'guildXp' as SoundPreset, label: 'Guild XP Channel', icon: '🌌' },
              { id: 'goldPurchase' as SoundPreset, label: 'Gold Purchase', icon: '💰' },
              { id: 'alarmAlert' as SoundPreset, label: 'Alarm System Alert', icon: '⏰' },
              { id: 'penalty' as SoundPreset, label: 'Penalty Warning', icon: '⚠️' },
              { id: 'pomodoroBell' as SoundPreset, label: 'Focus Zen Bell', icon: '🧘' },
              { id: 'checkIn' as SoundPreset, label: 'Daily Streak Bonus', icon: '🔥' },
              { id: 'glitchBuzz' as SoundPreset, label: 'Anti-Cheat Buzz', icon: '🛑' },
            ].map((snd) => {
              const isPlaying = activeSoundPlaying === snd.id;
              return (
                <button
                  key={snd.id}
                  onClick={() => handleTestSound(snd.id)}
                  disabled={!soundEnabled}
                  className={`p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all text-xs ${
                    isPlaying
                      ? 'bg-indigo-600/40 border-indigo-400 text-white shadow-md scale-98'
                      : 'bg-slate-900/70 border-slate-800/90 text-slate-300 hover:border-indigo-500/40 hover:bg-slate-900 hover:text-white'
                  } disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-sm">{snd.icon}</span>
                    <span className="truncate font-medium">{snd.label}</span>
                  </div>
                  <Volume2 className={`w-3.5 h-3.5 shrink-0 ${isPlaying ? 'text-amber-400 animate-pulse' : 'text-slate-500'}`} />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Punishment Settings */}
      <div className="system-panel p-6 space-y-4">
        <span className="system-tag blood text-xs">Penalty Mechanisms</span>
        <div className="space-y-3">
          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs cursor-pointer">
            <div>
              <span className="text-white font-semibold block">Instant Punishment on 0 XP</span>
              <span className="text-slate-400 text-[11px]">
                Triggers penalty quest modal the exact moment XP hits zero from quest/habit fails.
              </span>
            </div>
            <input
              type="checkbox"
              checked={user?.settings?.instantPunishment ?? true}
              onChange={(e) => handleToggleInstant(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs cursor-pointer">
            <div>
              <span className="text-white font-semibold block">Grace Buffer</span>
              <span className="text-slate-400 text-[11px]">
                Issues a stern system warning before triggering physical penalty quest.
              </span>
            </div>
            <input
              type="checkbox"
              checked={user?.settings?.graceBuffer ?? false}
              onChange={(e) => handleToggleGrace(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded"
            />
          </label>
        </div>

        {/* Punishments list */}
        <div className="space-y-2 pt-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
            Punishment Pool
          </span>
          {user?.punishments?.map((p, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-rose-300 font-mono"
            >
              <span>{p}</span>
              <button
                onClick={() => handleDeletePunishment(i)}
                className="text-slate-500 hover:text-rose-400 p-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          <form onSubmit={handleAddPunishment} className="flex gap-2 pt-2">
            <input
              type="text"
              required
              value={newPunishment}
              onChange={(e) => setNewPunishment(e.target.value)}
              placeholder="Add physical penalty (e.g. 30 push-ups, 5-min cold shower)"
              className="flex-1 bg-slate-900/90 border border-slate-800 focus:border-rose-500 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500"
            />
            <button
              type="submit"
              className="py-2 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold uppercase shrink-0"
            >
              Add Penalty
            </button>
          </form>
        </div>
      </div>

      {/* Monthly System Demotion & Evaluation Protocol */}
      <div className="system-panel p-6 space-y-4 border-amber-500/30 bg-gradient-to-r from-slate-900 via-slate-900/95 to-amber-950/20">
        <div className="flex items-center justify-between">
          <span className="system-tag gold text-xs">Monthly Demotion & Evaluation Protocol</span>
          <span className="text-[10px] font-mono text-amber-400 font-bold">
            Cycle Key: {user?.lastMonthlyEvaluation || 'Initial Cycle'}
          </span>
        </div>

        <div className="space-y-2 text-xs text-slate-300">
          <p>
            <strong>Core Directive:</strong> At every monthly cycle, all active hunters are demoted by <strong>one rank down</strong>. If a hunter enters the evaluation at the lowest rank (<strong>Rank E</strong>), the System triggers an <strong>automatic disciplinary punishment</strong>.
          </p>
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-[11px] space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Current Standing:</span>
              <span className="text-amber-300 font-bold">
                Rank {user?.difficulty || getRankFromLevel(user?.level || 1)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Next Demotion Target:</span>
              <span className="text-rose-400 font-bold">
                {(user?.difficulty || getRankFromLevel(user?.level || 1)) === 'E'
                  ? 'Rank E (Triggers Mandatory Automatic Punishment)'
                  : `Rank -1 Downward Demotion`}
              </span>
            </div>
          </div>
        </div>

        {onSimulateMonthlyDemotion && (
          <div className="pt-2">
            <button
              onClick={() => {
                sound.play('uiClick');
                onSimulateMonthlyDemotion();
              }}
              className="py-2.5 px-4 rounded-xl bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-slate-950 border border-amber-500/40 font-mono text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Simulate Monthly Demotion Rollover (Test Cycle)</span>
            </button>
            <p className="text-[10px] font-mono text-slate-500 mt-1.5">
              Simulates a 1-month passage to test downward rank demotion (or lowest rank punishment if at Rank E).
            </p>
          </div>
        )}
      </div>

      {/* Legal & Compliance Center */}
      <div className="system-panel p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="system-tag text-[10px]">LEGAL & REGULATORY PROTOCOLS</span>
              <h4 className="font-display text-base font-bold text-white">Terms of Service, Privacy & Google Compliance</h4>
            </div>
          </div>

          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full self-start sm:self-auto">
            Google Verified Policy v2.4.0
          </span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          DARTH // SYSTEM enforces rigorous data privacy standards, fair RPG gameplay terms, transparent refund conditions, and full compliance with the Google API Services User Data Policy.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
          <button
            onClick={() => {
              sound.play('uiClick');
              setLegalModalTab('terms');
              setLegalModalOpen(true);
            }}
            className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800/90 border border-slate-800 hover:border-indigo-500/50 text-left transition-all group"
          >
            <div className="flex items-center justify-between mb-1.5">
              <FileText className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-mono text-slate-500">Document 1</span>
            </div>
            <div className="text-xs font-bold text-white group-hover:text-indigo-300">Terms of Service</div>
            <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">
              Fair play, anti-cheat, account licensing, and health disclaimers.
            </p>
          </button>

          <button
            onClick={() => {
              sound.play('uiClick');
              setLegalModalTab('privacy');
              setLegalModalOpen(true);
            }}
            className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800/90 border border-slate-800 hover:border-indigo-500/50 text-left transition-all group"
          >
            <div className="flex items-center justify-between mb-1.5">
              <Lock className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-mono text-slate-500">Document 2</span>
            </div>
            <div className="text-xs font-bold text-white group-hover:text-emerald-300">Privacy Policy</div>
            <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">
              GDPR/CCPA compliance, encryption, and zero data selling guarantee.
            </p>
          </button>

          <button
            onClick={() => {
              sound.play('uiClick');
              setLegalModalTab('google-disclosure');
              setLegalModalOpen(true);
            }}
            className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800/90 border border-slate-800 hover:border-indigo-500/50 text-left transition-all group"
          >
            <div className="flex items-center justify-between mb-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-mono text-slate-500">Document 3</span>
            </div>
            <div className="text-xs font-bold text-white group-hover:text-amber-300">Google API Policy</div>
            <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">
              Limited Use disclosure for Google OAuth, Calendar, and Tasks access.
            </p>
          </button>

          <button
            onClick={() => {
              sound.play('uiClick');
              setLegalModalTab('license');
              setLegalModalOpen(true);
            }}
            className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800/90 border border-slate-800 hover:border-indigo-500/50 text-left transition-all group"
          >
            <div className="flex items-center justify-between mb-1.5">
              <CreditCard className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-mono text-slate-500">Document 4</span>
            </div>
            <div className="text-xs font-bold text-white group-hover:text-purple-300">License & Refunds</div>
            <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">
              VIP tier lifetime access, key validation, and M-Pesa refund policy.
            </p>
          </button>
        </div>
      </div>

      {/* Offline Capabilities & Cloud Sync Hub */}
      <div className="system-panel p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Cloud className="w-4 h-4" />
            </div>
            <div>
              <span className="system-tag text-[10px]">LOCAL CACHE & CLOUD PROTOCOL</span>
              <h4 className="font-display text-base font-bold text-white">Online & Offline Stats Synchronization</h4>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${
                syncState.isOnline
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  syncState.isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              {syncState.isOnline ? 'Monarch Cloud Connected' : 'Shadow Offline Protocol Active'}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          DARTH // SYSTEM functions seamlessly both <strong>online and offline</strong>. When you don't have internet connection, your XP, gold, quests, habits, routine blocks, and boss battle stats are securely stored in local browser storage. The moment you reconnect, everything is automatically uploaded to the Monarch Cloud.
        </p>

        {syncFeedback && (
          <div className="p-3 rounded-xl bg-indigo-950/50 border border-indigo-500/40 text-xs text-indigo-200 flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{syncFeedback}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Connection Status</span>
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              {syncState.isOnline ? (
                <>
                  <Wifi className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400 font-mono">Online</span>
                </>
              ) : (
                <>
                  <CloudOff className="w-4 h-4 text-amber-400" />
                  <span className="text-amber-400 font-mono">Offline</span>
                </>
              )}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Offline Queue</span>
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <HardDrive className="w-4 h-4 text-indigo-400" />
              <span className="font-mono text-indigo-300">{syncState.pendingCount} update(s) pending</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Last Synchronized</span>
            <div className="text-xs font-mono font-medium text-slate-300 truncate">
              {syncState.lastSyncedAt ? new Date(syncState.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'Pending initial sync'}
            </div>
          </div>
        </div>

        {/* PWA Install Promo */}
        <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-slate-900 border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Smartphone className="w-4 h-4 text-indigo-400" />
              <span>Install DARTH // SYSTEM as Progressive Web App</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Install to your phone home screen or computer desktop for true full-screen offline productivity with instant startup.
            </p>
          </div>
          <div className="shrink-0">
            <PWAInstallButton variant="full" className="sm:w-auto text-xs px-4 py-2" />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            onClick={handleManualSync}
            disabled={syncing}
            className="flex items-center gap-2 py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-mono text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-indigo-600/30"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing Stats...' : 'Sync Stats Now'}</span>
          </button>

          <button
            onClick={handleExportBackup}
            className="flex items-center gap-2 py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-mono text-xs font-bold uppercase tracking-wider transition-all"
            title="Download full JSON backup of your hunter profile and stats"
          >
            <HardDrive className="w-3.5 h-3.5 text-indigo-400" />
            <span>Export Offline Backup (JSON)</span>
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="system-panel blood p-6 space-y-3">
        <span className="system-tag blood text-xs">Danger Zone</span>
        <h4 className="font-display text-base font-bold text-white">Reset All Player Data</h4>
        <p className="text-xs text-slate-400">
          Resets all quests, habits, streaks, boss battles, level, and stats back to Level 1.
        </p>

        <button
          onClick={() => {
            if (
              window.confirm(
                'Are you absolutely sure? This will wipe all progress back to Level 1.'
              )
            ) {
              onResetAllData();
            }
          }}
          className="py-2 px-4 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-600/50 text-rose-300 font-mono text-xs font-bold uppercase tracking-wider"
        >
          Reset All Data to Level 1
        </button>
      </div>

      {/* Legal & Policy Center Modal */}
      <LegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialTab={legalModalTab}
      />
    </div>
  );
};
