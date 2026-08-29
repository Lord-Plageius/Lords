import React, { useState, useEffect } from 'react';
import { Menu, Crown, Clock, User, Shield, Sparkles, Flame, Volume2, VolumeX, ShieldCheck } from 'lucide-react';
import { UserProfile, isPaidUser, isFreeUser } from '../types';
import { TrialBanner } from './TrialBanner';
import { sound } from '../utils/soundEffects';

interface TopBarProps {
  currentSection: string;
  user: UserProfile | null;
  onOpenMobileMenu: () => void;
  onOpenUpgradeModal: (reason?: string) => void;
  onOpenAuthModal: () => void;
  onOpenCheckInModal?: () => void;
}

const SECTION_TITLES: Record<string, string> = {
  dashboard: 'Hunter Headquarters',
  quests: 'Daily Quests & Challenges',
  boss: 'High-Stakes Boss Battles',
  routine: 'Fourteen-Block Routine',
  habits: 'Daily Habit Tracker',
  alarms: 'System Reminders & Alarms',
  learn: 'High-Income Knowledge Tracks',
  focus: 'Pomodoro Focus Mode',
  shop: 'Guilt-Free Rest Shop',
  power: 'Power & Core Attributes',
  guide: 'System Rules & Mechanics',
  settings: 'System Configuration',
};

export const TopBar: React.FC<TopBarProps> = ({
  currentSection,
  user,
  onOpenMobileMenu,
  onOpenUpgradeModal,
  onOpenAuthModal,
  onOpenCheckInModal,
}) => {
  const [timeStr, setTimeStr] = useState('');
  const [isAudioMuted, setIsAudioMuted] = useState(!sound.isSoundEnabled());
  const todayKey = new Date().toDateString();
  const isCheckedInToday = user?.lastCheckInDate === todayKey;

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);

    const handleSoundToggle = (e: Event) => {
      const customEvent = e as CustomEvent<{ isMuted: boolean }>;
      if (customEvent.detail) {
        setIsAudioMuted(customEvent.detail.isMuted);
      }
    };
    window.addEventListener('darth-sound-toggle', handleSoundToggle);

    return () => {
      clearInterval(interval);
      window.removeEventListener('darth-sound-toggle', handleSoundToggle);
    };
  }, []);

  const handleToggleSound = () => {
    const newSoundState = sound.toggleMute();
    setIsAudioMuted(!newSoundState);
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="font-display font-bold text-base sm:text-lg text-white">
            {SECTION_TITLES[currentSection] || 'DARTH // SYSTEM'}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Daily Streak Trigger Button */}
        {user && onOpenCheckInModal && (
          <button
            onClick={onOpenCheckInModal}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold transition-all border ${
              isCheckedInToday
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
                : 'bg-indigo-600/90 border-indigo-400 text-white animate-pulse shadow-sm'
            }`}
          >
            <Flame className={`w-3.5 h-3.5 ${isCheckedInToday ? 'text-amber-400' : 'text-amber-300'}`} />
            <span>🔥 {user.loginStreak || 1}d Streak</span>
            {!isCheckedInToday && (
              <span className="ml-1 px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 text-[9px]">
                BONUS
              </span>
            )}
          </button>
        )}

        {/* Free / Paid Badge in Header */}
        <TrialBanner user={user} onOpenUpgradeModal={onOpenUpgradeModal} />

        {/* Audio FX Toggle Button */}
        <button
          onClick={handleToggleSound}
          title={isAudioMuted ? 'System Audio: Muted (Click to Unmute)' : 'System Audio: Active (Click to Mute)'}
          className={`p-2 rounded-full border transition-all flex items-center justify-center ${
            isAudioMuted
              ? 'bg-slate-900/90 border-slate-800 text-slate-500 hover:text-slate-300'
              : 'bg-indigo-950/80 border-indigo-500/40 text-indigo-300 hover:text-white shadow-sm shadow-indigo-500/20'
          }`}
        >
          {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-indigo-400" />}
        </button>

        {/* Live Clock Pill */}
        <div className="hidden md:inline-flex items-center px-3 py-1 rounded-full bg-slate-900/90 border border-slate-800 font-mono text-xs text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 mr-2 shadow-[0_0_8px_#34d399] animate-pulse" />
          {timeStr || '00:00:00'}
        </div>

        {/* User Pill / Login */}
        {user ? (
          <div className="flex items-center gap-2 p-1 pl-3 rounded-full bg-slate-900/90 border border-slate-800 text-slate-200">
            <span className="text-xs font-medium hidden md:inline">
              {user.name}
            </span>
            {user.isEmailVerified && (
              <span
                title={
                  user.googleVerified
                    ? 'Google Verified Hunter'
                    : 'Email OTP Verified Hunter'
                }
                className="hidden sm:inline-flex items-center text-indigo-400"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              </span>
            )}
            <img
              src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.name}`}
              alt="Avatar"
              className="w-7 h-7 rounded-full border border-indigo-500/40 bg-slate-950"
            />
          </div>
        ) : (
          <button
            onClick={onOpenAuthModal}
            className="py-1.5 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};
