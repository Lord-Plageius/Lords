import React, { useState, useEffect } from 'react';
import {
  Shield,
  Users,
  Swords,
  Crown,
  Sparkles,
  Trophy,
  Flame,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Coins,
  Send,
  Zap,
  Award,
  AlertTriangle,
  Lock,
  ChevronRight,
  RefreshCw,
  LogOut,
  Target,
  Gift,
  Radio,
  MessageSquare,
  TrendingUp,
  BarChart3,
  Medal,
  ArrowUpRight,
  Activity,
  Layers,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile, Guild, GuildWarMatchup, HunterRank, getRankDetails } from '../types';
import { api } from '../services/api';
import { AntiCheat } from '../utils/antiCheat';
import { GuildWarRoom } from './GuildWarRoom';
import { sound } from '../utils/soundEffects';

interface GuildsProps {
  user: UserProfile | null;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
  onNavigateToShop?: () => void;
}

const EMBLEM_OPTIONS = [
  { id: 'shield-lightning', label: 'Shield & Lightning', icon: Shield, color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
  { id: 'zap-star', label: 'Cyber Star', icon: Zap, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30' },
  { id: 'sword-flame', label: 'Flame Blade', icon: Swords, color: 'text-rose-400 bg-rose-500/10 border-rose-500/30' },
  { id: 'crown-sun', label: 'Solar Crown', icon: Crown, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
];

export const Guilds: React.FC<GuildsProps> = ({
  user,
  onUpdateUser,
  onNavigateToShop,
}) => {
  const [activeTab, setActiveTab] = useState<'my_guild' | 'war_room' | 'explore' | 'war' | 'anticheat'>('my_guild');
  const [guilds, setGuilds] = useState<Guild[]>([]);
  const [userGuild, setUserGuild] = useState<Guild | null>(null);
  const [warData, setWarData] = useState<GuildWarMatchup | null>(null);
  const [userWarContribution, setUserWarContribution] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [bulletinInput, setBulletinInput] = useState('');
  const [bulletinCategory, setBulletinCategory] = useState<'tactical' | 'motivation' | 'announcement'>('tactical');
  const [isCreatingGuild, setIsCreatingGuild] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isContributing, setIsContributing] = useState(false);
  const [isContributingXp, setIsContributingXp] = useState(false);
  const [exploreViewMode, setExploreViewMode] = useState<'leaderboard' | 'cards'>('leaderboard');
  const [sortBy, setSortBy] = useState<'totalXp' | 'weeklyXp' | 'avgXp' | 'level' | 'warScore'>('totalXp');

  // Guild Creation Form State
  const [newGuildName, setNewGuildName] = useState('');
  const [newGuildTag, setNewGuildTag] = useState('');
  const [newGuildEmblem, setNewGuildEmblem] = useState('shield-lightning');
  const [newGuildFocus, setNewGuildFocus] = useState('Software & Deep AI Engineering');
  const [newGuildDescription, setNewGuildDescription] = useState('');
  const [newGuildMinRank, setNewGuildMinRank] = useState<HunterRank>('E');

  const loadData = async () => {
    try {
      setLoading(true);
      const [gRes, wRes] = await Promise.all([
        api.getGuilds(),
        api.getGuildWar(),
      ]);

      if (gRes.success) {
        setGuilds(gRes.guilds);
        setUserGuild(gRes.userGuild || null);
        if (!gRes.userGuild && activeTab === 'my_guild') {
          setActiveTab('explore');
        }
      }

      if (wRes.success && wRes.war) {
        setWarData(wRes.war);
        setUserWarContribution(wRes.userContribution || 0);
      }
    } catch (e) {
      console.error('Failed to load guild data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.guildId]);

  const showNotification = (type: 'success' | 'error', text: string) => {
    setActionMessage({ type, text });
    setTimeout(() => setActionMessage(null), 5000);
  };

  const handleCreateGuild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGuildName.trim() || !newGuildTag.trim()) {
      showNotification('error', 'Please provide a Guild Name and Tag.');
      return;
    }

    try {
      const res = await api.createGuild({
        name: newGuildName,
        tag: newGuildTag,
        emblem: newGuildEmblem,
        description: newGuildDescription,
        focus: newGuildFocus,
        minRank: newGuildMinRank,
      });

      if (res.success && res.guild) {
        confetti({ particleCount: 80, spread: 60 });
        showNotification('success', res.message || 'Guild created successfully!');
        setUserGuild(res.guild);
        if (res.user) onUpdateUser(res.user);
        setIsCreatingGuild(false);
        setActiveTab('my_guild');
        loadData();
      } else {
        showNotification('error', res.message || 'Failed to create guild.');
      }
    } catch (e) {
      showNotification('error', 'Error creating guild.');
    }
  };

  const handleJoinGuild = async (guildId: string) => {
    try {
      const res = await api.joinGuild(guildId);
      if (res.success && res.guild) {
        confetti({ particleCount: 70, spread: 50 });
        showNotification('success', res.message || 'Joined guild successfully!');
        setUserGuild(res.guild);
        if (res.user) onUpdateUser(res.user);
        setActiveTab('my_guild');
        loadData();
      } else {
        showNotification('error', res.message || 'Failed to join guild.');
      }
    } catch (e) {
      showNotification('error', 'Error joining guild.');
    }
  };

  const handleLeaveGuild = async () => {
    if (!window.confirm('Are you sure you want to leave your Guild? Your active guild buffs will be removed.')) return;
    try {
      const res = await api.leaveGuild();
      if (res.success) {
        showNotification('success', 'You have left the guild.');
        setUserGuild(null);
        if (res.user) onUpdateUser(res.user);
        setActiveTab('explore');
        loadData();
      }
    } catch (e) {
      showNotification('error', 'Error leaving guild.');
    }
  };

  const handlePostBulletin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userGuild || !bulletinInput.trim()) return;

    try {
      const res = await api.postGuildBulletin(userGuild.id, bulletinInput, bulletinCategory);
      if (res.success && res.bulletin) {
        setUserGuild({ ...userGuild, bulletin: res.bulletin });
        setBulletinInput('');
        showNotification('success', 'Posted to Guild Bulletin.');
      }
    } catch (e) {
      showNotification('error', 'Failed to post bulletin.');
    }
  };

  const handleChannelXpToGuild = async (amount: number, reason: string = 'Daily Discipline Training') => {
    if (!userGuild) return;
    try {
      setIsContributingXp(true);
      const res = await api.contributeGuildXp(amount, reason);
      if (res.success) {
        sound.play('guildXp');
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#a855f7', '#ec4899', '#f59e0b'],
        });
        showNotification('success', res.message || `Channeled +${amount} XP to [${userGuild.tag}]!`);
        if (res.guild) {
          setUserGuild(res.guild);
        }
        if (res.user) {
          onUpdateUser(res.user);
        }
        loadData();
      } else {
        showNotification('error', res.message || 'Failed to contribute XP.');
      }
    } catch (e) {
      showNotification('error', 'Error channeling XP to guild.');
    } finally {
      setIsContributingXp(false);
    }
  };

  const handleWarAssault = async () => {
    // Validate through Anti-Cheat
    const validation = AntiCheat.validateAction('GUILD_WAR_ASSAULT', 40, 20);
    if (!validation.allowed) {
      showNotification('error', validation.reason || 'Action blocked by System Integrity.');
      return;
    }

    try {
      setIsContributing(true);
      const res = await api.contributeGuildWar(75, 'Tactical Focus Assault');
      if (res.success) {
        sound.play('bossSlash');
        confetti({
          particleCount: 50,
          spread: 45,
          origin: { y: 0.7 },
        });
        showNotification('success', res.message || '+75 War Points contributed to your Guild!');
        setUserWarContribution(res.userContribution || userWarContribution + 75);
        if (res.user) onUpdateUser(res.user);
        loadData();
      }
    } catch (e) {
      showNotification('error', 'Failed to contribute to guild war.');
    } finally {
      setIsContributing(false);
    }
  };

  const handleClaimWarReward = async () => {
    try {
      const res = await api.claimGuildWarReward();
      if (res.success && res.user) {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.5 },
          colors: ['#f59e0b', '#3b82f6', '#10b981', '#a855f7'],
        });
        showNotification('success', res.message || 'Bi-Monthly War spoils claimed!');
        onUpdateUser(res.user);
      }
    } catch (e) {
      showNotification('error', 'Failed to claim war spoils.');
    }
  };

  // Filter and sort guilds
  const filteredGuilds = guilds
    .filter(
      (g) =>
        g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.focus.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'totalXp') return (b.totalGuildXp || 0) - (a.totalGuildXp || 0);
      if (sortBy === 'weeklyXp') return (b.weeklyGuildXp || 0) - (a.weeklyGuildXp || 0);
      if (sortBy === 'avgXp') return (b.avgMemberXp || 0) - (a.avgMemberXp || 0);
      if (sortBy === 'level') return b.level - a.level;
      if (sortBy === 'warScore') return b.warScore - a.warScore;
      return (b.totalGuildXp || 0) - (a.totalGuildXp || 0);
    });

  const maxGlobalGuildXp = Math.max(...guilds.map((g) => g.totalGuildXp || 0), 1);
  const topGuildsPodium = [...guilds].sort((a, b) => (b.totalGuildXp || 0) - (a.totalGuildXp || 0)).slice(0, 3);

  const antiCheatReport = AntiCheat.getReport();

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/20 p-6 md:p-8 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                GLOBAL HUNTER GUILDS & CLUBS
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5" />
                BI-MONTHLY GUILD WARS ACTIVE
              </span>
            </div>
            <h1 className="text-2xl md:text-4xl font-bold tracking-tight text-white flex items-center gap-3">
              Hunter Guilds & Tactical Clubs
            </h1>
            <p className="text-slate-300 text-sm md:text-base mt-1 max-w-2xl">
              Unite with disciplined hunters across the globe. Form elite clubs, unlock shared buffs,
              and wage bi-monthly wars (twice every month) for massive gold bounties and shop vouchers.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => setIsCreatingGuild(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium shadow-lg shadow-indigo-500/25 flex items-center gap-2 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Create Guild / Club
            </button>
          </div>
        </div>

        {/* Action Alert Banner */}
        {actionMessage && (
          <div
            className={`mt-4 p-3 rounded-xl border flex items-center gap-3 text-sm transition-all ${
              actionMessage.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            {actionMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
            )}
            <span>{actionMessage.text}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-6 border-b border-slate-800 pb-2 overflow-x-auto">
          {userGuild && (
            <>
              <button
                onClick={() => setActiveTab('my_guild')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all flex items-center gap-2 shrink-0 ${
                  activeTab === 'my_guild'
                    ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Shield className="w-4 h-4" />
                My Guild Hall [{userGuild.tag}]
              </button>

              <button
                onClick={() => setActiveTab('war_room')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all flex items-center gap-2 shrink-0 ${
                  activeTab === 'war_room'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow-lg shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                Tactical War Room & Live Chat
                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  LIVE
                </span>
              </button>
            </>
          )}

          <button
            onClick={() => setActiveTab('explore')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'explore'
                ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Users className="w-4 h-4" />
            Explore Guilds ({guilds.length})
          </button>

          <button
            onClick={() => setActiveTab('war')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'war'
                ? 'bg-amber-600/30 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Swords className="w-4 h-4" />
            Bi-Monthly Guild Wars
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
          </button>

          <button
            onClick={() => setActiveTab('anticheat')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'anticheat'
                ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Shield className="w-4 h-4 text-emerald-400" />
            Anti-Cheat & System Integrity
          </button>
        </div>
      </div>

      {/* ================= TAB 1: MY GUILD HALL ================= */}
      {activeTab === 'my_guild' && userGuild && (
        <div className="space-y-6">
          {/* Guild Overview & Total Guild-Wide Experience Command Center */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl bg-slate-900/80 border border-slate-800 p-6 backdrop-blur space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-amber-600 border border-indigo-400/40 flex items-center justify-center text-white shadow-xl relative">
                    <Shield className="w-8 h-8" />
                    {userGuild.globalRank === 1 && (
                      <Crown className="w-5 h-5 text-amber-400 absolute -top-2.5 -right-2.5 drop-shadow-md animate-bounce" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-bold">
                        [{userGuild.tag}]
                      </span>
                      <h2 className="text-xl md:text-2xl font-bold text-white">{userGuild.name}</h2>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                        <Trophy className="w-3 h-3 text-amber-400" />
                        #{userGuild.globalRank || 1} Global Rank
                      </span>
                    </div>
                    <p className="text-slate-400 text-sm mt-1">{userGuild.description}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-400 flex-wrap">
                      <span>🎯 Focus: <strong className="text-slate-200">{userGuild.focus}</strong></span>
                      <span>•</span>
                      <span>👥 Members: <strong className="text-slate-200">{userGuild.memberCount} / {userGuild.maxMembers}</strong></span>
                      <span>•</span>
                      <span>🎖️ Tier: <strong className="text-indigo-300">{userGuild.rankTier || 'Apex Vanguard'}</strong></span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleLeaveGuild}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-700 hover:border-rose-500/30 text-xs flex items-center gap-1.5 transition-colors shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Leave Guild
                </button>
              </div>

              {/* TOTAL GUILD-WIDE ACCUMULATED EXPERIENCE HIGHLIGHT */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-950/70 via-slate-950 to-purple-950/70 border border-indigo-500/30 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <div>
                    <span className="text-[11px] font-bold tracking-wider uppercase text-indigo-400 flex items-center gap-1.5 mb-1">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      TOTAL GUILD-WIDE ACCUMULATED EXPERIENCE
                    </span>
                    <div className="flex items-baseline gap-3">
                      <span className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                        {(userGuild.totalGuildXp || 0).toLocaleString()}
                      </span>
                      <span className="text-sm font-semibold text-indigo-300">Total Accumulated XP</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center min-w-[110px]">
                      <span className="text-[10px] text-slate-400 block flex items-center justify-center gap-1">
                        <Flame className="w-3 h-3 text-amber-400" />
                        Weekly Velocity
                      </span>
                      <span className="text-xs font-bold text-amber-300 block mt-0.5">
                        +{(userGuild.weeklyGuildXp || 0).toLocaleString()} XP
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center min-w-[110px]">
                      <span className="text-[10px] text-slate-400 block flex items-center justify-center gap-1">
                        <Users className="w-3 h-3 text-indigo-400" />
                        Avg / Hunter
                      </span>
                      <span className="text-xs font-bold text-indigo-300 block mt-0.5">
                        ~{(userGuild.avgMemberXp || Math.round((userGuild.totalGuildXp || 0) / Math.max(1, userGuild.memberCount))).toLocaleString()} XP
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress toward next Guild Milestone / Prestige Tier */}
                {(() => {
                  const currentTotal = userGuild.totalGuildXp || 0;
                  const milestoneStep = 50000;
                  const currentTier = Math.floor(currentTotal / milestoneStep) + 1;
                  const nextMilestone = currentTier * milestoneStep;
                  const prevMilestone = (currentTier - 1) * milestoneStep;
                  const progressInTier = currentTotal - prevMilestone;
                  const tierPct = Math.min(100, Math.round((progressInTier / milestoneStep) * 100));

                  return (
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5 text-slate-300">
                        <span className="flex items-center gap-1 font-semibold text-slate-200">
                          <Crown className="w-3.5 h-3.5 text-amber-400" />
                          Prestige Tier {currentTier} Guild Resonance
                        </span>
                        <span className="text-slate-400">
                          {progressInTier.toLocaleString()} / {milestoneStep.toLocaleString()} XP to Tier {currentTier + 1}
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-slate-800/80 overflow-hidden p-0.5 border border-slate-700/50">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 rounded-full transition-all duration-700"
                          style={{ width: `${tierPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}

                {/* Channel Active XP Quick-Action for Members */}
                <div className="mt-4 pt-4 border-t border-indigo-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-slate-300">
                    <span className="font-semibold text-white flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      Channel Discipline XP to Guild Vault
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">
                      Contribute daily training XP directly to elevate [{userGuild.tag}] in global standings!
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {[50, 100, 250, 500].map((amt) => (
                      <button
                        key={amt}
                        onClick={() => handleChannelXpToGuild(amt, 'Daily Discipline Vault Deposit')}
                        disabled={isContributingXp}
                        className="px-2.5 py-1.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 text-xs font-semibold hover:border-indigo-400 transition-all flex items-center gap-1 disabled:opacity-50 active:scale-95"
                      >
                        <Plus className="w-3 h-3" />
                        +{amt} XP
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Guild Level & XP Bar */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Crown className="w-4 h-4 text-amber-400" />
                    Guild Level {userGuild.level}
                  </span>
                  <span className="text-slate-400">
                    {userGuild.xp} / {userGuild.xpMax} Level XP
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (userGuild.xp / userGuild.xpMax) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Active Guild Perks */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Active Guild Brotherhood Perks
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/20">
                    <span className="text-xs text-indigo-300 font-medium block">EXP Boost</span>
                    <span className="text-lg font-bold text-indigo-200">+{userGuild.perks.expBuffPct}%</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">All habit & quest XP</span>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/20">
                    <span className="text-xs text-amber-300 font-medium block">Gold Multiplier</span>
                    <span className="text-lg font-bold text-amber-200">+{userGuild.perks.goldBuffPct}%</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Daily routines</span>
                  </div>
                  <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-500/20">
                    <span className="text-xs text-purple-300 font-medium block">Rest Voucher</span>
                    <span className="text-lg font-bold text-purple-200">-{userGuild.perks.shopDiscountPct}%</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Rest shop discount</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Guild Treasury & War Snapshot */}
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-4">
                  <Coins className="w-4 h-4 text-amber-400" />
                  Guild Treasury & Combat Record
                </h3>

                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-400">Treasury Vault</span>
                    <span className="text-sm font-bold text-amber-400 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" />
                      {userGuild.treasuryGold} Gold
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-400">War Record</span>
                    <span className="text-sm font-bold text-slate-200">
                      <span className="text-emerald-400">{userGuild.warWins}W</span> - <span className="text-rose-400">{userGuild.warLosses}L</span>
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-400">Your War Contribution</span>
                    <span className="text-sm font-bold text-indigo-400">
                      {userWarContribution} DPS Pts
                    </span>
                  </div>

                  {/* Inter-Guild Ranking Deficit / Lead Card */}
                  <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/20">
                    <span className="text-[10px] text-indigo-300 font-semibold uppercase tracking-wider block">
                      Global Competitive Standings
                    </span>
                    <div className="mt-1 flex items-center justify-between text-xs">
                      <span className="text-slate-300">Global Rank</span>
                      <span className="font-bold text-amber-300">#{userGuild.globalRank || 1} of {guilds.length} Guilds</span>
                    </div>
                    {userGuild.xpToNextRank ? (
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                        <span>Gap to Rank Ahead:</span>
                        <span className="font-mono text-rose-300 font-semibold">+{userGuild.xpToNextRank.toLocaleString()} XP needed</span>
                      </div>
                    ) : (
                      <div className="mt-1 text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                        <Crown className="w-3 h-3" />
                        Apex 1st Place Holder globally!
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2 mt-4">
                <button
                  onClick={() => setActiveTab('explore')}
                  className="w-full py-2 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 font-medium text-xs border border-indigo-500/40 flex items-center justify-center gap-2 transition-all"
                >
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  View Global Guild XP Standings
                </button>
                <button
                  onClick={() => setActiveTab('war')}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-medium text-xs shadow-lg flex items-center justify-center gap-2 transition-all"
                >
                  <Swords className="w-4 h-4" />
                  Go to Bi-Monthly War Frontline
                </button>
              </div>
            </div>
          </div>

          {/* Member Contribution Vanguard & Tactical Bulletin */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Guild Member Contribution Vanguard Roster */}
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-400" />
                    Brotherhood Contribution Vanguard ({userGuild.members?.length || 1})
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Ranked by Total Accumulated XP Contribution</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  Guild Total: {(userGuild.totalGuildXp || 0).toLocaleString()} XP
                </span>
              </div>

              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {[...(userGuild.members || [])]
                  .sort((a, b) => (b.totalContribution || 0) - (a.totalContribution || 0))
                  .map((member, idx) => {
                    const totalGuildXp = Math.max(1, userGuild.totalGuildXp || 1);
                    const memberTotal = member.totalContribution || 0;
                    const sharePct = member.xpSharePct || Math.min(100, Math.round((memberTotal / totalGuildXp) * 100));

                    // Contribution Tier
                    let tierBadge = { label: 'Initiate', color: 'bg-slate-800 text-slate-400 border-slate-700' };
                    if (memberTotal >= 10000 || idx === 0) {
                      tierBadge = { label: '👑 Apex Sovereign', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
                    } else if (memberTotal >= 5000) {
                      tierBadge = { label: '💎 Vanguard Elite', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' };
                    } else if (memberTotal >= 1000) {
                      tierBadge = { label: '⚔️ Core Veteran', color: 'bg-purple-500/20 text-purple-300 border-purple-500/40' };
                    }

                    return (
                      <div
                        key={member.id}
                        className={`p-3.5 rounded-xl border flex flex-col gap-2 transition-all ${
                          member.id === user?.id
                            ? 'bg-indigo-950/40 border-indigo-500/50 shadow-md'
                            : 'bg-slate-950/50 border-slate-800/80 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold ${
                                idx === 0
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                                  : idx === 1
                                  ? 'bg-slate-300/20 text-slate-200 border-slate-400/50'
                                  : idx === 2
                                  ? 'bg-amber-700/20 text-amber-500 border-amber-700/50'
                                  : 'bg-slate-800 text-slate-400 border-slate-700'
                              }`}
                            >
                              {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-sm text-slate-200">
                                  {member.name}
                                  {member.id === user?.id && <span className="text-xs text-indigo-400 ml-1">(You)</span>}
                                </span>
                                <span className="text-xs">{member.flag || '🌍'}</span>
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300">
                                  Rank {member.rank}
                                </span>
                                <span className={`px-1.5 py-0.2 rounded text-[10px] font-medium border ${tierBadge.color}`}>
                                  {tierBadge.label}
                                </span>
                              </div>
                              <span className="text-[11px] text-slate-400 block mt-0.5">{member.learningFocus}</span>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-sm font-extrabold text-white block">
                              {memberTotal.toLocaleString()} <span className="text-[10px] font-normal text-indigo-300">XP</span>
                            </span>
                            <span className="text-[10px] text-amber-400 font-medium block">
                              +{member.weeklyContribution || 0} this wk
                            </span>
                          </div>
                        </div>

                        {/* Relative Member Contribution Bar */}
                        <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden flex items-center">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-amber-400 rounded-full"
                            style={{ width: `${Math.max(4, sharePct)}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span>Contribution Share</span>
                          <span className="font-semibold text-slate-300">{sharePct}% of Guild Total</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Guild Live War Room Feed */}
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 md:p-6 flex flex-col justify-between">
              <GuildWarRoom
                guild={userGuild}
                user={user}
                onUpdateUser={onUpdateUser}
                onRefreshGuild={loadData}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB: DEDICATED WAR ROOM & LIVE CHAT ================= */}
      {activeTab === 'war_room' && userGuild && (
        <div className="space-y-6">
          <GuildWarRoom
            guild={userGuild}
            user={user}
            onUpdateUser={onUpdateUser}
            onRefreshGuild={loadData}
          />
        </div>
      )}

      {/* ================= TAB 2: EXPLORE GUILDS & GLOBAL XP LEADERBOARD ================= */}
      {activeTab === 'explore' && (
        <div className="space-y-6">
          {/* View Mode Switcher & Global Header */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-950/60 via-slate-900 to-purple-950/60 border border-indigo-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  GLOBAL GUILD XP LEADERBOARDS
                </span>
                <span className="text-xs text-slate-400">• Dynamic Inter-Guild Rivalry</span>
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-white">
                Total Guild Experience & Standings
              </h2>
              <p className="text-slate-300 text-xs md:text-sm mt-0.5">
                Track and compare total guild-wide experience points accumulated by members across all international guilds.
              </p>
            </div>

            {/* View Mode Toggle Buttons */}
            <div className="flex items-center gap-2 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800 shrink-0">
              <button
                onClick={() => setExploreViewMode('leaderboard')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  exploreViewMode === 'leaderboard'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                XP Leaderboard
              </button>
              <button
                onClick={() => setExploreViewMode('cards')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  exploreViewMode === 'cards'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Guild Directory
              </button>
            </div>
          </div>

          {/* TOP 3 APEX GUILDS PODIUM */}
          {topGuildsPodium.length >= 3 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* #2 Silver */}
              <div className="order-2 md:order-1 rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-950 border border-slate-700/60 p-5 flex flex-col justify-between shadow-lg relative overflow-hidden">
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-1 rounded-full bg-slate-400/20 text-slate-200 border border-slate-400/40 text-xs font-bold flex items-center gap-1">
                    🥈 2ND PLACE
                  </span>
                  <span className="text-xs font-mono text-slate-400">[{topGuildsPodium[1].tag}]</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{topGuildsPodium[1].name}</h3>
                  <span className="text-xs text-slate-400 block">{topGuildsPodium[1].focus}</span>
                  <div className="mt-3 p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">Total Accumulated XP</span>
                    <span className="text-xl font-extrabold text-white">
                      {(topGuildsPodium[1].totalGuildXp || 0).toLocaleString()} <span className="text-xs font-normal text-indigo-300">XP</span>
                    </span>
                    <span className="text-[11px] text-amber-400 block mt-0.5">
                      +{(topGuildsPodium[1].weeklyGuildXp || 0).toLocaleString()} XP this week
                    </span>
                  </div>
                </div>
                <div className="mt-3 text-xs text-rose-300 font-mono">
                  ⚔️ {((topGuildsPodium[0].totalGuildXp || 0) - (topGuildsPodium[1].totalGuildXp || 0)).toLocaleString()} XP behind #1
                </div>
              </div>

              {/* #1 Gold Apex Champion */}
              <div className="order-1 md:order-2 rounded-2xl bg-gradient-to-b from-indigo-950/90 via-slate-900 to-amber-950/40 border-2 border-amber-500/60 p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden transform md:-translate-y-2">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
                <div className="flex items-center justify-between mb-3">
                  <span className="px-3 py-1 rounded-full bg-amber-500/30 text-amber-300 border border-amber-500/60 text-xs font-extrabold flex items-center gap-1.5 shadow-md">
                    👑 1ST PLACE APEX
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-300">[{topGuildsPodium[0].tag}]</span>
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-white">{topGuildsPodium[0].name}</h3>
                  <span className="text-xs text-indigo-200 block">{topGuildsPodium[0].focus}</span>
                  <div className="mt-3 p-3.5 rounded-xl bg-slate-950/90 border border-amber-500/30">
                    <span className="text-[10px] uppercase font-bold text-amber-400 block">Total Accumulated Guild XP</span>
                    <span className="text-2xl font-black text-white">
                      {(topGuildsPodium[0].totalGuildXp || 0).toLocaleString()} <span className="text-xs font-normal text-amber-300">XP</span>
                    </span>
                    <div className="flex items-center justify-between mt-1 text-[11px]">
                      <span className="text-emerald-400 font-semibold">
                        +{(topGuildsPodium[0].weeklyGuildXp || 0).toLocaleString()} XP/wk
                      </span>
                      <span className="text-slate-400">
                        {topGuildsPodium[0].memberCount} Elite Hunters
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 text-xs text-emerald-400 font-semibold flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5" />
                  Reigning Global Apex Syndicate
                </div>
              </div>

              {/* #3 Bronze */}
              <div className="order-3 rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-950 border border-amber-800/40 p-5 flex flex-col justify-between shadow-lg relative overflow-hidden">
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-1 rounded-full bg-amber-700/20 text-amber-500 border border-amber-700/40 text-xs font-bold flex items-center gap-1">
                    🥉 3RD PLACE
                  </span>
                  <span className="text-xs font-mono text-slate-400">[{topGuildsPodium[2].tag}]</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{topGuildsPodium[2].name}</h3>
                  <span className="text-xs text-slate-400 block">{topGuildsPodium[2].focus}</span>
                  <div className="mt-3 p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">Total Accumulated XP</span>
                    <span className="text-xl font-extrabold text-white">
                      {(topGuildsPodium[2].totalGuildXp || 0).toLocaleString()} <span className="text-xs font-normal text-indigo-300">XP</span>
                    </span>
                    <span className="text-[11px] text-amber-400 block mt-0.5">
                      +{(topGuildsPodium[2].weeklyGuildXp || 0).toLocaleString()} XP this week
                    </span>
                  </div>
                </div>
                <div className="mt-3 text-xs text-slate-400 font-mono">
                  Avg ~{(topGuildsPodium[2].avgMemberXp || 0).toLocaleString()} XP / Hunter
                </div>
              </div>
            </div>
          )}

          {/* Search, Filter & Sorting Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guilds by name, tag, or focus..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Sort Standings By:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="totalXp">🔥 Total Accumulated Guild XP (Highest)</option>
                  <option value="weeklyXp">⚡ Weekly XP Velocity</option>
                  <option value="avgXp">👥 Average XP / Member</option>
                  <option value="level">👑 Guild Level</option>
                  <option value="warScore">⚔️ War Frontline Score</option>
                </select>
              </div>

              <span className="text-xs text-slate-400">
                {filteredGuilds.length} Guilds Active
              </span>
            </div>
          </div>

          {/* VIEW MODE 1: GLOBAL TOTAL GUILD XP LEADERBOARD */}
          {exploreViewMode === 'leaderboard' && (
            <div className="space-y-3">
              {filteredGuilds.map((guild, idx) => {
                const isMember = userGuild?.id === guild.id;
                const isFull = guild.memberCount >= guild.maxMembers;
                const rank = idx + 1;
                const totalXp = guild.totalGuildXp || 0;
                const relativePct = Math.min(100, Math.round((totalXp / maxGlobalGuildXp) * 100));
                const topGuild = filteredGuilds[0];
                const xpGapToFirst = (topGuild?.totalGuildXp || 0) - totalXp;

                return (
                  <div
                    key={guild.id}
                    className={`rounded-2xl border p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                      isMember
                        ? 'bg-gradient-to-r from-indigo-950/70 via-slate-900 to-purple-950/70 border-indigo-500/50 shadow-xl'
                        : rank <= 3
                        ? 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                        : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      {/* Rank Position Badge */}
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center text-sm font-extrabold shrink-0 ${
                          rank === 1
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-lg shadow-amber-500/10'
                            : rank === 2
                            ? 'bg-slate-300/20 text-slate-200 border-slate-400/50'
                            : rank === 3
                            ? 'bg-amber-700/20 text-amber-500 border-amber-700/50'
                            : 'bg-slate-900 text-slate-400 border-slate-800'
                        }`}
                      >
                        #{rank}
                      </div>

                      {/* Guild Identity */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-indigo-300 font-mono font-bold text-xs border border-slate-700">
                            [{guild.tag}]
                          </span>
                          <h3 className="font-bold text-white text-base md:text-lg">{guild.name}</h3>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                            Lvl {guild.level}
                          </span>
                          {isMember && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                              Your Guild
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 flex-wrap">
                          <span>🎯 {guild.focus}</span>
                          <span>•</span>
                          <span>👥 {guild.memberCount}/{guild.maxMembers} Members</span>
                          <span>•</span>
                          <span>🎖️ {guild.rankTier || 'Apex Vanguard'}</span>
                          {guild.topContributor && (
                            <>
                              <span>•</span>
                              <span className="text-amber-300 font-medium">
                                👑 Top: {guild.topContributor.name} ({(guild.topContributor.totalContribution || 0).toLocaleString()} XP)
                              </span>
                            </>
                          )}
                        </div>

                        {/* Comparative XP Bar */}
                        <div className="mt-2.5 max-w-md">
                          <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
                            <div
                              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 rounded-full transition-all duration-500"
                              style={{ width: `${Math.max(5, relativePct)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Total Accumulated Experience Metrics */}
                    <div className="flex items-center gap-6 justify-between md:justify-end shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-800">
                      <div className="text-left md:text-right">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                          Total Guild Experience
                        </span>
                        <span className="text-lg md:text-xl font-extrabold text-white tracking-tight">
                          {totalXp.toLocaleString()} <span className="text-xs font-normal text-indigo-300">XP</span>
                        </span>
                        <div className="flex items-center gap-2 md:justify-end text-[11px] mt-0.5">
                          <span className="text-amber-400 font-medium">
                            +{(guild.weeklyGuildXp || 0).toLocaleString()} this wk
                          </span>
                          <span className="text-slate-500">•</span>
                          <span className="text-slate-400">
                            ~{(guild.avgMemberXp || 0).toLocaleString()} avg/member
                          </span>
                        </div>
                        {rank > 1 && xpGapToFirst > 0 ? (
                          <span className="text-[10px] text-rose-300 font-mono block mt-0.5">
                            ⚔️ -{xpGapToFirst.toLocaleString()} XP to #1 Apex
                          </span>
                        ) : rank === 1 ? (
                          <span className="text-[10px] text-emerald-400 font-semibold block mt-0.5">
                            👑 Holding #1 Global Lead
                          </span>
                        ) : null}
                      </div>

                      {/* Action Button */}
                      <div className="shrink-0">
                        {isMember ? (
                          <button
                            onClick={() => setActiveTab('my_guild')}
                            className="px-3.5 py-2 rounded-xl bg-indigo-500/20 text-indigo-300 font-semibold text-xs border border-indigo-500/30 flex items-center gap-1 hover:bg-indigo-500/30 transition-all"
                          >
                            <Shield className="w-3.5 h-3.5" />
                            Brotherhood
                          </button>
                        ) : (
                          <button
                            onClick={() => handleJoinGuild(guild.id)}
                            disabled={isFull}
                            className={`px-4 py-2 rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5 ${
                              isFull
                                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-md shadow-indigo-500/20 active:scale-95'
                            }`}
                          >
                            {isFull ? 'Full' : 'Join Guild'}
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* VIEW MODE 2: GUILD DIRECTORY CARDS */}
          {exploreViewMode === 'cards' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              {filteredGuilds.map((guild, idx) => {
                const isMember = userGuild?.id === guild.id;
                const isFull = guild.memberCount >= guild.maxMembers;
                const rank = idx + 1;

                return (
                  <div
                    key={guild.id}
                    className={`rounded-2xl border p-6 flex flex-col justify-between transition-all ${
                      isMember
                        ? 'bg-gradient-to-b from-slate-900 to-indigo-950/40 border-indigo-500/40 shadow-lg'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-indigo-400 relative">
                            <Shield className="w-6 h-6" />
                            <span className="absolute -top-2 -left-2 px-1.5 py-0.2 rounded-full bg-slate-900 text-[10px] font-bold border border-slate-700 text-amber-300">
                              #{rank}
                            </span>
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-slate-800 text-indigo-300 font-mono font-bold text-xs border border-slate-700">
                                [{guild.tag}]
                              </span>
                              <h3 className="font-bold text-white text-base md:text-lg">{guild.name}</h3>
                            </div>
                            <span className="text-xs text-slate-400">🎯 {guild.focus}</span>
                          </div>
                        </div>

                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                          Lvl {guild.level}
                        </span>
                      </div>

                      <p className="text-slate-300 text-xs mt-3 leading-relaxed">
                        {guild.description}
                      </p>

                      {/* Total Guild XP & Weekly Stats */}
                      <div className="mt-4 p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/20 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-indigo-300 font-semibold uppercase block">
                            Total Accumulated Guild XP
                          </span>
                          <span className="text-sm font-bold text-white">
                            {(guild.totalGuildXp || 0).toLocaleString()} XP
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 block">Weekly Velocity</span>
                          <span className="text-xs font-bold text-amber-300">
                            +{(guild.weeklyGuildXp || 0).toLocaleString()} XP
                          </span>
                        </div>
                      </div>

                      {/* Stats & Perks */}
                      <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-800/80 text-center">
                        <div className="p-2 rounded-lg bg-slate-950/60">
                          <span className="text-[10px] text-slate-400 block">Members</span>
                          <span className="text-xs font-bold text-slate-200">
                            {guild.memberCount}/{guild.maxMembers}
                          </span>
                        </div>
                        <div className="p-2 rounded-lg bg-slate-950/60">
                          <span className="text-[10px] text-slate-400 block">War Record</span>
                          <span className="text-xs font-bold text-emerald-400">
                            {guild.warWins}W - {guild.warLosses}L
                          </span>
                        </div>
                        <div className="p-2 rounded-lg bg-slate-950/60">
                          <span className="text-[10px] text-slate-400 block">EXP Buff</span>
                          <span className="text-xs font-bold text-indigo-300">
                            +{guild.perks.expBuffPct}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        Min Requirement: <strong className="text-slate-200">Rank {guild.minRank}+</strong>
                      </span>

                      {isMember ? (
                        <span className="px-3 py-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 font-semibold text-xs border border-indigo-500/30 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Current Guild
                        </span>
                      ) : (
                        <button
                          onClick={() => handleJoinGuild(guild.id)}
                          disabled={isFull}
                          className={`px-4 py-1.5 rounded-lg font-medium text-xs transition-all ${
                            isFull
                              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md'
                          }`}
                        >
                          {isFull ? 'Guild Full' : 'Join Guild'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: BI-MONTHLY GUILD WARS ================= */}
      {activeTab === 'war' && warData && (
        <div className="space-y-6">
          {/* Active War Season Header */}
          <div className="rounded-2xl bg-gradient-to-r from-amber-950/60 via-slate-900 to-purple-950/60 border border-amber-500/30 p-6 md:p-8 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                    <Swords className="w-3.5 h-3.5" />
                    TWICE-MONTHLY GUILD WAR TOURNAMENT
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {warData.cycleLabel}
                  </span>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-white">
                  {warData.seasonName}
                </h2>
                <p className="text-slate-300 text-sm mt-1 max-w-xl">
                  Guilds battle twice each month for apex supremacy. Deploy discipline frontline points,
                  inflict cumulative World Boss damage, and claim bi-monthly victory bounties.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-amber-500/30 text-center min-w-[180px]">
                <span className="text-xs text-amber-300 font-semibold uppercase tracking-wider flex items-center justify-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  War Resolution In
                </span>
                <span className="text-2xl font-bold text-white block mt-1">
                  {warData.daysRemaining} Days
                </span>
                <span className="text-[10px] text-slate-400">Scheduled bi-monthly reset</span>
              </div>
            </div>

            {/* Live Tug-of-War Score Bar */}
            <div className="mt-8 p-5 rounded-xl bg-slate-950/80 border border-slate-800">
              <div className="flex items-center justify-between text-sm font-bold mb-3">
                <div className="flex items-center gap-2 text-indigo-300">
                  <Shield className="w-4 h-4" />
                  <span>[{warData.guild1.tag}] {warData.guild1.name}</span>
                  <span className="text-white font-mono">({warData.guild1.score} Pts)</span>
                </div>
                <span className="text-xs text-amber-400 uppercase font-mono tracking-wider">VS</span>
                <div className="flex items-center gap-2 text-purple-300">
                  <span className="text-white font-mono">({warData.guild2.score} Pts)</span>
                  <span>[{warData.guild2.tag}] {warData.guild2.name}</span>
                  <Shield className="w-4 h-4" />
                </div>
              </div>

              {/* Progress Bar */}
              {(() => {
                const total = warData.guild1.score + warData.guild2.score || 1;
                const pct1 = Math.round((warData.guild1.score / total) * 100);
                return (
                  <div className="w-full h-4 rounded-full bg-slate-800 overflow-hidden flex">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-blue-500 transition-all duration-500"
                      style={{ width: `${pct1}%` }}
                    />
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-rose-500 transition-all duration-500"
                      style={{ width: `${100 - pct1}%` }}
                    />
                  </div>
                );
              })()}
            </div>

            {/* Action Assault & Claim Spoils */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <span>Your War Battle Impact:</span>
                <strong className="text-amber-300 font-mono text-sm">+{userWarContribution} Pts</strong>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleWarAssault}
                  disabled={isContributing}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 text-white font-medium text-xs shadow-lg flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
                >
                  <Swords className="w-3.5 h-3.5" />
                  {isContributing ? 'Deploying...' : 'Deploy War Assault (+75 Pts)'}
                </button>

                <button
                  onClick={handleClaimWarReward}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium text-xs shadow-lg flex items-center gap-1.5 transition-all active:scale-95"
                >
                  <Gift className="w-3.5 h-3.5" />
                  Claim Bi-Monthly War Spoils
                </button>
              </div>
            </div>
          </div>

          {/* 3 Frontlines Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Front 1: Discipline Frontline */}
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5">
              <div className="flex items-center gap-2 text-indigo-300 text-sm font-semibold mb-2">
                <Target className="w-4 h-4" />
                Frontline 1: Habit Disciplines
              </div>
              <p className="text-xs text-slate-400 mb-4">
                Earned via daily check-ins, morning awakenings, and zero-compromise habits.
              </p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>[{warData.guild1.tag}] Clears:</span>
                  <strong className="text-indigo-400">{warData.frontlines.disciplineScore1} Pts</strong>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>[{warData.guild2.tag}] Clears:</span>
                  <strong className="text-purple-400">{warData.frontlines.disciplineScore2} Pts</strong>
                </div>
              </div>
            </div>

            {/* Front 2: Calamity Raid Boss Defense */}
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5">
              <div className="flex items-center gap-2 text-rose-300 text-sm font-semibold mb-2">
                <Flame className="w-4 h-4" />
                Frontline 2: World Titan Raid
              </div>
              <p className="text-xs text-slate-400 mb-4">
                World Boss: <strong>{warData.raidBoss.name}</strong>
              </p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Boss Health:</span>
                  <strong className="text-rose-400">{warData.raidBoss.hpCurrent} / {warData.raidBoss.hpMax} HP</strong>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 to-amber-500"
                    style={{ width: `${(warData.raidBoss.hpCurrent / warData.raidBoss.hpMax) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Front 3: Tactical Focus Operations */}
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5">
              <div className="flex items-center gap-2 text-cyan-300 text-sm font-semibold mb-2">
                <Zap className="w-4 h-4" />
                Frontline 3: Deep Focus Minutes
              </div>
              <p className="text-xs text-slate-400 mb-4">
                Earned via uninterrupted focus timers and completed routine milestones.
              </p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>[{warData.guild1.tag}] Focus:</span>
                  <strong className="text-cyan-400">{warData.frontlines.tacticalScore1} Pts</strong>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>[{warData.guild2.tag}] Focus:</span>
                  <strong className="text-purple-400">{warData.frontlines.tacticalScore2} Pts</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Bi-Monthly War Rewards Structure */}
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-4">
              <Trophy className="w-4 h-4 text-amber-400" />
              Bi-Monthly Victory Gifts & Spoils (Distributed Twice Every Month)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-950/60 border border-amber-500/20">
                <span className="text-xs text-amber-300 font-semibold block">Winner Gold Bounty</span>
                <span className="text-xl font-bold text-amber-200 mt-1 block">+{warData.rewards.winnerGold} Gold</span>
                <span className="text-[11px] text-slate-400 mt-1 block">Credited to every active member</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-indigo-500/20">
                <span className="text-xs text-indigo-300 font-semibold block">Double XP Charges</span>
                <span className="text-xl font-bold text-indigo-200 mt-1 block">+{warData.rewards.winnerDoubleXp} Crystals</span>
                <span className="text-[11px] text-slate-400 mt-1 block">2x XP multiplier charges</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-purple-500/20">
                <span className="text-xs text-purple-300 font-semibold block">Rest Shop Voucher</span>
                <span className="text-xl font-bold text-purple-200 mt-1 block">-{warData.rewards.winnerDiscountPct}% Off</span>
                <span className="text-[11px] text-slate-400 mt-1 block">Applied to all Rest Shop items</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-emerald-500/20">
                <span className="text-xs text-emerald-300 font-semibold block">Guild EXP Vault</span>
                <span className="text-xl font-bold text-emerald-200 mt-1 block">+{warData.rewards.winnerGuildXp} Guild XP</span>
                <span className="text-[11px] text-slate-400 mt-1 block">Unlocks higher tier perks</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: ANTI-CHEAT & SYSTEM INTEGRITY ================= */}
      {activeTab === 'anticheat' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-slate-900/80 border border-emerald-500/30 p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" />
                    ANTI-CHEAT ENGINE v2.4 ACTIVE
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-300">
                    STATUS: {antiCheatReport.statusText}
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-white">System Integrity & Anti-Cheat Shield</h2>
                <p className="text-slate-300 text-sm mt-1 max-w-2xl">
                  DARTH // SYSTEM enforces rigorous biological rate caps, spam-click mitigation,
                  tamper-proof timestamp validations, and cryptographic action verification to ensure 100% fair global competition.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-500/30 text-center min-w-[160px]">
                <span className="text-xs text-emerald-300 font-semibold uppercase tracking-wider block">
                  Integrity Score
                </span>
                <span className="text-3xl font-bold text-emerald-400 block mt-1">
                  {antiCheatReport.integrityScore}%
                </span>
                <span className="text-[10px] text-slate-400">{antiCheatReport.tamperCount} Tamper Flags</span>
              </div>
            </div>

            {/* Anti-Cheat Specifications */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-xs font-semibold text-slate-300 block mb-1">⏱️ Minimum Action Latency</span>
                <p className="text-xs text-slate-400">
                  Enforces &ge;350ms between state alterations to prevent bot scripts and rapid spam clicks.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-xs font-semibold text-slate-300 block mb-1">🧬 Hourly Biological XP Ceiling</span>
                <p className="text-xs text-slate-400">
                  Limits non-boss XP accrual to 900 XP/hr to verify authentic human deliberate practice.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-xs font-semibold text-slate-300 block mb-1">🛡️ Cryptographic Integrity Checksums</span>
                <p className="text-xs text-slate-400">
                  Every completed quest and habit is hashed against server session tokens before validation.
                </p>
              </div>
            </div>

            {/* Audit Log Stream */}
            <div className="mt-6">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Live Verification Audit Stream
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {antiCheatReport.auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                          log.status === 'VERIFIED'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {log.status}
                      </span>
                      <span className="font-mono text-slate-300">{log.action}</span>
                      <span className="text-slate-400 text-[11px]">- {log.detail}</span>
                    </div>
                    <span className="text-[10px] text-slate-500">{log.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: CREATE GUILD / CLUB ================= */}
      {isCreatingGuild && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-indigo-500/30 p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <Shield className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-white text-lg">Found a New Guild / Club</h3>
              </div>
              <button
                onClick={() => setIsCreatingGuild(false)}
                className="text-slate-400 hover:text-slate-200 text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateGuild} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Guild / Club Name
                </label>
                <input
                  type="text"
                  required
                  value={newGuildName}
                  onChange={(e) => setNewGuildName(e.target.value)}
                  placeholder="e.g. Cyber Vanguard Syndicate"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Guild Tag (2-5 Chars)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    value={newGuildTag}
                    onChange={(e) => setNewGuildTag(e.target.value.toUpperCase())}
                    placeholder="e.g. CYBER"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Minimum Entry Rank
                  </label>
                  <select
                    value={newGuildMinRank}
                    onChange={(e) => setNewGuildMinRank(e.target.value as HunterRank)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="E">Rank E (Open to all)</option>
                    <option value="D">Rank D</option>
                    <option value="C">Rank C</option>
                    <option value="B">Rank B</option>
                    <option value="A">Rank A</option>
                    <option value="S">Rank S (Monarch Only)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Primary Focus / Archetype
                </label>
                <input
                  type="text"
                  value={newGuildFocus}
                  onChange={(e) => setNewGuildFocus(e.target.value)}
                  placeholder="e.g. Distributed Systems & High-Intensity Calisthenics"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Guild Manifesto & Mission
                </label>
                <textarea
                  rows={3}
                  value={newGuildDescription}
                  onChange={(e) => setNewGuildDescription(e.target.value)}
                  placeholder="Describe your guild's code of conduct and core discipline..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreatingGuild(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-medium shadow-lg"
                >
                  Confirm & Create Guild
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
