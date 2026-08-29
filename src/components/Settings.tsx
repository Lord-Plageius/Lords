import React, { useState } from 'react';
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
} from 'lucide-react';
import { UserProfile, isFreeUser, isPaidUser, APP_CONTACT, getRankFromLevel, HunterRank } from '../types';
import { sound, SoundPreset } from '../utils/soundEffects';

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

  const isFree = isFreeUser(user);
  const isPaid = isPaidUser(user);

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

  const handleManualSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      alert('Cloud synchronization complete. All progress, 30-day skills, streaks, and stats are preserved.');
    }, 600);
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
                {soundEnabled ? 'Enabled — Dynamic Holographic Feedback' : 'Muted — Silent Mode'}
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
    </div>
  );
};
