import React, { useState } from 'react';
import {
  Target,
  Plus,
  BookmarkPlus,
  Trash2,
  CheckCircle2,
  XCircle,
  Zap,
  Sparkles,
  RefreshCw,
  Flame,
  ShieldAlert,
  ChevronRight,
  TrendingUp,
  Dumbbell,
  BookOpen,
  Lock,
  AlertTriangle,
  ShieldCheck,
  Calendar,
  CalendarDays,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  UserProfile,
  Quest,
  HunterRank,
  StatKey,
  TruthLogRecord,
  getRankFromLevel,
  getRankFloorLevel,
  getRankDetails,
  getRankIndex,
  isRankUnlocked,
  RANK_ORDER,
} from '../types';
import { RANKED_QUEST_POOLS, getQuestsForRank, RankQuestTemplate } from '../data/rankQuests';
import { AntiCheat } from '../utils/antiCheat';
import { sound } from '../utils/soundEffects';
import { TruthVerificationModal } from './TruthVerificationModal';
import { TruthLogModal } from './TruthLogModal';
import { calendarService } from '../services/workspace';
import { getGoogleAccessToken, signInWithGoogleWorkspace } from '../services/googleAuth';

interface QuestsProps {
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

const RANK_SCALE_MULTIPLIER: Record<HunterRank, number> = {
  E: 1.0,
  D: 1.25,
  C: 1.6,
  B: 2.1,
  A: 2.8,
  S: 4.0,
};

export const Quests: React.FC<QuestsProps> = ({ user, onUpdateUser }) => {
  const [customTitle, setCustomTitle] = useState('');
  const [customStat, setCustomStat] = useState<StatKey>('willpower');
  const [customDiff, setCustomDiff] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [inspectRank, setInspectRank] = useState<HunterRank>(
    user?.difficulty || getRankFromLevel(user?.level || 1)
  );
  const [verificationQuest, setVerificationQuest] = useState<Quest | null>(null);
  const [truthLogModalOpen, setTruthLogModalOpen] = useState(false);
  const [calendarSyncNotice, setCalendarSyncNotice] = useState<string | null>(null);

  const handleSyncQuestCalendar = async (quest: Quest) => {
    try {
      let token = await getGoogleAccessToken();
      if (!token) {
        const res = await signInWithGoogleWorkspace();
        if (!res) return;
      }
      await calendarService.syncQuestToCalendar(quest);
      sound.play('checkIn');
      setCalendarSyncNotice(`Scheduled "${quest.title}" in Google Calendar!`);
      setTimeout(() => setCalendarSyncNotice(null), 4000);
    } catch (err: any) {
      alert(`Calendar Sync: ${err.message}`);
    }
  };

  const currentRank: HunterRank = user?.difficulty || getRankFromLevel(user?.level || 1);
  const rankMultiplier = RANK_SCALE_MULTIPLIER[currentRank] || 1.0;
  const rankInfo = getRankDetails(currentRank);

  const handleSetRank = (rank: HunterRank) => {
    if (!user) return;
    const maxUnlockedRank = getRankFromLevel(user.level || 1);
    if (!isRankUnlocked(maxUnlockedRank, rank)) {
      sound.play('glitchBuzz');
      alert(`System Protocol: Rank ${rank} is locked. You must reach Level ${getRankFloorLevel(rank)} to unlock this rank.`);
      return;
    }
    sound.play('uiClick');
    onUpdateUser({ difficulty: rank });
    setInspectRank(rank);
  };

  // Open Form of Truth verification modal instead of instant silent check-off
  const handleCompleteQuest = (quest: Quest) => {
    if (!user) return;

    const validation = AntiCheat.validateAction('QUEST_COMPLETE', quest.xp, quest.gold);
    if (!validation.allowed) {
      sound.play('glitchBuzz');
      alert(validation.reason || 'System Integrity Shield: Action blocked.');
      return;
    }

    sound.play('uiClick');
    setVerificationQuest(quest);
  };

  const handleVerifiedQuest = (
    truthRecord: TruthLogRecord,
    finalRewards: { xp: number; gold: number }
  ) => {
    if (!user || !verificationQuest) return;
    const quest = verificationQuest;

    const updatedQuests = (user.quests || []).map((q) =>
      q.id === quest.id ? { ...q, done: true } : q
    );

    // Stat XP progression
    const updatedStats = { ...user.stats };
    if (quest.stat && updatedStats[quest.stat]) {
      const st = updatedStats[quest.stat];
      let newStatXp = st.xp + finalRewards.xp;
      let newStatLevel = st.level;
      while (newStatXp >= st.xpMax) {
        newStatXp -= st.xpMax;
        newStatLevel += 1;
      }
      updatedStats[quest.stat] = { ...st, xp: newStatXp, level: newStatLevel };
    }

    // Overall XP & Level
    let newXp = user.xp + finalRewards.xp;
    let newLevel = user.level;
    while (newXp >= user.xpMax) {
      newXp -= user.xpMax;
      newLevel += 1;
    }

    const updatedTruthLogs = [truthRecord, ...(user.truthLogs || [])];

    onUpdateUser({
      quests: updatedQuests,
      xp: newXp,
      level: newLevel,
      gold: user.gold + finalRewards.gold,
      stats: updatedStats,
      truthLogs: updatedTruthLogs,
      questsCompletedTotal: (user.questsCompletedTotal || 0) + 1,
      hp: {
        ...user.hp,
        current: Math.max(5, user.hp.current - 3),
      },
    });

    setVerificationQuest(null);
  };

  const handleFailQuest = (quest: Quest) => {
    if (!user) return;
    sound.play('glitchBuzz');
    const updatedQuests = (user.quests || []).map((q) =>
      q.id === quest.id ? { ...q, done: true } : q
    );

    // Failing costs XP scaled to rank difficulty
    const penaltyXp = Math.round(quest.xp * 0.8);
    const newXp = Math.max(0, user.xp - penaltyXp);

    onUpdateUser({
      quests: updatedQuests,
      xp: newXp,
      hp: {
        ...user.hp,
        current: Math.max(1, user.hp.current - 10),
      },
    });
  };

  const handleGenerateRankQuests = () => {
    if (!user) return;
    sound.play('uiClick');
    const newRankQuests = getQuestsForRank(currentRank, 4);

    // Keep existing uncompleted custom quests, replace default daily quests
    const existingCustom = (user.quests || []).filter(
      (q) => !q.done && q.cat === 'Custom'
    );

    onUpdateUser({
      quests: [...newRankQuests, ...existingCustom],
    });
  };

  const handleAddTemplateAsActive = (tpl: RankQuestTemplate) => {
    if (!user) return;
    if (!isRankUnlocked(currentRank, tpl.rank)) {
      sound.play('glitchBuzz');
      alert(`System Rank Security: You are Rank ${currentRank}. You cannot accept Rank ${tpl.rank} missions until you rank up!`);
      return;
    }

    sound.play('uiClick');
    const newQuest: Quest = {
      id: 'q_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      title: `[Rank ${tpl.rank}] ${tpl.title}`,
      cat: tpl.cat,
      stat: tpl.stat,
      diff: tpl.diff,
      xp: tpl.xp,
      gold: tpl.gold,
      type: 'daily',
      done: false,
    };

    onUpdateUser({
      quests: [newQuest, ...(user.quests || [])],
    });
  };

  const isDiffAllowed = (d: 'Easy' | 'Medium' | 'Hard') => {
    if (d === 'Easy') return true;
    if (d === 'Medium') return isRankUnlocked(currentRank, 'D');
    if (d === 'Hard') return isRankUnlocked(currentRank, 'C');
    return true;
  };

  const handleAddCustomQuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !customTitle.trim()) return;

