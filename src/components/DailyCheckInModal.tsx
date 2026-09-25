import React, { useState } from 'react';
import { Sparkles, Flame, CheckCircle2, Trophy, ArrowRight, Zap, Coins, Shield, Calendar, Award } from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile } from '../types';
import { sound } from '../utils/soundEffects';

interface DailyCheckInModalProps {
  isOpen: boolean;
  user: UserProfile | null;
  onClaim: (updates: Partial<UserProfile>) => void;
  onClose: () => void;
}

const SEVEN_DAY_REWARDS = [
  { day: 1, xp: 25, gold: 5, label: 'Day 1 Bonus' },
  { day: 2, xp: 30, gold: 5, label: 'Day 2 Bonus' },
  { day: 3, xp: 35, gold: 10, label: 'Day 3 Bonus' },
  { day: 4, xp: 40, gold: 10, label: 'Day 4 Bonus' },
  { day: 5, xp: 50, gold: 15, label: 'Day 5 Surge' },
  { day: 6, xp: 60, gold: 15, label: 'Day 6 Surge' },
  { day: 7, xp: 100, gold: 30, label: '7-Day Grand Trial' },
];

const DAILY_SYSTEM_MESSAGES = [
  "Protocol Awakened. Consistency is the only catalyst that turns an E-Rank hunter into a Monarch.",
  "System Notice: Your neural willpower has registered today's presence. Execute all routine protocols.",
  "The gate has opened for today. Eliminate procrastination and claim the day's XP.",
  "Arise. Discipline does not negotiate with fatigue. Complete your daily missions.",
  "System Calibration Complete: Every logged day compounds your real-world power stats.",
];

