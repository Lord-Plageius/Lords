import React, { useState, useEffect } from 'react';
import {
  Shield,
  Sparkles,
  Swords,
  CheckCircle2,
  Clock,
  Zap,
  AlertCircle,
  ShoppingBag,
  ArrowRight,
  Flame,
  BookOpen,
  RotateCcw,
  Target,
  Calendar,
  Phone,
  Mail,
  Award,
  Coins,
  ShieldAlert,
  Skull,
  Crosshair,
  Trophy,
} from 'lucide-react';
import { UserProfile, isFreeUser, isPaidUser, APP_CONTACT } from '../types';
import { MiniBossEncounterModal } from './MiniBossEncounterModal';

interface DashboardProps {
  user: UserProfile | null;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
  onNavigate: (section: string) => void;
  onOpenUpgradeModal: (reason?: string) => void;
  onOpenCheckInModal?: () => void;
  onOpenOnboardingModal?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  user,
  onUpdateUser,
  onNavigate,
  onOpenUpgradeModal,
  onOpenCheckInModal,
  onOpenOnboardingModal,
}) => {
  const isFree = isFreeUser(user);
  const isPaid = isPaidUser(user);
  const todayKey = new Date().toDateString();

  const handleToggleHabit = (habitId: string) => {
    if (!user) return;
    const habits = user.habits || [];
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;

    const isDoneToday = habit.doneDate === todayKey;
    let updatedHabits;
    let xpDelta = 0;
    let goldDelta = 0;

    if (isDoneToday) {
      // Undo
      updatedHabits = habits.map((h) =>
        h.id === habitId ? { ...h, doneDate: null, streak: Math.max(0, h.streak - 1) } : h
      );
      xpDelta = -habit.xp;
      goldDelta = -habit.gold;
    } else {
      // Complete
      const yesterday = new Date(Date.now() - 864e5).toDateString();
      const newStreak = habit.doneDate === yesterday ? habit.streak + 1 : 1;
      updatedHabits = habits.map((h) =>
        h.id === habitId ? { ...h, doneDate: todayKey, streak: newStreak } : h
      );
      xpDelta = habit.xp;
      goldDelta = habit.gold;
    }

    let newXp = Math.max(0, user.xp + xpDelta);
    let newLevel = user.level;
    while (newXp >= user.xpMax) {
      newXp -= user.xpMax;
      newLevel += 1;
    }

    onUpdateUser({
      habits: updatedHabits,
      xp: newXp,
      level: newLevel,
      gold: Math.max(0, user.gold + goldDelta),
    });
  };

  const doneHabitsCount = (user?.habits || []).filter((h) => h.doneDate === todayKey).length;
  const totalHabitsCount = user?.habits?.length || 0;
  const doneQuestsCount = (user?.quests || []).filter((q) => q.done).length;
  const activeQuestsCount = (user?.quests || []).filter((q) => !q.done).length;
  const doneRoutineCount = (user?.routine || []).filter((r) => r.done).length;
  const isCheckedInToday = user?.lastCheckInDate === todayKey;

  // Daily Productivity Milestone Energy calculation (Target: 100 Energy)
  // Habits = 25 pts each
  // Quests = 30 pts each
  // Daily Check-In = 20 pts
  // Routine = 10 pts each
  const productivityScore =
    (doneHabitsCount * 25) +
    (doneQuestsCount * 30) +
    (isCheckedInToday ? 20 : 0) +
    (doneRoutineCount * 10);

  const milestoneTarget = 100;
  const milestonePercent = Math.min(100, Math.round((productivityScore / milestoneTarget) * 100));
  const isMilestoneReached = productivityScore >= milestoneTarget;
  const isMiniBossClearedToday = user?.dailyMiniBossDefeatedDate === todayKey;

  const [miniBossModalOpen, setMiniBossModalOpen] = useState(false);
  const [hasPromptedToday, setHasPromptedToday] = useState(false);

  // Automatically prompt mini-boss encounter when milestone is achieved for the first time today
  useEffect(() => {
    if (isMilestoneReached && !isMiniBossClearedToday && !hasPromptedToday) {
      setMiniBossModalOpen(true);
      setHasPromptedToday(true);
    }
  }, [isMilestoneReached, isMiniBossClearedToday, hasPromptedToday]);

  const handleMiniBossVictory = (rewardGold: number, rewardXp: number) => {
    if (!user) return;
    const newGold = (user.gold || 0) + rewardGold;
    let newXp = (user.xp || 0) + rewardXp;
    let newLevel = user.level || 1;
    while (newXp >= (user.xpMax || 100)) {
      newXp -= (user.xpMax || 100);
      newLevel += 1;
    }

    onUpdateUser({
      gold: newGold,
      xp: newXp,
      level: newLevel,
      dailyMiniBossDefeatedDate: todayKey,
      totalMiniBossesDefeated: (user.totalMiniBossesDefeated || 0) + 1,
    });
  };

  // Calculate 30-day skill cycle days remaining
  const cycleStarted = user?.skillsCycleStartedAt ? new Date(user.skillsCycleStartedAt).getTime() : Date.now();
  const msElapsed = Date.now() - cycleStarted;
  const daysElapsed = Math.floor(msElapsed / (1000 * 60 * 60 * 24));
  const daysRemainingInCycle = Math.max(1, 30 - (daysElapsed % 30));

  const targetSkills = user?.targetSkills && user.targetSkills.length > 0
    ? user.targetSkills
    : (user?.currentLearning ? [user.currentLearning] : ['Core Discipline Track']);

  return (
    <div className="space-y-3.5 sm:space-y-5 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <span className="system-tag text-[10px] sm:text-xs">Hunter Headquarters</span>
          <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight mt-0.5 sm:mt-1">
            System Dashboard
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
            Live mission overview, 30-day skill codex, daily check-in streak, and hunter status.
          </p>
        </div>

        {/* Daily Check-In Quick Trigger */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenCheckInModal}
            className={`py-2 px-3.5 sm:py-2.5 sm:px-4 rounded-xl font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-2 border transition-all ${
              isCheckedInToday
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-400 shadow-lg shadow-indigo-600/30 animate-pulse'
            }`}
          >
            <Flame className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isCheckedInToday ? 'text-amber-400' : 'text-amber-300'}`} />
            <span>
              {isCheckedInToday
                ? `Streak: ${user?.loginStreak || 1}d (Checked In)`
                : `Claim Daily Bonus (+XP)`}
            </span>
          </button>
        </div>
      </div>

      {/* Free Version Info Banner */}
      {isFree && (
        <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-indigo-950/40 via-slate-900/90 to-slate-900/90 border border-indigo-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 shadow-xl shadow-indigo-950/20">
          <div className="flex items-start gap-2.5 sm:gap-3.5">
            <div className="p-2 rounded-lg sm:rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-[11px] sm:text-xs font-bold text-amber-400 uppercase tracking-wide">
                  Free Version Active
                </span>
                <span className="text-[10px] sm:text-[11px] font-mono text-slate-400">
                  (Boss battles locked & limited shop)
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 sm:mt-1">
                To unlock the full version (all fields open), contact{' '}
                <strong className="text-white">{APP_CONTACT.phoneFormatted}</strong> or email{' '}
                <strong className="text-white">{APP_CONTACT.email}</strong> to pay{' '}
                <strong className="text-amber-400">Ksh {APP_CONTACT.priceKes}</strong>. You'll receive
                the download for the app directly in your email.
              </p>
            </div>
          </div>

          <button
            onClick={() =>
              onOpenUpgradeModal(`Contact ${APP_CONTACT.phoneFormatted} or ${APP_CONTACT.email} to unlock all fields for Ksh ${APP_CONTACT.priceKes}.`)
            }
            className="w-full sm:w-auto shrink-0 py-2 px-3.5 sm:py-2.5 sm:px-4 rounded-lg sm:rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-950/40 transition-colors"
          >
            <span>Unlock Paid Version (Ksh {APP_CONTACT.priceKes})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Stat Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <div className="system-panel p-3 sm:p-3.5">
          <span className="font-mono text-[9px] sm:text-[10px] text-slate-400 uppercase tracking-wider block">
            VITAL HP
          </span>
          <div className="font-mono text-lg sm:text-xl font-bold text-white mt-0.5">
            {user?.hp?.current || 100}{' '}
            <span className="text-[11px] text-slate-500 font-normal">/ {user?.hp?.max || 100}</span>
          </div>
        </div>

        <div className="system-panel p-3 sm:p-3.5">
          <span className="font-mono text-[9px] sm:text-[10px] text-slate-400 uppercase tracking-wider block">
            LOGIN STREAK
          </span>
          <div className="font-mono text-lg sm:text-xl font-bold text-amber-400 mt-0.5 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>{user?.loginStreak || 1} Day{user?.loginStreak === 1 ? '' : 's'}</span>
          </div>
        </div>

        <div className="system-panel p-3 sm:p-3.5">
          <span className="font-mono text-[9px] sm:text-[10px] text-slate-400 uppercase tracking-wider block">
            ACTIVE QUESTS
          </span>
          <div className="font-mono text-lg sm:text-xl font-bold text-white mt-0.5">
            {activeQuestsCount}
          </div>
        </div>

        <div className="system-panel gold p-3 sm:p-3.5">
          <span className="font-mono text-[9px] sm:text-[10px] text-amber-400 uppercase tracking-wider block">
            TREASURY GOLD
          </span>
          <div className="font-mono text-lg sm:text-xl font-bold text-amber-400 mt-0.5">
            {user?.gold || 0} G
          </div>
        </div>
      </div>

      {/* Daily Productivity Milestone & Red Gate Radar */}
      <div
        className={`system-panel p-3.5 sm:p-5 transition-all duration-300 ${
          isMilestoneReached && !isMiniBossClearedToday
            ? 'border-red-500/60 bg-gradient-to-r from-red-950/40 via-slate-900/90 to-red-950/20 shadow-xl shadow-red-950/30 ring-1 ring-red-500/30'
            : isMiniBossClearedToday
            ? 'border-emerald-500/40 bg-gradient-to-r from-emerald-950/30 via-slate-900/90 to-slate-900/90'
            : 'border-amber-500/30 bg-gradient-to-r from-slate-900/95 via-slate-900/90 to-amber-950/20'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`font-mono text-[9px] sm:text-[10px] uppercase font-black px-2 py-0.5 rounded border ${
                  isMilestoneReached && !isMiniBossClearedToday
                    ? 'bg-red-950 text-red-400 border-red-500/60 animate-pulse'
                    : isMiniBossClearedToday
                    ? 'bg-emerald-950 text-emerald-400 border-emerald-500/50'
                    : 'bg-amber-950 text-amber-400 border-amber-500/50'
                }`}
              >
                {isMilestoneReached && !isMiniBossClearedToday
                  ? '🚨 RED GATE BREACH ACTIVE'
                  : isMiniBossClearedToday
                  ? '🛡️ DUNGEON GATE SECURED'
                  : '⚡ DAILY PRODUCTIVITY MILESTONE'}
              </span>

              <span className="text-[10px] sm:text-[11px] font-mono text-amber-400 flex items-center gap-1 font-bold">
                <Coins className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> Bonus Gold: +150 to +250 G
              </span>
            </div>

            <h3 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2">
              {isMilestoneReached && !isMiniBossClearedToday
                ? 'Dimensional Mini-Boss Emergence Detected!'
                : isMiniBossClearedToday
                ? 'Daily Productivity Gate Vanquished'
                : 'Awaken the Daily Dungeon Mini-Boss Encounter'}
            </h3>

            <p className="text-[11px] sm:text-xs text-slate-300 max-w-2xl">
              {isMilestoneReached && !isMiniBossClearedToday
                ? 'You have reached 100% daily productivity energy! A dimensional rift has opened with an elite mini-boss. Slay the warden to claim substantial bonus gold.'
                : isMiniBossClearedToday
                ? `You vanquished today's mini-boss warden and secured the bonus gold bounty. (Total defeated: ${user?.totalMiniBossesDefeated || 1})`
                : 'Reach 100 Productivity Energy by completing daily habits, check-ins, or quests to trigger the dimensional mini-boss encounter.'}
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setMiniBossModalOpen(true)}
              className={`py-2 px-3.5 sm:py-2.5 sm:px-5 rounded-lg sm:rounded-xl font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                isMilestoneReached && !isMiniBossClearedToday
                  ? 'bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white shadow-red-950/60 ring-2 ring-red-400/50 animate-pulse'
                  : isMiniBossClearedToday
                  ? 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/40'
                  : 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-black shadow-amber-950/30'
              }`}
            >
              <Swords className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>
                {isMilestoneReached && !isMiniBossClearedToday
                  ? 'Engage Mini-Boss (+Gold)'
                  : isMiniBossClearedToday
                  ? 'Re-Challenge / Practice'
                  : 'Preview Mini-Boss'}
              </span>
            </button>

            <span className="text-[9px] sm:text-[10px] font-mono text-slate-400">
              {isMiniBossClearedToday ? 'Status: Reward Collected' : 'Status: Bonus Gold Available'}
            </span>
          </div>
        </div>

        {/* Milestone Energy Progress Bar */}
        <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-slate-800/80 space-y-1.5 sm:space-y-2">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-mono">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
              Productivity Energy Accumulation:
            </span>
            <span className="text-white font-bold">
              {productivityScore} / {milestoneTarget} Energy ({milestonePercent}%)
            </span>
          </div>

          <div className="h-2 sm:h-2.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                milestonePercent >= 100
                  ? 'bg-gradient-to-r from-red-500 via-amber-400 to-emerald-400 animate-pulse'
                  : 'bg-gradient-to-r from-indigo-500 to-amber-400'
              }`}
              style={{ width: `${milestonePercent}%` }}
            />
          </div>

          {/* Breakdown Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 pt-1">
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[10px] font-mono flex items-center justify-between">
              <span className="text-slate-400">Daily Check-In</span>
              <span className={isCheckedInToday ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                {isCheckedInToday ? '+20 ⚡' : '0/20 ⚡'}
              </span>
            </div>

            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[10px] font-mono flex items-center justify-between">
              <span className="text-slate-400">Habits Logged</span>
              <span className={doneHabitsCount > 0 ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                +{doneHabitsCount * 25} ⚡ ({doneHabitsCount})
              </span>
            </div>

            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[10px] font-mono flex items-center justify-between">
              <span className="text-slate-400">Quests Cleared</span>
              <span className={doneQuestsCount > 0 ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                +{doneQuestsCount * 30} ⚡ ({doneQuestsCount})
              </span>
            </div>

            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[10px] font-mono flex items-center justify-between">
              <span className="text-slate-400">Routine Actions</span>
              <span className={doneRoutineCount > 0 ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                +{doneRoutineCount * 10} ⚡ ({doneRoutineCount})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 30-Day Skill Focus Cycle & Current Learning Card */}
      <div className="system-panel p-3.5 sm:p-5 border-indigo-500/30 bg-gradient-to-r from-slate-900/95 via-slate-900/90 to-indigo-950/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="system-tag text-[10px] sm:text-xs">30-Day Hunter Codex</span>
              <span className="text-[9px] sm:text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300">
                ⏳ {daysRemainingInCycle} Days Remaining
              </span>
            </div>
            <h3 className="font-display text-base sm:text-lg font-bold text-white mt-0.5">
              Active Focus & Learning Disciplines
            </h3>
          </div>

          {onOpenOnboardingModal && (
            <button
              onClick={onOpenOnboardingModal}
              className="py-1 px-2.5 sm:py-1.5 sm:px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[11px] sm:text-xs font-mono flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Modify 30-Day Skills</span>
            </button>
          )}
        </div>

        {user?.currentLearning && (
          <div className="p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-slate-950/70 border border-slate-800/80 mb-3 flex items-start gap-2 sm:gap-2.5">
            <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="text-slate-400 font-mono block text-[9px] sm:text-[10px] uppercase">
                Current Study / Work Domain:
              </span>
              <span className="text-slate-200 font-semibold">{user.currentLearning}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5">
          {targetSkills.map((skill, idx) => (
            <div
              key={idx}
              className="p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2.5 sm:gap-3 hover:border-indigo-500/40 transition-colors"
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-mono font-bold text-xs shrink-0">
                0{idx + 1}
              </div>
              <div className="min-w-0">
                <span className="text-[9px] sm:text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                  Skill Focus {idx + 1}
                </span>
                <span className="font-semibold text-xs text-white truncate block">{skill}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4 md:gap-5">
        {/* Quick Log Habits */}
        <div className="system-panel p-3.5 sm:p-4 md:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-indigo-400" />
              <h3 className="font-display text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                Quick Log Habits
              </h3>
            </div>
            <button
              onClick={() => onNavigate('habits')}
              className="text-[10px] sm:text-[11px] font-mono text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              View all →
            </button>
          </div>

          <div className="space-y-1.5 sm:space-y-2">
            {(!user?.habits || user.habits.length === 0) && (
              <p className="text-xs text-slate-500 font-mono py-2">No habits configured yet.</p>
            )}

            {user?.habits?.map((habit) => {
              const isDone = habit.doneDate === todayKey;
              return (
                <div
                  key={habit.id}
                  className={`flex items-center justify-between p-2.5 sm:p-3 rounded-lg sm:rounded-xl transition-all ${
                    isDone
                      ? 'bg-slate-900/40 border border-slate-800 text-slate-500'
                      : 'bg-slate-900/80 border border-slate-800/80 text-white hover:border-indigo-500/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <button
                      onClick={() => handleToggleHabit(habit.id)}
                      className={`w-5 h-5 rounded-md sm:rounded-lg flex items-center justify-center transition-all ${
                        isDone
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-700 hover:border-indigo-400 bg-slate-950'
                      }`}
                    >
                      {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </button>
                    <span className={`text-xs ${isDone ? 'line-through opacity-70' : 'font-medium'}`}>
                      {habit.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[10px] sm:text-[11px]">
                    <span className="text-amber-400">🔥 {habit.streak}d</span>
                    <span className="text-indigo-400">+{habit.xp}xp</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Feature Shortcuts & System Action */}
        <div className="space-y-3 sm:space-y-4">
          <div className="system-panel p-3.5 sm:p-4 md:p-5">
            <span className="system-tag text-[10px] sm:text-xs">System Direct Action</span>
            <h3 className="font-display text-sm sm:text-base font-bold text-white mt-1.5">
              Active Missions & Focus
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 mb-3">
              Begin a 25-minute Pomodoro study block or review your daily quests.
            </p>

            <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
              <button
                onClick={() => onNavigate('focus')}
                className="p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/60 text-left transition-all group"
              >
                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="font-display text-xs font-bold text-white block">Focus Timer</span>
                <span className="text-[9px] sm:text-[10px] text-slate-400">25m timer + ambient</span>
              </button>

              <button
                onClick={() => onNavigate('quests')}
                className="p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/60 text-left transition-all group"
              >
                <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="font-display text-xs font-bold text-white block">Daily Quests</span>
                <span className="text-[9px] sm:text-[10px] text-slate-400">{activeQuestsCount} pending</span>
              </button>

              <button
                onClick={() => onNavigate('boss')}
                className="p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-slate-900/80 border border-slate-800 hover:border-rose-500/60 text-left transition-all group"
              >
                <Swords className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="font-display text-xs font-bold text-white block">Boss Battles</span>
                <span className="text-[9px] sm:text-[10px] text-rose-300">
                  {isFree ? '🔒 Paid Required' : 'Multi-month goals'}
                </span>
              </button>

              <button
                onClick={() => onNavigate('shop')}
                className="p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/60 text-left transition-all group"
              >
                <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="font-display text-xs font-bold text-white block">Rest Shop</span>
                <span className="text-[9px] sm:text-[10px] text-slate-400">{user?.gold || 0} Gold ready</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Productivity Mini-Boss Encounter Modal */}
      <MiniBossEncounterModal
        isOpen={miniBossModalOpen}
        onClose={() => setMiniBossModalOpen(false)}
        user={user}
        productivityScore={productivityScore}
        onVictory={handleMiniBossVictory}
      />
    </div>
  );
};
