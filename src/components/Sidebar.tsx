import React from 'react';
import {
  LayoutDashboard,
  Target,
  Swords,
  Calendar,
  Flame,
  Bell,
  BookOpen,
  Clock,
  ShoppingBag,
  Zap,
  HelpCircle,
  Settings,
  Shield,
  Coins,
  Heart,
  Crown,
  Lock,
  Trophy,
  Users,
  CalendarDays,
  X,
} from 'lucide-react';
import { UserProfile, isFreeUser, isPaidUser, APP_CONTACT } from '../types';
import { sound } from '../utils/soundEffects';
import { ART_ASSETS } from '../data/artAssets';

interface SidebarProps {
  currentSection: string;
  onNavigate: (section: string) => void;
  user: UserProfile | null;
  isOpen: boolean;
  onCloseMobile: () => void;
  onOpenUpgradeModal: (reason?: string) => void;
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'quests', label: 'Quests', icon: Target },
  { id: 'workspace', label: 'Google Sync', icon: CalendarDays, syncBadge: true },
  { id: 'guilds', label: 'Guilds & Wars', icon: Users, warBadge: true, underDevBadge: true },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy, proBadge: true, weekendBadge: true },
  { id: 'boss', label: 'Boss Battles', icon: Swords, proBadge: true },
  { id: 'routine', label: 'Routine', icon: Calendar },
  { id: 'habits', label: 'Habits', icon: Flame },
  { id: 'alarms', label: 'Alarms', icon: Bell },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'focus', label: 'Focus', icon: Clock },
  { id: 'shop', label: 'Rest Shop', icon: ShoppingBag },
  { id: 'power', label: 'Power', icon: Zap },
  { id: 'guide', label: 'Guide', icon: HelpCircle },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  currentSection,
  onNavigate,
  user,
  isOpen,
  onCloseMobile,
  onOpenUpgradeModal,
}) => {
  const isFree = isFreeUser(user);
  const isPaid = isPaidUser(user);
  const hp = user?.hp || { current: 100, max: 100 };
  const hpPct = Math.round((hp.current / hp.max) * 100);
  const xpPct = Math.min(100, Math.round(((user?.xp || 0) / (user?.xpMax || 100)) * 100));

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-60 bg-slate-950/95 backdrop-blur-xl border-r border-slate-800/80 flex flex-col justify-between p-3 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full overflow-y-auto">
          {/* Brand header */}
          <div className="pb-3 sm:pb-4 mb-2 sm:mb-3 border-b border-slate-800/70">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-slate-900 border border-amber-500/40 p-1 flex items-center justify-center shadow-lg shadow-amber-950/40 shrink-0 overflow-hidden">
                  <img
                    src={ART_ASSETS.logo.sigil}
                    alt="DARTH SYSTEM Sigil Logo"
                    className="w-full h-full object-cover rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display font-bold text-sm sm:text-base tracking-tight text-white">
                      DARTH
                    </span>
                    <span className="text-[9px] sm:text-[10px] font-mono text-indigo-300 font-bold uppercase px-1.5 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-500/30">
                      SYSTEM
                    </span>
                  </div>
                  <span className="text-[10px] sm:text-[11px] text-slate-400 block truncate">
                    {isPaid ? 'Paid Edition (All Open)' : 'Free Version'}
                  </span>
                </div>
              </div>

              {/* Close Button on Mobile */}
              <button
                onClick={onCloseMobile}
                className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 flex-1 py-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentSection === item.id;
              const isLocked = item.proBadge && isFree;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    sound.play('uiClick');
                    onNavigate(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs font-semibold tracking-wide transition-all ${
                    isActive
                      ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>

                  {isLocked && (
                    <span className="flex items-center gap-0.5 text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-400 font-bold">
                      <Lock className="w-2.5 h-2.5" /> PAID
                    </span>
                  )}

                  {(item as any).syncBadge && (
                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-bold">
                      GMAIL/CAL
                    </span>
                  )}

                  {(item as any).warBadge && (
                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-md bg-rose-500/15 border border-rose-500/30 text-rose-300 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
                      DEV
                    </span>
                  )}

                  {(item as any).weekendBadge && (
                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-400 font-bold">
                      WEEKEND
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Player Stats Card at Bottom */}
          <div className="mt-4 pt-3.5 border-t border-slate-800/80 space-y-3">
            {/* Level & Hunter Title */}
            <div className="min-w-0">
              <span className="font-display font-bold text-sm text-white block truncate">
                Lv. {user?.level || 1} • {user?.jobTitle || 'Hunter'}
              </span>
              <span className="text-[11px] text-slate-400 truncate block">
                {user?.email || 'Active Operator'}
              </span>
            </div>

            {/* XP Bar */}
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1.5">
                <span className="font-semibold text-slate-300">XP PROGRESS</span>
                <span>
                  {user?.xp || 0} / {user?.xpMax || 100}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full transition-all duration-500"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>

            {/* HP Bar */}
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1.5">
                <span className="font-semibold text-slate-300">VITAL HP</span>
                <span className={hp.current <= 30 ? 'text-rose-400 font-bold' : ''}>
                  {hp.current} / {hp.max}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    hp.current <= 30
                      ? 'bg-rose-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${hpPct}%` }}
                />
              </div>
            </div>

            {/* Gold & Upgrade trigger */}
            <div className="flex items-center justify-between pt-1 font-mono text-xs">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                <Coins className="w-3.5 h-3.5" />
                <span>{user?.gold || 0} G</span>
              </div>

              {isFree && (
                <button
                  onClick={() =>
                    onOpenUpgradeModal(`Contact ${APP_CONTACT.phoneFormatted} or ${APP_CONTACT.email} for Ksh ${APP_CONTACT.priceKes}`)
                  }
                  className="text-[10px] text-amber-400 hover:text-amber-300 uppercase font-bold flex items-center gap-1 hover:underline"
                >
                  <Crown className="w-3 h-3 text-amber-400" />
                  <span>Paid (Ksh {APP_CONTACT.priceKes})</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