    if (!isDiffAllowed(customDiff)) {
      sound.play('glitchBuzz');
      alert(`System Authority: ${customDiff} custom quests are locked for Rank ${currentRank} hunters.`);
      return;
    }

    const baseReward = customDiff === 'Easy' ? 10 : customDiff === 'Medium' ? 22 : 45;
    const finalXp = Math.round(baseReward * rankMultiplier);
    const finalGold = Math.max(2, Math.round(finalXp / 4));

    const newQuest: Quest = {
      id: 'q_' + Date.now(),
      title: customTitle.trim(),
      cat: 'Custom',
      stat: customStat,
      diff: customDiff,
      xp: finalXp,
      gold: finalGold,
      type: 'daily',
      done: false,
    };

    onUpdateUser({
      quests: [newQuest, ...(user.quests || [])],
    });
    setCustomTitle('');
  };

  const activeQuests = user?.quests || [];
  const completedCount = activeQuests.filter((q) => q.done).length;
  const inspectPool = RANKED_QUEST_POOLS[inspectRank] || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 shadow-lg shadow-indigo-500/10">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-white tracking-tight">
              Ranked Daily Quests
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              As you rank up (E → S), quests become tougher, demanding greater physical, cognitive, and discipline feats.
            </p>
          </div>
        </div>

        {/* Global Rank Selector & Quick Dispatch */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setTruthLogModalOpen(true)}
            className="py-2 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-indigo-300 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>Truth Codex ({user?.truthLogs?.length || 0})</span>
          </button>

          <button
            onClick={handleGenerateRankQuests}
            className="py-2 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-indigo-950/40 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Generate Rank {currentRank} Quests</span>
          </button>
        </div>
      </div>

      {/* Rank Scaling Indicator Banner */}
      <div className="system-panel p-4 sm:p-5 border-amber-500/30 bg-gradient-to-r from-slate-900 via-slate-900/95 to-amber-950/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase text-amber-400 font-bold flex items-center gap-1.5">
              <Zap className="w-4 h-4" />
              Active Hunter Standing: Rank {currentRank} ({rankInfo.title})
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-slate-400">Quest XP Multiplier:</span>
            <span className="text-amber-400 font-black px-2 py-0.5 rounded bg-amber-950/80 border border-amber-500/40">
              {rankMultiplier}x
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
          {RANK_ORDER.map((r) => {
            const isSelected = currentRank === r;
            const rData = getRankDetails(r);
            const mult = RANK_SCALE_MULTIPLIER[r];

            return (
              <button
                key={r}
                onClick={() => handleSetRank(r)}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-md ring-1 ring-amber-400/50'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-center gap-1">
                  <span className="font-mono text-xs font-black">Rank {r}</span>
                </div>
                <span className="text-[10px] font-mono block mt-0.5 opacity-80">
                  {mult}x XP | {r === 'E' ? 'Baseline' : r === 'S' ? 'Extreme' : 'Tougher'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Quests Grid */}
      <div>
        {calendarSyncNotice && (
          <div className="mb-4 p-3 rounded-xl bg-indigo-500/15 border border-indigo-500/40 text-indigo-200 text-xs font-mono flex items-center justify-between shadow-sm animate-fadein">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>{calendarSyncNotice}</span>
            </div>
            <button onClick={() => setCalendarSyncNotice(null)} className="text-slate-400 hover:text-white">
              ✕
            </button>
          </div>
        )}

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="system-tag text-xs">Active Daily Missions</span>
            <span className="text-xs font-mono text-slate-400">
              ({completedCount}/{activeQuests.length} Cleared)
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Failing quest penalizes HP and XP
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeQuests.length === 0 && (
            <div className="col-span-full system-panel p-8 text-center text-slate-400">
              <Target className="w-8 h-8 mx-auto text-slate-600 mb-2" />
              <p className="text-sm font-semibold text-white">No active quests in your dispatch log.</p>
              <p className="text-xs text-slate-500 mt-1">
                Click "Generate Rank {currentRank} Quests" or pick from the Rank Mission Codex below.
              </p>
            </div>
          )}

          {activeQuests.map((quest) => (
            <div
              key={quest.id}
              className={`system-panel p-4 sm:p-5 flex flex-col justify-between transition-all ${
                quest.done
                  ? 'opacity-60 border-slate-800 bg-slate-950/80'
                  : 'border-slate-800/90 bg-slate-900/90 hover:border-indigo-500/40 shadow-sm'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2.5">
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-md font-bold ${
                      quest.type === 'emergency'
                        ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                    }`}
                  >
                    {quest.cat || 'Daily'}
                  </span>

                  {quest.stat && STATS_MAP[quest.stat] && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
                      {STATS_MAP[quest.stat].icon} {STATS_MAP[quest.stat].label}
                    </span>
                  )}

                  {quest.diff && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300">
                      {quest.diff}
                    </span>
                  )}
                </div>

                <h4 className="font-bold text-sm text-white mt-1 leading-snug">{quest.title}</h4>

                <div className="flex items-center gap-4 mt-3 pt-2.5 border-t border-slate-800/80 text-xs font-mono">
                  <span className="text-indigo-400">
                    +<strong className="text-white">{quest.xp}</strong> XP
                  </span>
                  <span className="text-amber-400">
                    +<strong className="text-amber-300">{quest.gold}</strong> Gold
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-2 flex items-center gap-2">
                {!quest.done ? (
                  <>
                    <button
                      onClick={() => handleCompleteQuest(quest)}
                      className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Complete Mission</span>
                    </button>
                    <button
                      onClick={() => handleSyncQuestCalendar(quest)}
                      title="Sync to Google Calendar (Time Block)"
                      className="py-2 px-2.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono text-xs uppercase transition-colors"
                    >
                      <CalendarDays className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleFailQuest(quest)}
                      title="Fail Quest (HP & XP Penalty)"
                      className="py-2 px-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 font-mono text-xs uppercase transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <div className="w-full text-center py-2 text-xs font-mono font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 rounded-xl flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Cleared & Rewards Claimed</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rank Mission Codex: Shows How Quests Scale Tougher with Higher Ranks */}
      <div className="system-panel p-5 sm:p-6 border-slate-800 bg-slate-900/70">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="system-tag text-xs">Rank Mission Codex</span>
              <span className="text-xs font-mono text-indigo-400">Scale Hierarchy</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Inspect quest pools for each rank tier. Quests scale from standard daily routines (Rank E) up to extreme monarch trials (Rank S).
            </p>
          </div>

          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {RANK_ORDER.map((r) => (
              <button
                key={r}
                onClick={() => {
                  sound.play('uiClick');
                  setInspectRank(r);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                  inspectRank === r
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Rank {r}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {inspectPool.map((tpl, i) => {
            const isUnlocked = isRankUnlocked(currentRank, tpl.rank);

            return (
              <div
                key={`${tpl.rank}-${i}-${tpl.title}`}
                className={`p-3.5 rounded-xl border flex flex-col justify-between transition-all ${
                  isUnlocked
                    ? 'bg-slate-950/80 border-slate-800'
                    : 'bg-slate-950/50 border-slate-850 opacity-75'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                        isUnlocked
                          ? 'bg-slate-900 text-amber-300 border border-amber-500/30'
                          : 'bg-rose-950/40 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      Rank {tpl.rank}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {STATS_MAP[tpl.stat]?.icon} {STATS_MAP[tpl.stat]?.label}
                    </span>
                  </div>
                  <h5 className="font-bold text-xs text-white leading-snug">{tpl.title}</h5>
                  <p className="text-[11px] text-slate-400 mt-1">{tpl.objectiveRequirement}</p>
                  <div className="flex items-center gap-3 mt-2 text-[11px] font-mono">
                    <span className="text-indigo-400">+{tpl.xp} XP</span>
                    <span className="text-amber-400">+{tpl.gold} G</span>
                    <span className="text-slate-500 text-[10px]">({tpl.diff})</span>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-850">
                  {isUnlocked ? (
                    <button
                      onClick={() => handleAddTemplateAsActive(tpl)}
                      className="w-full py-1.5 px-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white text-[11px] font-mono font-bold uppercase transition-colors flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Accept Mission</span>
                    </button>
                  ) : (
                    <div className="w-full py-1.5 px-2 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-500 text-[10px] font-mono font-bold uppercase flex items-center justify-center gap-1 cursor-not-allowed">
                      <Lock className="w-3 h-3 text-rose-400" />
                      <span>Locked (Requires Rank {tpl.rank})</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Custom Quest Form */}
      <div className="system-panel p-5 sm:p-6 border-slate-800 bg-slate-900/70">
        <div className="flex items-center justify-between mb-2">
          <span className="system-tag text-xs">Add Custom Quest</span>
          <span className="text-[11px] font-mono text-slate-400">
            Available: {currentRank === 'E' ? 'Easy only' : currentRank === 'D' ? 'Easy & Medium' : 'Easy, Med, Hard'}
          </span>
        </div>
        <form onSubmit={handleAddCustomQuest} className="space-y-3.5 mt-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <input
                type="text"
                required
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Quest objective (e.g. Read 20 pages, 50 squats, cold shower)"
                className="w-full bg-slate-900/90 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <select
                value={customStat}
                onChange={(e) => setCustomStat(e.target.value as StatKey)}
                className="w-full bg-slate-900/90 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 focus:border-indigo-500 focus:outline-none font-mono"
              >
                {(Object.keys(STATS_MAP) as StatKey[]).map((key) => (
                  <option key={key} value={key}>
                    {STATS_MAP[key].icon} {STATS_MAP[key].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(['Easy', 'Medium', 'Hard'] as const).map((d) => {
                const allowed = isDiffAllowed(d);
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={!allowed}
                    onClick={() => setCustomDiff(d)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-colors flex items-center gap-1 ${
                      !allowed
                        ? 'bg-slate-950 text-slate-600 border border-slate-850 cursor-not-allowed opacity-60'
                        : customDiff === d
                        ? 'bg-amber-400 text-slate-950 font-bold'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    {!allowed && <Lock className="w-2.5 h-2.5 text-slate-500" />}
                    <span>{d} ({d === 'Easy' ? '10xp' : d === 'Medium' ? '22xp' : '45xp'})</span>
                  </button>
                );
              })}
            </div>

            <button
              type="submit"
              className="py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Quest</span>
            </button>
          </div>
        </form>
      </div>

      {/* Form of Truth Verification Modal */}
      {verificationQuest && (
        <TruthVerificationModal
          isOpen={Boolean(verificationQuest)}
          onClose={() => setVerificationQuest(null)}
          user={user}
          target={{
            id: verificationQuest.id,
            type: 'quest',
            title: verificationQuest.title,
            category: verificationQuest.cat,
            stat: verificationQuest.stat,
            rank: currentRank,
            baseXp: verificationQuest.xp,
            baseGold: verificationQuest.gold,
            loreOrObjective: `Rank ${currentRank} Daily Quest • Category: ${verificationQuest.cat || 'Daily'} • Stat: ${verificationQuest.stat || 'General'}`,
          }}
          onVerified={handleVerifiedQuest}
        />
      )}

      {/* Truth Codex Archive Modal */}
      <TruthLogModal
        isOpen={truthLogModalOpen}
        onClose={() => setTruthLogModalOpen(false)}
        user={user}
        onUpdateUser={onUpdateUser}
      />
    </div>
  );
};