export const DailyCheckInModal: React.FC<DailyCheckInModalProps> = ({
  isOpen,
  user,
  onClaim,
  onClose,
}) => {
  const [claimed, setClaimed] = useState(false);

  if (!isOpen || !user) return null;

  const todayKey = new Date().toDateString();
  const yesterdayKey = new Date(Date.now() - 864e5).toDateString();
  const alreadyCheckedInToday = user.lastCheckInDate === todayKey;
  const missedDay = Boolean(
    user.lastCheckInDate &&
    user.lastCheckInDate !== todayKey &&
    user.lastCheckInDate !== yesterdayKey
  );

  // Calculate projected streak: strictly day-to-day, resets to 1 if missed even a single day
  let currentStreak = user.loginStreak || 1;
  if (!alreadyCheckedInToday) {
    if (user.lastCheckInDate === yesterdayKey) {
      currentStreak = (user.loginStreak || 0) + 1;
    } else {
      currentStreak = 1; // reset streak if missed a day or first check-in
    }
  }

  // Day in the 7-day cycle (1 to 7)
  const cycleDay = ((currentStreak - 1) % 7) + 1;
  const todayReward = SEVEN_DAY_REWARDS.find((r) => r.day === cycleDay) || SEVEN_DAY_REWARDS[0];

  // Daily system quote based on day of month
  const quoteIndex = new Date().getDate() % DAILY_SYSTEM_MESSAGES.length;
  const quote = DAILY_SYSTEM_MESSAGES[quoteIndex];

  const handleClaim = () => {
    if (alreadyCheckedInToday && claimed) {
      onClose();
      return;
    }

    sound.play('checkIn');

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#6366f1', '#f59e0b', '#10b981'],
    });

    let newXp = (user.xp || 0) + todayReward.xp;
    let newLevel = user.level || 1;
    let xpMax = user.xpMax || 100;

    while (newXp >= xpMax) {
      newXp -= xpMax;
      newLevel += 1;
    }

    const updates: Partial<UserProfile> = {
      loginStreak: currentStreak,
      lastCheckInDate: todayKey,
      totalCheckIns: (user.totalCheckIns || 0) + (alreadyCheckedInToday ? 0 : 1),
      xp: newXp,
      level: newLevel,
      gold: (user.gold || 0) + todayReward.gold,
      bestStreak: Math.max(user.bestStreak || 0, currentStreak),
    };

    setClaimed(true);
    onClaim(updates);

    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadein">
      <div className="system-panel w-full max-w-lg p-6 sm:p-8 text-white relative shadow-2xl border-indigo-500/40">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white text-xs font-mono p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          ✕ CLOSE
        </button>

        {/* Header Sigil */}
        <div className="text-center mb-5">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-indigo-600/20 to-amber-500/20 border border-indigo-500/40 mb-3 shadow-lg shadow-indigo-500/20 relative">
            <Flame className="w-8 h-8 text-amber-400 animate-pulse" />
            <div className="absolute -top-1.5 -right-1.5 px-2 py-0.5 rounded-full bg-indigo-600 text-[10px] font-mono font-bold text-white border border-indigo-400">
              +{todayReward.xp} XP
            </div>
          </div>

          <span className="system-tag block text-xs tracking-widest uppercase mx-auto">
            Daily Hunter Check-In // Protocol
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1.5">
            {alreadyCheckedInToday ? 'Daily Protocol Logged' : 'Daily Login Reward Ready'}
          </h2>
          <p className="text-xs text-slate-300 mt-2 max-w-sm mx-auto leading-relaxed italic">
            "{quote}"
          </p>
        </div>

        {missedDay && (
          <div className="mb-4 p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center gap-2 text-rose-300 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-rose-400 shrink-0 animate-ping" />
            <span>Streak Reset: Missed yesterday's check-in. The System restarted your streak at Day 1.</span>
          </div>
        )}

        {/* Current Streak & Stats Highlight */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
              Login Streak
            </span>
            <div className="font-mono text-lg font-bold text-amber-400 mt-0.5 flex items-center justify-center gap-1">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>{currentStreak} Day{currentStreak === 1 ? '' : 's'}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
              Daily Bonus
            </span>
            <div className="font-mono text-lg font-bold text-indigo-400 mt-0.5 flex items-center justify-center gap-1">
              <Zap className="w-4 h-4 text-indigo-400" />
              <span>+{todayReward.xp} XP</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
              Gold Reward
            </span>
            <div className="font-mono text-lg font-bold text-amber-400 mt-0.5 flex items-center justify-center gap-1">
              <Coins className="w-4 h-4 text-amber-400" />
              <span>+{todayReward.gold} G</span>
            </div>
          </div>
        </div>

        {/* 7-Day Reward Track */}
        <div className="mb-5">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-bold text-slate-200">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              7-Day Progression Track
            </span>
            <span className="text-[11px] text-indigo-400">Day {cycleDay} of 7</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {SEVEN_DAY_REWARDS.map((rew) => {
              const isPast = rew.day < cycleDay;
              const isToday = rew.day === cycleDay;
              const isFuture = rew.day > cycleDay;

              return (
                <div
                  key={rew.day}
                  className={`p-2 rounded-xl text-center border flex flex-col items-center justify-between transition-all ${
                    isToday
                      ? 'bg-indigo-600/25 border-indigo-400 shadow-md shadow-indigo-600/30 scale-105 ring-1 ring-indigo-400'
                      : isPast
                      ? 'bg-slate-900/60 border-emerald-500/40 text-emerald-400'
                      : 'bg-slate-900/40 border-slate-800/80 text-slate-500'
                  }`}
                >
                  <span className="text-[10px] font-mono uppercase font-bold">
                    D{rew.day}
                  </span>

                  <div className="my-1">
                    {isPast ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : rew.day === 7 ? (
                      <Award className={`w-4 h-4 ${isToday ? 'text-amber-400' : 'text-slate-500'}`} />
                    ) : (
                      <Zap className={`w-3.5 h-3.5 ${isToday ? 'text-indigo-400' : 'text-slate-600'}`} />
                    )}
                  </div>

                  <span
                    className={`text-[9px] font-mono font-bold ${
                      isToday
                        ? 'text-amber-300'
                        : isPast
                        ? 'text-emerald-400'
                        : 'text-slate-400'
                    }`}
                  >
                    +{rew.xp}xp
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Claim Action Button */}
        <div>
          <button
            onClick={handleClaim}
            disabled={claimed}
            className={`w-full py-3.5 px-4 rounded-xl font-mono text-xs font-bold uppercase tracking-wider text-white flex items-center justify-center gap-2 shadow-lg transition-all ${
              claimed
                ? 'bg-emerald-600 shadow-emerald-950/60'
                : 'bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 shadow-indigo-950/80 hover:scale-[1.01]'
            }`}
          >
            {claimed ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Rewards Claimed & Progress Saved!</span>
              </>
            ) : alreadyCheckedInToday ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Checked In Today — Keep Grinding!</span>
              </>
            ) : (
              <>
                <Flame className="w-4 h-4 text-amber-400" />
                <span>Claim Daily Streak Bonus (+{todayReward.xp} XP)</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
