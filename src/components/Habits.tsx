import React, { useState } from 'react';
import {
  Flame,
  Plus,
  CheckCircle2,
  Trash2,
  Award,
  Zap,
  Sparkles,
  Lock,
  ShieldAlert,
  ChevronRight,
  Info,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  UserProfile,
  Habit,
  StatKey,
  HunterRank,
  getRankFromLevel,
  isRankUnlocked,
  getRankFloorLevel,
  getRankDetails,
  RANK_ORDER,
} from '../types';
import { ART_ASSETS } from '../data/artAssets';
import { AntiCheat } from '../utils/antiCheat';
import { sound } from '../utils/soundEffects';

interface HabitsProps {
  user: UserProfile | null;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
}

const STATS_MAP: Record<StatKey, { label: string; icon: string }> = {
  attack: { label: 'Attack', icon: '💪' },
  intelligence: { label: 'Intelligence', icon: '🧠' },
  willpower: { label: 'Willpower', icon: '🔥' },
  charisma: { label: 'Charisma', icon: '✨' },
  balance: { label: 'Balance', icon: '🌙' },
};

const HABIT_RANK_REWARDS: Record<HunterRank, { xp: number; gold: number; title: string }> = {
  E: { xp: 8, gold: 2, title: 'Novice Habit' },
  D: { xp: 18, gold: 4, title: 'Awakened Habit' },
  C: { xp: 35, gold: 8, title: 'Veteran Habit' },
  B: { xp: 60, gold: 14, title: 'Raid Master Habit' },
  A: { xp: 95, gold: 22, title: 'National Defender Habit' },
  S: { xp: 160, gold: 38, title: 'Monarch Supreme Habit' },
};

function getHabitArtwork(habit: Habit): string {
  if (habit.image) return habit.image;
  const lower = (habit.name + ' ' + (habit.category || '')).toLowerCase();
  if (
    lower.includes('pushup') ||
    lower.includes('workout') ||
    lower.includes('gym') ||
    lower.includes('run') ||
    lower.includes('lift') ||
    lower.includes('attack') ||
    lower.includes('physical') ||
    lower.includes('sprint')
  ) {
    return ART_ASSETS.habits.calisthenics;
  }
  if (
    lower.includes('study') ||
    lower.includes('read') ||
    lower.includes('code') ||
    lower.includes('learn') ||
    lower.includes('intel') ||
    lower.includes('notes') ||
    lower.includes('book')
  ) {
    return ART_ASSETS.habits.studyCodex;
  }
  if (
    lower.includes('sleep') ||
    lower.includes('bed') ||
    lower.includes('night') ||
    lower.includes('rest') ||
    lower.includes('recovery')
  ) {
    return ART_ASSETS.habits.sleepProtocol;
  }
  if (
    lower.includes('water') ||
    lower.includes('diet') ||
    lower.includes('fast') ||
    lower.includes('eat') ||
    lower.includes('meal') ||
    lower.includes('nutrition')
  ) {
    return ART_ASSETS.habits.nutrition;
  }
  if (
    lower.includes('mind') ||
    lower.includes('meditat') ||
    lower.includes('focus') ||
    lower.includes('breath') ||
    lower.includes('willpower') ||
    lower.includes('dopamine')
  ) {
    return ART_ASSETS.habits.meditation;
  }
  return ART_ASSETS.habits.morningRitual;
}

