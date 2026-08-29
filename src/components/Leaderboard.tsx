import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Crown,
  Medal,
  Flame,
  Zap,
  Sparkles,
  Clock,
  ShoppingBag,
  Percent,
  Coins,
  Shield,
  Search,
  CheckCircle2,
  Gift,
  Star,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile, HunterRank, getRankDetails } from '../types';
import { api } from '../services/api';

interface LeaderboardProps {
  user: UserProfile | null;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
  onNavigateToShop: () => void;
}

interface HunterRecord {
  id: string;
  name: string;
  alias: string;
  country?: string;
  countryFlag?: string;
  level: number;
  rank: HunterRank;
  weeklyScore: number;
  totalXp: number;
  streak: number;
  guild: string;
  guildTag?: string;
  learningFocus: string;
  bonusTitle?: string;
  shopDiscount?: number;
  isCurrentUser?: boolean;
  avatar?: string;
  antiCheatVerified?: boolean;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({
  user,
  onUpdateUser,
  onNavigateToShop,
}) => {
  const [hunters, setHunters] = useState<HunterRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'tournament' | 'alltime' | 'streaks'>('tournament');
  const [searchQuery, setSearchQuery] = useState('');
  const [timeLeft, setTimeLeft] = useState<{ d: number; h: number; m: number; s: number }>({
    d: 0,
    h: 0,
    m: 0,
    s: 0,
  });
  const [isClaiming, setIsClaiming] = useState(false);
  const [claimSuccess, setClaimSuccess] = useState<string | null>(null);

  // Fetch leaderboard data
  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      const res = await api.getLeaderboard();
      if (res.success && res.hunters) {
        setHunters(res.hunters);
      }
    } catch (e) {
      console.error('Failed to load leaderboard', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, [user?.xp, user?.level, user?.loginStreak, user?.questsCompletedTotal]);

  // Live countdown to Sunday 23:59:59
  useEffect(() => {
    const calculateCountdown = () => {
      const now = new Date();
      const day = now.getDay();
      const daysUntilSunday = day === 0 ? 0 : 7 - day;
      const target = new Date(now);
      target.setDate(now.getDate() + daysUntilSunday);
      target.setHours(23, 59, 59, 999);

      const diff = Math.max(0, target.getTime() - now.getTime());
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setTimeLeft({ d, h, m, s });
    };

    calculateCountdown();
    const interval = setInterval(calculateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Filter hunters
  const sortedHunters = [...hunters].sort((a, b) => {
    if (filter === 'alltime') return b.totalXp - a.totalXp;
    if (filter === 'streaks') return b.streak - a.streak;
    return b.weeklyScore - a.weeklyScore;
  });

  const filteredHunters = sortedHunters.filter(
    (h) =>
      h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.alias.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.guild.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.learningFocus.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentUserIndex = sortedHunters.findIndex((h) => h.isCurrentUser || h.id === user?.id);
  const userPlacement = currentUserIndex !== -1 ? currentUserIndex + 1 : sortedHunters.length;
  const topThree = sortedHunters.slice(0, 3);

  const handleClaimReward = async () => {
    if (!user) return;
    try {
      setIsClaiming(true);
      const res = await api.claimWeekendBonus();
      if (res.success && res.user) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#8b5cf6', '#10b981', '#3b82f6'],
        });
        setClaimSuccess(res.message || 'Weekend bonus claimed successfully!');
        onUpdateUser(res.user);
        loadLeaderboard();
      }
    } catch (e) {
      console.error('Failed to claim weekend bonus', e);
    } finally {
      setIsClaiming(false);
    }
  };

  const hasClaimedRecently = Boolean(
    user?.weekendBonusClaimedAt &&
      new Date().getTime() - new Date(user.weekendBonusClaimedAt).getTime() < 86400000 * 3
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 shadow-lg shadow-amber-500/10">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2.5 tracking-tight">
              Hunter Guild Leaderboard
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300">
                Weekly Season
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Compete against awakened hunters across the globe. Top 3 claim exclusive Rest Shop bonuses every Sunday!
            </p>
          </div>
        </div>

        {/* User Shop Discount Pill */}
        {user?.weekendShopDiscount ? (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <Percent className="w-3.5 h-3.5 text-amber-400" />
            <span>Active Rest Shop Voucher: <strong>{user.weekendShopDiscount}% OFF</strong></span>
          </div>
        ) : null}
      </div>

      {/* Weekend Tournament Banner & Countdown */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 p-5 sm:p-6 shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2 text-xs font-mono text-amber-400 uppercase tracking-widest font-bold">
              <Sparkles className="w-4 h-4" />
              <span>Weekend Championship Tournament</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
              Top 3 Weekend Exclusive Shop Bonuses
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Ascend the ranks by completing daily quests, maintaining active study & discipline streaks, and conquering boss battles. Every Sunday midnight, the top three champions earn exclusive shop discount vouchers and gold reserves.
            </p>

            {/* Top 3 Prize Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-amber-300">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  <span>1st Place Champion</span>
                </div>
                <div className="text-[11px] text-slate-300 mt-1 font-mono">
                  +250 Gold • <strong className="text-amber-400">35% OFF Shop</strong> • 3x 2X-XP
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-400/10 border border-slate-400/30 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-slate-200">
                  <Medal className="w-3.5 h-3.5 text-slate-300" />
                  <span>2nd Place Sovereign</span>
                </div>
                <div className="text-[11px] text-slate-300 mt-1 font-mono">
                  +150 Gold • <strong className="text-slate-200">20% OFF Shop</strong> • 2x 2X-XP
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-amber-700/15 border border-amber-600/30 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-amber-400">
                  <Medal className="w-3.5 h-3.5 text-amber-500" />
                  <span>3rd Place Commander</span>
                </div>
                <div className="text-[11px] text-slate-300 mt-1 font-mono">
                  +100 Gold • <strong className="text-amber-400">10% OFF Shop</strong> • 1x 2X-XP
                </div>
              </div>
            </div>
          </div>

          {/* Countdown Clock & Claim Action */}
          <div className="flex flex-col items-center sm:items-end justify-center w-full lg:w-auto p-4 rounded-xl bg-slate-950/80 border border-slate-800 shrink-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono mb-2">
              <Clock className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              <span>WEEKEND RESET COUNTDOWN</span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center mb-4">
              <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-xl font-bold font-mono text-white">{timeLeft.d}</div>
                <div className="text-[9px] uppercase font-mono text-slate-500">Days</div>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-xl font-bold font-mono text-white">{String(timeLeft.h).padStart(2, '0')}</div>
                <div className="text-[9px] uppercase font-mono text-slate-500">Hours</div>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-xl font-bold font-mono text-white">{String(timeLeft.m).padStart(2, '0')}</div>
                <div className="text-[9px] uppercase font-mono text-slate-500">Mins</div>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-xl font-bold font-mono text-indigo-400">{String(timeLeft.s).padStart(2, '0')}</div>
                <div className="text-[9px] uppercase font-mono text-slate-500">Secs</div>
              </div>
            </div>

            {/* Claim Reward Button */}
            <button
              onClick={handleClaimReward}
              disabled={isClaiming || hasClaimedRecently}
              className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs transition-all shadow-lg ${
                hasClaimedRecently
                  ? 'bg-slate-800/80 text-slate-400 border border-slate-700 cursor-not-allowed'
                  : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold shadow-amber-500/20 hover:scale-[1.02]'
              }`}
            >
              <Gift className="w-4 h-4" />
              <span>
                {hasClaimedRecently
                  ? 'Weekend Bonus Claimed'
                  : isClaiming
                  ? 'Verifying Score...'
                  : `Claim Rank #${userPlacement} Weekend Bonus`}
              </span>
            </button>

            {claimSuccess && (
              <p className="text-[11px] text-emerald-400 font-mono mt-2 text-center">
                {claimSuccess}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Current User Standings Highlight Bar */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-slate-900 to-slate-900 border border-indigo-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center font-display font-black text-indigo-300 text-base">
            #{userPlacement}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-sm">{user?.name || 'Your Hunter Profile'}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-bold">
                {user?.difficulty || 'E'}-Rank
              </span>
              <span className="text-[11px] text-slate-400">({user?.jobTitle || 'Awakened Hunter'})</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Active Focus: <span className="text-slate-200">{user?.currentLearning || 'Core Mastery'}</span> • Streak: <span className="text-amber-400 font-bold">{user?.loginStreak || 1} Days</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          <div className="text-right">
            <div className="text-xs text-slate-400">Weekly Score</div>
            <div className="text-lg font-bold font-mono text-amber-400">
              {((user?.questsCompletedTotal || 0) * 45 + (user?.loginStreak || 1) * 60 + (user?.level || 1) * 75 + Math.floor((user?.xp || 0) / 2)).toLocaleString()} PTS
            </div>
          </div>

          <button
            onClick={onNavigateToShop}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
            <span>Open Rest Shop</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Podium for Top 3 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        {topThree.map((hunter, idx) => {
          const place = idx + 1;
          const isFirst = place === 1;
          const isSecond = place === 2;
          const rankDetails = getRankDetails(hunter.rank);

          return (
            <div
              key={hunter.id}
              className={`relative overflow-hidden rounded-2xl p-5 border flex flex-col justify-between transition-all ${
                isFirst
                  ? 'bg-gradient-to-b from-amber-950/30 via-slate-900 to-slate-900 border-amber-500/50 shadow-lg shadow-amber-500/10 order-1 md:order-2 md:-translate-y-2'
                  : isSecond
                  ? 'bg-gradient-to-b from-slate-800/40 via-slate-900 to-slate-900 border-slate-400/40 order-2 md:order-1'
                  : 'bg-gradient-to-b from-amber-900/20 via-slate-900 to-slate-900 border-amber-700/40 order-3'
              } ${hunter.isCurrentUser ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-slate-950' : ''}`}
            >
              {/* Top Banner Ribbon */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-display font-black text-sm ${
                      isFirst
                        ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/30'
                        : isSecond
                        ? 'bg-slate-300 text-slate-950'
                        : 'bg-amber-700 text-white'
                    }`}
                  >
                    {isFirst ? <Crown className="w-4 h-4" /> : `#${place}`}
                  </div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                    {isFirst ? '1st Champion' : isSecond ? '2nd Sovereign' : '3rd Commander'}
                  </span>
                </div>

                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${rankDetails.borderColor} ${rankDetails.textColor} bg-slate-900`}
                >
                  {hunter.rank}-Rank
                </span>
              </div>

              {/* Hunter Profile Info */}
              <div className="space-y-1 mb-4">
                <div className="flex items-center gap-2">
                  <h4 className="font-display font-bold text-base text-white tracking-tight">
                    {hunter.name}
                  </h4>
                  {hunter.isCurrentUser && (
                    <span className="text-[9px] font-mono uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.2 rounded font-bold">
                      YOU
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-400">{hunter.alias} • {hunter.guild}</div>
                <div className="text-[11px] text-indigo-300 font-mono pt-1">
                  🎯 Focus: {hunter.learningFocus}
                </div>
              </div>

              {/* Stats & Perk */}
              <div className="space-y-2 pt-3 border-t border-slate-800/80">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Weekly Score:</span>
                  <span className="text-amber-400 font-bold">{hunter.weeklyScore.toLocaleString()} PTS</span>
                </div>
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Hunter Streak:</span>
                  <span className="text-slate-200 flex items-center gap-1 font-bold">
                    <Flame className="w-3 h-3 text-orange-400" />
                    {hunter.streak} Days
                  </span>
                </div>

                {/* Exclusive Perk */}
                <div className="mt-2 p-2 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] text-amber-300/90 font-mono">
                  🎁 {isFirst ? '35% Shop Discount' : isSecond ? '20% Shop Discount' : '10% Shop Discount'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Leaderboard Table Controls & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4">
        {/* Filter Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setFilter('tournament')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filter === 'tournament'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Weekly Tournament
          </button>
          <button
            onClick={() => setFilter('alltime')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filter === 'alltime'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All-Time XP
          </button>
          <button
            onClick={() => setFilter('streaks')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              filter === 'streaks'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Discipline Streaks
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search hunter or guild..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60 shadow-lg">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Rank</th>
              <th className="py-3 px-4">Hunter & Country</th>
              <th className="py-3 px-4">Rank / Level</th>
              <th className="py-3 px-4">Guild / Club</th>
              <th className="py-3 px-4">Active Learning Track</th>
              <th className="py-3 px-4">Streak</th>
              <th className="py-3 px-4 text-center">Anti-Cheat</th>
              <th className="py-3 px-4 text-right">
                {filter === 'alltime' ? 'Total XP' : 'Tournament Score'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredHunters.map((hunter, idx) => {
              const rankNum = idx + 1;
              const isTopThree = rankNum <= 3;
              const rankDetails = getRankDetails(hunter.rank);

              return (
                <tr
                  key={hunter.id}
                  className={`hover:bg-slate-800/40 transition-colors ${
                    hunter.isCurrentUser
                      ? 'bg-indigo-950/30 border-l-2 border-indigo-500 font-medium'
                      : ''
                  }`}
                >
                  {/* Rank Placement */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-mono font-bold text-xs ${
                          rankNum === 1
                            ? 'text-amber-400'
                            : rankNum === 2
                            ? 'text-slate-300'
                            : rankNum === 3
                            ? 'text-amber-600'
                            : 'text-slate-400'
                        }`}
                      >
                        #{rankNum}
                      </span>
                      {rankNum === 1 && <Crown className="w-3 h-3 text-amber-400 shrink-0" />}
                    </div>
                  </td>

                  {/* Name & Alias & Country */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div>
                        <div className="font-semibold text-white flex items-center gap-1.5">
                          <span>{hunter.countryFlag || '🌍'}</span>
                          <span>{hunter.name}</span>
                          {hunter.isCurrentUser && (
                            <span className="text-[9px] font-mono uppercase bg-indigo-500/20 text-indigo-300 px-1 rounded font-bold">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {hunter.alias} {hunter.country ? `• ${hunter.country}` : ''}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Hunter Rank */}
                  <td className="py-3 px-4 font-mono">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-bold ${rankDetails.borderColor} ${rankDetails.textColor} bg-slate-950`}
                    >
                      {hunter.rank}-Rank (Lv. {hunter.level})
                    </span>
                  </td>

                  {/* Guild */}
                  <td className="py-3 px-4 text-slate-300">
                    <div className="flex items-center gap-1.5">
                      {hunter.guildTag && (
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-slate-800 text-indigo-300 border border-slate-700">
                          [{hunter.guildTag}]
                        </span>
                      )}
                      <Shield className="w-3 h-3 text-slate-500 shrink-0" />
                      <span>{hunter.guild}</span>
                    </div>
                  </td>

                  {/* Learning Track */}
                  <td className="py-3 px-4 text-indigo-300 font-mono text-[11px]">
                    {hunter.learningFocus}
                  </td>

                  {/* Streak */}
                  <td className="py-3 px-4 font-mono text-slate-300">
                    <div className="flex items-center gap-1">
                      <Flame className="w-3 h-3 text-orange-400" />
                      <span>{hunter.streak}d</span>
                    </div>
                  </td>

                  {/* Anti-Cheat Shield */}
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      Verified
                    </span>
                  </td>

                  {/* Score */}
                  <td className="py-3 px-4 text-right font-mono font-bold">
                    {filter === 'alltime' ? (
                      <span className="text-indigo-300">{hunter.totalXp.toLocaleString()} XP</span>
                    ) : (
                      <span className="text-amber-400">{hunter.weeklyScore.toLocaleString()} PTS</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