export const Habits: React.FC<HabitsProps> = ({ user, onUpdateUser }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Discipline');
  const [stat, setStat] = useState<StatKey>('intelligence');
  const [habitRank, setHabitRank] = useState<HunterRank>('E');
  const [artChoice, setArtChoice] = useState<string>('morningRitual');
  const [filterRank, setFilterRank] = useState<string>('ALL');
  const [rankLockWarning, setRankLockWarning] = useState<{
    habitName: string;
    requiredRank: HunterRank;
    minLevel: number;
  } | null>(null);

  const todayKey = new Date().toDateString();
  const userRank: HunterRank = user?.difficulty || getRankFromLevel(user?.level || 1);

  const handleToggleHabit = (habitId: string) => {
    if (!user) return;
    const habits = user.habits || [];
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;

    const requiredRank = habit.rank || 'E';
    const unlocked = isRankUnlocked(userRank, requiredRank);

    // Strict rank gate enforcement: Hunters cannot complete upper ranked habits
    if (!unlocked) {
      sound.play('glitchBuzz');
      setRankLockWarning({
        habitName: habit.name,
        requiredRank,
        minLevel: getRankFloorLevel(requiredRank),
      });
      return;
    }

    const isDoneToday = habit.doneDate === todayKey;
    let updatedHabits;
    let xpDelta = 0;
    let goldDelta = 0;

    if (isDoneToday) {
      sound.play('uiClick');
      updatedHabits = habits.map((h) =>
        h.id === habitId ? { ...h, doneDate: null, streak: Math.max(0, h.streak - 1) } : h
      );
      xpDelta = -habit.xp;
      goldDelta = -habit.gold;
    } else {
      const validation = AntiCheat.validateAction('HABIT_COMPLETE', habit.xp, habit.gold);
      if (!validation.allowed) {
        sound.play('glitchBuzz');
        alert(validation.reason || 'System Integrity Shield: Action blocked.');
        return;
      }

      sound.play('questComplete');
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.75 },
        colors: ['#6366f1', '#10b981', '#f59e0b', '#ef4444'],
      });

      const yesterday = new Date(Date.now() - 864e5).toDateString();
      const newStreak = habit.doneDate === yesterday ? habit.streak + 1 : 1;
      updatedHabits = habits.map((h) =>
        h.id === habitId ? { ...h, doneDate: todayKey, streak: newStreak } : h
      );
      xpDelta = habit.xp;
      goldDelta = habit.gold;
    }

    // Stat progress
    const updatedStats = { ...user.stats };
    if (habit.stat && updatedStats[habit.stat]) {
      const st = updatedStats[habit.stat];
      let newStatXp = Math.max(0, st.xp + xpDelta);
      let newStatLevel = st.level;
      while (newStatXp >= st.xpMax) {
        newStatXp -= st.xpMax;
        newStatLevel += 1;
      }
      updatedStats[habit.stat] = { ...st, xp: newStatXp, level: newStatLevel };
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
      stats: updatedStats,
      bestStreak: Math.max(
        user.bestStreak || 0,
        ...updatedHabits.map((h) => h.streak)
      ),
    });
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !name.trim()) return;

    sound.play('uiClick');
    const rewardInfo = HABIT_RANK_REWARDS[habitRank] || HABIT_RANK_REWARDS.E;
    const selectedArt = (ART_ASSETS.habits as any)[artChoice] || ART_ASSETS.habits.morningRitual;

    const newHabit: Habit = {
      id: 'h_' + Date.now(),
      name: name.trim(),
      category: category.trim() || 'General',
      stat,
      rank: habitRank,
      xp: rewardInfo.xp,
      gold: rewardInfo.gold,
      streak: 0,
      doneDate: null,
      image: selectedArt,
    };

    onUpdateUser({
      habits: [...(user.habits || []), newHabit],
    });
    setName('');
  };

  const handleDeleteHabit = (id: string) => {
    if (!user) return;
    sound.play('uiClick');
    onUpdateUser({
      habits: (user.habits || []).filter((h) => h.id !== id),
    });
  };

  const allHabits = user?.habits || [];
  const filteredHabits = allHabits.filter((h) => {
    const r = h.rank || 'E';
    if (filterRank === 'ALL') return true;
    if (filterRank === 'UNLOCKED') return isRankUnlocked(userRank, r);
    return r === filterRank;
  });

  const doneCount = allHabits.filter((h) => h.doneDate === todayKey).length;
  const totalCount = allHabits.length;

  return (
    <div className="space-y-4 sm:space-y-5 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0 shadow-lg shadow-orange-500/10">
            <Flame className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2 tracking-tight">
              <span>Habit Grimoire & Rank Progression</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              Habits are strictly gated by Hunter Rank (E → S). Complete current rank habits to ascend and unlock higher tiers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 p-2 px-3 sm:px-3.5 rounded-xl bg-slate-900/90 border border-slate-800 font-mono text-xs shadow-sm self-start sm:self-auto">
          <span className="text-slate-400">Rank:</span>
          <span className="text-amber-400 font-black px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-500/40">
            {userRank}
          </span>
          <span className="border-l border-slate-800 pl-2.5 text-emerald-400 font-bold">
            {doneCount}/{totalCount} Done
          </span>
        </div>
      </div>

      {/* Rank Progression Step Pathway Banner */}
      <div className="system-panel p-3.5 sm:p-4 md:p-5 border-indigo-500/30 bg-gradient-to-r from-slate-900 via-slate-900/95 to-indigo-950/30">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-400" />
            <span>Rank Habit Clearance Hierarchy</span>
          </span>
          <span className="text-[9px] sm:text-[10px] font-mono text-slate-400">
            Min. Level per Rank
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2">
          {RANK_ORDER.map((r) => {
            const unlocked = isRankUnlocked(userRank, r);
            const isCurrent = userRank === r;
            const minLevel = getRankFloorLevel(r);

            return (
              <div
                key={r}
                className={`p-2 sm:p-2.5 rounded-xl border text-center transition-all ${
                  isCurrent
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-md shadow-amber-950/40 ring-1 ring-amber-400/50'
                    : unlocked
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                    : 'bg-slate-950/60 border-slate-800 text-slate-500'
                }`}
              >
                <div className="flex items-center justify-center gap-1">
                  {!unlocked ? (
                    <Lock className="w-3 h-3 text-slate-500" />
                  ) : isCurrent ? (
                    <Zap className="w-3 h-3 text-amber-400" />
                  ) : (
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  )}
                  <span className="font-mono text-xs font-black">Rank {r}</span>
                </div>
                <span className="text-[10px] font-mono block mt-0.5 opacity-80">
                  {unlocked ? (isCurrent ? 'Active Rank' : 'Unlocked') : `Req. Lv ${minLevel}`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 max-w-full">
          {['ALL', 'UNLOCKED', ...RANK_ORDER].map((tab) => (
            <button
              key={tab}
              onClick={() => {
                sound.play('uiClick');
                setFilterRank(tab);
              }}
              className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold transition-all shrink-0 ${
                filterRank === tab
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/50'
                  : 'bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {tab === 'ALL' ? 'All Habits' : tab === 'UNLOCKED' ? '🔓 Unlocked Only' : `Rank ${tab}`}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono text-slate-400">
          Showing {filteredHabits.length} of {allHabits.length} habits
        </span>
      </div>

      {/* Habits Grid with Visual Artwork and Rank Gating */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {filteredHabits.length === 0 && (
          <div className="col-span-full system-panel p-6 sm:p-8 text-center text-slate-400">
            <Award className="w-8 h-8 sm:w-10 sm:h-10 mx-auto text-slate-600 mb-2.5" />
            <p className="text-sm font-semibold text-white">No habits found for this filter.</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Create a new habit below assigned to your authorized rank tier to begin building momentum.
            </p>
          </div>
        )}

        {filteredHabits.map((habit) => {
          const habitR = habit.rank || 'E';
          const isUnlocked = isRankUnlocked(userRank, habitR);
          const isDone = habit.doneDate === todayKey;
          const artUrl = getHabitArtwork(habit);
          const minLvl = getRankFloorLevel(habitR);

          return (
            <div
              key={habit.id}
              className={`system-panel overflow-hidden flex flex-col justify-between transition-all relative border ${
                !isUnlocked
                  ? 'border-red-950/70 bg-slate-950/90 opacity-80'
                  : isDone
                  ? 'border-emerald-500/40 bg-emerald-950/10'
                  : 'border-slate-800/80 bg-slate-900/90 hover:border-orange-500/40'
              }`}
            >
              {/* Visual Card Artwork */}
              <div className="relative h-28 sm:h-32 w-full overflow-hidden bg-slate-950">
                <img
                  src={artUrl}
                  alt={habit.name}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover transition-transform duration-500 hover:scale-105 ${
                    !isUnlocked
                      ? 'grayscale brightness-50'
                      : isDone
                      ? 'brightness-75 saturate-150'
                      : 'brightness-90'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                {/* Top Category & Rank Badges */}
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-md font-black backdrop-blur-md border ${
                      habitR === 'S'
                        ? 'bg-amber-950/90 text-amber-300 border-amber-500/60'
                        : habitR === 'A'
                        ? 'bg-rose-950/90 text-rose-300 border-rose-500/60'
                        : habitR === 'B'
                        ? 'bg-purple-950/90 text-purple-300 border-purple-500/60'
                        : habitR === 'C'
                        ? 'bg-cyan-950/90 text-cyan-300 border-cyan-500/60'
                        : habitR === 'D'
                        ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/60'
                        : 'bg-slate-950/90 text-slate-300 border-slate-700'
                    }`}
                  >
                    Rank {habitR}
                  </span>

                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-950/80 text-white border border-slate-700 font-semibold backdrop-blur-md">
                    {STATS_MAP[habit.stat]?.icon} {STATS_MAP[habit.stat]?.label}
                  </span>
                </div>

                <button
                  onClick={() => handleDeleteHabit(habit.id)}
                  className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-slate-950/80 text-slate-400 hover:text-rose-400 flex items-center justify-center text-xs transition-colors border border-slate-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>

                {!isUnlocked ? (
                  <div className="absolute bottom-2 left-2.5 flex items-center gap-1 text-[10px] font-mono font-bold text-red-300 bg-red-950/90 px-2 py-0.5 rounded-md border border-red-500/60 backdrop-blur-md">
                    <Lock className="w-3 h-3 text-red-400" /> LOCKED: REQUIRES RANK {habitR} (LV {minLvl}+)
                  </div>
                ) : isDone ? (
                  <div className="absolute bottom-2 left-2.5 flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-500/40 backdrop-blur-md">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" /> COMPLETED TODAY
                  </div>
                ) : null}
              </div>

              {/* Habit Details */}
              <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-sm text-white tracking-tight leading-snug">{habit.name}</h4>

                  <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-800 text-xs font-mono">
                    <span className="text-orange-400 font-bold flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" />
                      {habit.streak} day streak
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-indigo-400 font-semibold">+{habit.xp} XP</span>
                      <span className="text-amber-400 font-semibold">+{habit.gold} G</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <button
                    onClick={() => handleToggleHabit(habit.id)}
                    className={`w-full py-2 px-3 rounded-lg sm:rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                      !isUnlocked
                        ? 'bg-slate-900 text-slate-500 border border-slate-800 hover:border-red-500/50 hover:text-red-300'
                        : isDone
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-950/40'
                    }`}
                  >
                    {!isUnlocked ? (
                      <>
                        <Lock className="w-3.5 h-3.5 text-red-400" />
                        <span>Locked (Rank {habitR} Req.)</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isDone ? 'Undo Habit' : 'Mark Completed'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Habit Form with Rank Selection */}
      <div className="system-panel p-3.5 sm:p-4 md:p-5 border-slate-800 bg-slate-900/70">
        <div className="flex items-center gap-2 mb-1">
          <span className="system-tag text-xs">Create Custom Habit</span>
          <span className="text-[10px] font-mono text-amber-400">⚡ Rank Gated Scaling</span>
        </div>
        <p className="text-xs text-slate-400 mb-3">
          Configure new daily rituals. Upper ranked habits yield significantly greater XP & Gold, but require reaching that Hunter Rank to execute.
        </p>

        <form onSubmit={handleAddHabit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Habit name (e.g. 50 Strict Pushups, 45m Deep Code Study)"
              className="w-full bg-slate-900/90 border border-slate-800 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
            />
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category (e.g. Physical, Study, Discipline, Business)"
              className="w-full bg-slate-900/90 border border-slate-800 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block font-mono text-[10px] uppercase text-slate-400 mb-1">
                Trained Stat
              </label>
              <select
                value={stat}
                onChange={(e) => setStat(e.target.value as StatKey)}
                className="w-full bg-slate-900/90 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 focus:border-indigo-400 focus:outline-none font-mono"
              >
                {(Object.keys(STATS_MAP) as StatKey[]).map((key) => (
                  <option key={key} value={key}>
                    {STATS_MAP[key].icon} {STATS_MAP[key].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-slate-400 mb-1">
                Required Hunter Rank
              </label>
              <select
                value={habitRank}
                onChange={(e) => setHabitRank(e.target.value as HunterRank)}
                className="w-full bg-slate-900/90 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 focus:border-indigo-400 focus:outline-none font-mono"
              >
                {RANK_ORDER.map((r) => {
                  const rw = HABIT_RANK_REWARDS[r];
                  const minL = getRankFloorLevel(r);
                  return (
                    <option key={r} value={r}>
                      Rank {r} ({rw.xp} XP, {rw.gold} G) - Req. Lv {minL}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-slate-400 mb-1">
                Visual Artwork
              </label>
              <select
                value={artChoice}
                onChange={(e) => setArtChoice(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 focus:border-indigo-400 focus:outline-none"
              >
                <option value="morningRitual">🌅 Morning Awakening</option>
                <option value="studyCodex">📜 Study Codex</option>
                <option value="calisthenics">⚔️ Strength & Pushups</option>
                <option value="meditation">🧘 Mind & Willpower</option>
                <option value="nutrition">🥗 Nutrition & Fasting</option>
                <option value="sleepProtocol">🌙 Nightly Recovery</option>
              </select>
            </div>

            <button
              type="submit"
              className="py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-indigo-950/40 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Habit</span>
            </button>
          </div>
        </form>
      </div>

      {/* Rank Lock Warning Modal */}
      {rankLockWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
          <div className="system-panel blood w-full max-w-md p-6 text-center text-white relative">
            <div className="w-14 h-14 rounded-2xl bg-red-950 border border-red-500/60 mx-auto flex items-center justify-center text-red-400 mb-3.5 sigil-glow">
              <Lock className="w-7 h-7" />
            </div>

            <span className="system-tag blood text-xs tracking-widest uppercase">
              Rank Clearance Insufficient
            </span>

            <h3 className="font-display text-xl font-bold text-white mt-1.5">
              Habit Locked: Requires Rank {rankLockWarning.requiredRank}
            </h3>

            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              You are currently <strong>Rank {userRank}</strong>. To complete{' '}
              <span className="text-amber-300">"{rankLockWarning.habitName}"</span>, you must progress rank by rank from <strong>E → {rankLockWarning.requiredRank}</strong> by reaching <strong>Level {rankLockWarning.minLevel}+</strong>.
            </p>

            <div className="my-4 p-3 rounded-xl bg-slate-950/80 border border-red-900/60 text-left font-mono text-[11px] space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Current Hunter Rank:</span>
                <span className="text-amber-400 font-bold">Rank {userRank}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Habit Rank Requirement:</span>
                <span className="text-red-400 font-bold">Rank {rankLockWarning.requiredRank}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Target Unlock Level:</span>
                <span className="text-indigo-300 font-bold">Level {rankLockWarning.minLevel}</span>
              </div>
            </div>

            <button
              onClick={() => {
                sound.play('uiClick');
                setRankLockWarning(null);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono text-xs font-bold uppercase tracking-wider shadow-lg shadow-red-950/80 transition-colors"
            >
              Acknowledge Directive
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
