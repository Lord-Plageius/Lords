import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Swords,
  Shield,
  Trophy,
  Flame,
  Zap,
  Crown,
  Send,
  Pin,
  PinOff,
  Sparkles,
  PartyPopper,
  Radio,
  Clock,
  CheckCircle2,
  ChevronDown,
  Filter,
  RefreshCw,
  Target,
  Award,
  Users,
  Smile,
  AlertCircle,
  Search,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile, Guild, GuildMessage, HunterRank } from '../types';
import { api } from '../services/api';

interface GuildWarRoomProps {
  guild: Guild;
  user: UserProfile | null;
  onUpdateUser?: (updates: Partial<UserProfile>) => void;
  onRefreshGuild?: () => void;
}

const STRATEGY_PRESETS = [
  {
    target: '05:00 UTC Dawn Awakening Strike',
    description: 'Coordinate all daily morning habits & cold exposure at 05:00 UTC to unlock the early 1.5x War Resonance multiplier.',
    icon: '⚔️',
  },
  {
    target: 'Synchronized 90-Min Deep Focus Raid',
    description: 'All hunters lock in for 90 minutes of zero-distraction deep work. Post completion logs to trigger syndicate bonus points.',
    icon: '⚡',
  },
  {
    target: 'Calisthenics Volume & Metabolic Assault',
    description: 'Execute 100 push-ups, 50 pull-ups, or 5km run block before the mid-day war score tally.',
    icon: '🔥',
  },
  {
    target: 'Night Streak & Habit Vault Defense',
    description: 'Ensure 100% habit completion across the entire roster before midnight to prevent score decay.',
    icon: '🛡️',
  },
];

const VICTORY_PRESETS = [
  {
    title: 'S-Rank Gate Sovereign Slayer',
    xp: 1500,
    boss: 'Igris Bloodred Sovereign',
    desc: 'Obliterated the high-rank dungeon gate with zero damage taken.',
  },
  {
    title: '30-Day Unbroken Habit Streak',
    xp: 1000,
    desc: 'Maintained 100% daily system compliance for 30 consecutive days.',
  },
  {
    title: 'Hunter Rank Elevation Milestone',
    xp: 800,
    desc: 'Leveled up core hunter rank and unlocked tier mastery perks.',
  },
  {
    title: 'Daily 100% Perfect Discipline Score',
    xp: 500,
    desc: 'Completed all scheduled habits, fitness sets, and focus sprints today.',
  },
];

export const GuildWarRoom: React.FC<GuildWarRoomProps> = ({
  guild,
  user,
  onUpdateUser,
  onRefreshGuild,
}) => {
  const [messages, setMessages] = useState<GuildMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'strategy' | 'victory' | 'pinned'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [leaderOnly, setLeaderOnly] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [msgType, setMsgType] = useState<'general' | 'strategy' | 'victory_celebration'>('general');
  const [strategyTarget, setStrategyTarget] = useState('');
  const [isStrategyModalOpen, setIsStrategyModalOpen] = useState(false);
  const [isVictoryModalOpen, setIsVictoryModalOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Victory Form State
  const [vicTitle, setVicTitle] = useState(VICTORY_PRESETS[0].title);
  const [vicXp, setVicXp] = useState(VICTORY_PRESETS[0].xp);
  const [vicDesc, setVicDesc] = useState(VICTORY_PRESETS[0].desc);
  const [vicStreak, setVicStreak] = useState(user?.streak || 14);

  // Strategy Form State
  const [stratTarget, setStratTarget] = useState(STRATEGY_PRESETS[0].target);
  const [stratDesc, setStratDesc] = useState(STRATEGY_PRESETS[0].description);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isMasterOrOfficer = user?.guildRole === 'Master' || user?.guildRole === 'Officer';

  // Helper to highlight matching text in messages
  const highlightMatch = (text: string, query: string) => {
    if (!query.trim() || !text) return text;
    const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark
          key={i}
          className="bg-amber-400/30 text-amber-200 px-1 py-0.5 rounded font-semibold border-b border-amber-400/60"
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  const fetchMessages = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const res = await api.getGuildMessages(guild.id);
      if (res.success && res.messages) {
        setMessages(res.messages);
      }
    } catch (e) {
      console.error('Failed to load guild war room messages:', e);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages(true);
    // Real-time polling every 3.5 seconds
    const interval = setInterval(() => {
      fetchMessages(false);
    }, 3500);

    return () => clearInterval(interval);
  }, [guild.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const showToast = (text: string) => {
    setActionNotice(text);
    setTimeout(() => setActionNotice(null), 4000);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || sending) return;

    const payload = {
      content: chatInput.trim(),
      type: msgType,
      strategyTarget: msgType === 'strategy' ? strategyTarget : undefined,
    };

    setSending(true);
    try {
      // Optimistic update
      const optimisticMsg: GuildMessage = {
        id: 'opt_' + Date.now(),
        guildId: guild.id,
        authorId: user?.id || 'temp',
        authorName: user?.name || 'Awakened Hunter',
        authorRank: user?.difficulty || 'E',
        authorRole: (user?.guildRole as any) || 'Member',
        authorAvatar: user?.avatar,
        country: user?.country || 'Global',
        flag: user?.country === 'Kenya' ? '🇰🇪' : user?.country === 'USA' ? '🇺🇸' : '🌍',
        content: chatInput.trim(),
        type: msgType,
        strategyTarget: msgType === 'strategy' ? strategyTarget : undefined,
        reactions: {},
        pinned: false,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, optimisticMsg]);
      setChatInput('');
      setStrategyTarget('');
      setMsgType('general');
      scrollToBottom();

      const res = await api.sendGuildMessage(guild.id, payload);
      if (res.success && res.messages) {
        setMessages(res.messages);
        showToast('📡 Transmission broadcasted to Guild War Room.');
      }
    } catch (err) {
      console.error('Failed to send transmission:', err);
      showToast('Failed to broadcast transmission.');
    } finally {
      setSending(false);
    }
  };

  const handleBroadcastStrategyModal = async () => {
    if (!stratDesc.trim()) return;
    setSending(true);
    try {
      const res = await api.sendGuildMessage(guild.id, {
        content: stratDesc.trim(),
        type: 'strategy',
        strategyTarget: stratTarget,
      });

      if (res.success && res.messages) {
        setMessages(res.messages);
        setIsStrategyModalOpen(false);
        confetti({ particleCount: 60, spread: 55, origin: { y: 0.7 } });
        showToast(`⚔️ War Strategy Proposed: ${stratTarget}`);
        scrollToBottom();
      }
    } catch (e) {
      showToast('Failed to broadcast strategy.');
    } finally {
      setSending(false);
    }
  };

  const handleBroadcastVictoryModal = async () => {
    if (!vicDesc.trim()) return;
    setSending(true);
    try {
      const res = await api.sendGuildMessage(guild.id, {
        content: vicDesc.trim(),
        type: 'victory_celebration',
        celebrationData: {
          achievementTitle: vicTitle,
          xpGained: vicXp,
          streak: vicStreak,
        },
      });

      if (res.success && res.messages) {
        setMessages(res.messages);
        setIsVictoryModalOpen(false);
        confetti({
          particleCount: 110,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#8b5cf6', '#06b6d4', '#10b981'],
        });
        showToast(`🏆 VICTORY BROADCASTED! +${vicXp} XP bonus to Guild.`);
        if (onRefreshGuild) onRefreshGuild();
        scrollToBottom();
      }
    } catch (e) {
      showToast('Failed to broadcast victory celebration.');
    } finally {
      setSending(false);
    }
  };

  const handleReact = async (messageId: string, emoji: string) => {
    // Optimistic reaction
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id === messageId) {
          const current = msg.reactions || {};
          return {
            ...msg,
            reactions: {
              ...current,
              [emoji]: (current[emoji] || 0) + 1,
            },
          };
        }
        return msg;
      })
    );

    try {
      await api.reactToGuildMessage(guild.id, messageId, emoji);
    } catch (e) {
      console.error('Failed to react:', e);
    }
  };

  const handleTogglePin = async (messageId: string) => {
    try {
      const res = await api.togglePinGuildMessage(guild.id, messageId);
      if (res.success) {
        setMessages((prev) =>
          prev.map((msg) => (msg.id === messageId ? { ...msg, pinned: res.pinned } : msg))
        );
        showToast(res.message || 'Directive updated.');
      }
    } catch (e) {
      console.error('Failed to toggle pin:', e);
    }
  };

  const filteredMessages = useMemo(() => {
    return messages.filter((msg) => {
      // Type/channel filter
      if (filter === 'strategy' && msg.type !== 'strategy' && msg.type !== 'war_briefing') return false;
      if (filter === 'victory' && msg.type !== 'victory_celebration') return false;
      if (filter === 'pinned' && !msg.pinned) return false;

      // Leader/Officer only filter
      if (leaderOnly && msg.authorRole !== 'Master' && msg.authorRole !== 'Officer') return false;

      // Search query match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const contentMatch = msg.content.toLowerCase().includes(q);
        const authorMatch = msg.authorName.toLowerCase().includes(q);
        const targetMatch = msg.strategyTarget?.toLowerCase().includes(q);
        const achievementMatch = msg.celebrationData?.achievementTitle?.toLowerCase().includes(q);
        const bossMatch = msg.celebrationData?.bossDefeated?.toLowerCase().includes(q);
        const roleMatch = msg.authorRole?.toLowerCase().includes(q);

        if (!contentMatch && !authorMatch && !targetMatch && !achievementMatch && !bossMatch && !roleMatch) {
          return false;
        }
      }

      return true;
    });
  }, [messages, filter, leaderOnly, searchQuery]);

  const pinnedDirectives = messages.filter((m) => m.pinned);
  const leaderMessageCount = messages.filter((m) => m.authorRole === 'Master' || m.authorRole === 'Officer').length;

  return (
    <div className="space-y-4">
      {/* Top War Room Header & Live Status */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/80 border border-indigo-500/20 p-4 md:p-6 backdrop-blur shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-amber-500 p-0.5 shadow-lg">
                <div className="w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center">
                  <Swords className="w-6 h-6 text-indigo-400 animate-pulse" />
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-slate-900"></span>
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  [{guild.tag}] REAL-TIME WAR ROOM
                </span>
                <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                  <Radio className="w-3 h-3 animate-pulse" /> Live Tactical Link
                </span>
              </div>
              <h2 className="text-lg md:text-xl font-bold text-white tracking-tight mt-0.5">
                {guild.name} Tactical Strategy & Victory Broadcasts
              </h2>
            </div>
          </div>

          {/* Quick Action Trigger Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsStrategyModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
            >
              <Target className="w-3.5 h-3.5 text-indigo-400" />
              Propose War Strategy
            </button>

            <button
              onClick={() => setIsVictoryModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 border border-amber-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
            >
              <PartyPopper className="w-3.5 h-3.5 text-amber-400" />
              Broadcast Victory
            </button>

            <button
              onClick={() => fetchMessages(true)}
              title="Refresh Transmissions"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Action Notice Alert */}
        {actionNotice && (
          <div className="mt-3 p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-200 text-xs flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* Pinned Directives Carousel / Bar */}
        {pinnedDirectives.length > 0 && (
          <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-rose-950/40 via-purple-950/40 to-slate-950/60 border border-rose-500/30">
            <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider mb-1.5">
              <Pin className="w-3.5 h-3.5 fill-rose-400" />
              <span>ACTIVE COMMAND DIRECTIVES ({pinnedDirectives.length})</span>
            </div>
            <div className="space-y-2">
              {pinnedDirectives.map((pin) => (
                <div key={pin.id} className="text-xs text-slate-200 flex items-start justify-between gap-3">
                  <div>
                    <span className="font-semibold text-rose-300 mr-2">[{pin.authorName} - {pin.authorRole}]:</span>
                    <span>{highlightMatch(pin.content, searchQuery)}</span>
                    {pin.strategyTarget && (
                      <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-300 font-mono">
                        Target: {highlightMatch(pin.strategyTarget, searchQuery)}
                      </span>
                    )}
                  </div>
                  {isMasterOrOfficer && (
                    <button
                      onClick={() => handleTogglePin(pin.id)}
                      className="text-slate-400 hover:text-rose-300 text-[10px] shrink-0"
                    >
                      Unpin
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search & Strategic Query Bar */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2.5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            {/* Search Input Box */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search instructions, tactics, leader orders, or keywords (e.g. Dawn, Deep Focus, Gate)..."
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-950/80 border border-slate-700/80 text-xs md:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  title="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white rounded-md transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Leader Directives Toggle */}
            <button
              onClick={() => setLeaderOnly(!leaderOnly)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition-all border ${
                leaderOnly
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-md shadow-amber-500/10 font-bold'
                  : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 border-slate-800 hover:border-slate-700'
              }`}
            >
              <Crown className={`w-3.5 h-3.5 ${leaderOnly ? 'text-amber-400' : 'text-slate-400'}`} />
              <span>Leader Directives Only</span>
              {leaderMessageCount > 0 && (
                <span className={`px-1.5 py-0.2 rounded text-[10px] ${
                  leaderOnly ? 'bg-amber-400/30 text-amber-200 font-mono' : 'bg-slate-800 text-slate-400'
                }`}>
                  {leaderMessageCount}
                </span>
              )}
            </button>
          </div>

          {/* Quick Search Tag Suggestions */}
          <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-slate-400">
            <span className="text-slate-500 shrink-0 flex items-center gap-1">
              <SlidersHorizontal className="w-3 h-3" /> Quick filters:
            </span>
            {[
              { label: '🌅 Dawn Assault', term: 'Dawn' },
              { label: '⚡ Deep Focus', term: 'Deep Focus' },
              { label: '🔥 Streak Defenses', term: 'Streak' },
              { label: '🏰 Gate Sovereign', term: 'Sovereign' },
              { label: '⚔️ Calisthenics Volume', term: 'Calisthenics' },
            ].map((chip) => (
              <button
                key={chip.term}
                onClick={() => setSearchQuery(searchQuery === chip.term ? '' : chip.term)}
                className={`px-2 py-0.5 rounded-lg border text-[10px] font-medium transition-all ${
                  searchQuery.toLowerCase() === chip.term.toLowerCase()
                    ? 'bg-indigo-600/40 text-indigo-200 border-indigo-500/60 shadow-sm'
                    : 'bg-slate-950/40 text-slate-400 border-slate-800/80 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {chip.label}
              </button>
            ))}
            {(searchQuery || leaderOnly) && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setLeaderOnly(false);
                }}
                className="ml-auto text-[10px] text-rose-400 hover:text-rose-300 underline font-semibold flex items-center gap-1 shrink-0"
              >
                Reset Search Filters
              </button>
            )}
          </div>

          {/* Search Result Summary Badge */}
          {(searchQuery.trim() || leaderOnly) && (
            <div className="p-2 rounded-lg bg-indigo-950/40 border border-indigo-500/30 flex items-center justify-between text-xs text-slate-300 animate-fadeIn">
              <span className="flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5 text-indigo-400" />
                <span>
                  Found <strong className="text-amber-300">{filteredMessages.length}</strong> matching transmission{filteredMessages.length === 1 ? '' : 's'}
                  {searchQuery && <> for &quot;<span className="text-white font-semibold">{searchQuery}</span>&quot;</>}
                  {leaderOnly && <> from <span className="text-amber-300 font-semibold">Guild Masters / Officers</span></>}
                </span>
              </span>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setLeaderOnly(false);
                }}
                className="text-[10px] text-slate-400 hover:text-white px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Channel Filter Pills */}
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-800/80 overflow-x-auto">
          <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0 mr-1">
            <Filter className="w-3 h-3" /> Channel:
          </span>
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all shrink-0 ${
              filter === 'all'
                ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-600/30'
                : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            🌐 All ({messages.length})
          </button>
          <button
            onClick={() => setFilter('strategy')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all shrink-0 flex items-center gap-1.5 ${
              filter === 'strategy'
                ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-600/30'
                : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Swords className="w-3 h-3 text-cyan-400" />
            War Strategies ({messages.filter((m) => m.type === 'strategy' || m.type === 'war_briefing').length})
          </button>
          <button
            onClick={() => setFilter('victory')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all shrink-0 flex items-center gap-1.5 ${
              filter === 'victory'
                ? 'bg-amber-600 text-white font-semibold shadow-md shadow-amber-600/30'
                : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="w-3 h-3 text-amber-400" />
            Victories ({messages.filter((m) => m.type === 'victory_celebration').length})
          </button>
          {pinnedDirectives.length > 0 && (
            <button
              onClick={() => setFilter('pinned')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all shrink-0 flex items-center gap-1.5 ${
                filter === 'pinned'
                  ? 'bg-rose-600 text-white font-semibold shadow-md shadow-rose-600/30'
                  : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Pin className="w-3 h-3 text-rose-400" />
              Pinned Directives ({pinnedDirectives.length})
            </button>
          )}
        </div>
      </div>

      {/* Main War Room Chat Feed */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 md:p-6 backdrop-blur flex flex-col justify-between min-h-[460px] max-h-[620px]">
        {/* Messages Stream */}
        <div className="overflow-y-auto pr-2 space-y-3.5 mb-4 flex-1">
          {loading && messages.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500 text-xs">
              <RefreshCw className="w-6 h-6 animate-spin text-indigo-400 mb-2" />
              Establishing live tactical transmission uplink...
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center p-6 space-y-3 text-slate-400 text-xs">
              <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-500 border border-slate-700">
                <Search className="w-6 h-6 text-slate-400" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-200">
                  {searchQuery || leaderOnly ? 'No Matching Transmissions Found' : 'No Transmissions in Channel'}
                </h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                  {searchQuery || leaderOnly
                    ? `No messages match "${searchQuery || 'Leader Directives'}". Check for typos or reset your search filters.`
                    : 'Propose the first strategy or broadcast a victory to rally the guild!'}
                </p>
              </div>
              {(searchQuery || leaderOnly) && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setLeaderOnly(false);
                    setFilter('all');
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 text-xs font-semibold transition-all"
                >
                  Reset Search & Filters
                </button>
              )}
            </div>
          ) : (
            filteredMessages.map((msg) => {
              const isOwn = msg.authorId === user?.id;
              const isVictory = msg.type === 'victory_celebration';
              const isStrategy = msg.type === 'strategy' || msg.type === 'war_briefing';

              return (
                <div
                  key={msg.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isVictory
                      ? 'bg-gradient-to-r from-amber-950/30 via-purple-950/20 to-slate-950/60 border-amber-500/40 shadow-lg shadow-amber-500/5'
                      : isStrategy
                      ? 'bg-gradient-to-r from-indigo-950/40 via-slate-950/60 to-slate-950/60 border-indigo-500/30'
                      : isOwn
                      ? 'bg-indigo-950/20 border-indigo-500/20'
                      : 'bg-slate-950/60 border-slate-800/80'
                  }`}
                >
                  {/* Message Header */}
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-white flex items-center gap-1.5">
                        {highlightMatch(msg.authorName, searchQuery)}
                        {msg.flag && <span className="text-xs">{msg.flag}</span>}
                      </span>

                      <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-slate-800 text-amber-300 border border-amber-500/20">
                        Rank {msg.authorRank}
                      </span>

                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 ${
                          msg.authorRole === 'Master'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : msg.authorRole === 'Officer'
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {msg.authorRole === 'Master' && <Crown className="w-3 h-3 text-amber-400" />}
                        {msg.authorRole}
                      </span>

                      {/* Transmission Type Badge */}
                      {isVictory && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                          <Trophy className="w-3 h-3 text-amber-400" /> VICTORY CELEBRATION
                        </span>
                      )}

                      {isStrategy && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 flex items-center gap-1">
                          <Swords className="w-3 h-3 text-indigo-400" /> WAR STRATEGY
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-500">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>

                      {isMasterOrOfficer && (
                        <button
                          onClick={() => handleTogglePin(msg.id)}
                          title={msg.pinned ? 'Unpin directive' : 'Pin to top of War Room'}
                          className={`p-1 rounded hover:bg-slate-800 text-xs transition-colors ${
                            msg.pinned ? 'text-rose-400' : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          {msg.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Strategy Target Tag */}
                  {msg.strategyTarget && (
                    <div className="mb-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-950/60 border border-indigo-500/40 text-xs font-mono font-bold text-indigo-200">
                      <Target className="w-3.5 h-3.5 text-indigo-400" />
                      Target Objective: {highlightMatch(msg.strategyTarget, searchQuery)}
                    </div>
                  )}

                  {/* Victory Card Embed */}
                  {msg.celebrationData && (
                    <div className="mb-2 p-3 rounded-xl bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-slate-900 border border-amber-500/30 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                          <Award className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-amber-200">
                            {msg.celebrationData.achievementTitle ? highlightMatch(msg.celebrationData.achievementTitle, searchQuery) : 'High Milestone Achieved!'}
                          </h4>
                          <div className="flex items-center gap-2 text-[11px] text-slate-300 mt-0.5">
                            {msg.celebrationData.xpGained && (
                              <span className="text-amber-400 font-semibold">
                                +{msg.celebrationData.xpGained} XP
                              </span>
                            )}
                            {msg.celebrationData.streak && (
                              <span>🔥 {msg.celebrationData.streak}-Day Streak</span>
                            )}
                            {msg.celebrationData.bossDefeated && (
                              <span className="text-rose-300">⚔️ Slain: {highlightMatch(msg.celebrationData.bossDefeated, searchQuery)}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          confetti({ particleCount: 50, spread: 40 });
                          handleReact(msg.id, '🔥');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold flex items-center gap-1 active:scale-95 transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        Salute Victory
                      </button>
                    </div>
                  )}

                  {/* Message Content */}
                  <p className="text-xs md:text-sm text-slate-200 leading-relaxed font-sans whitespace-pre-wrap">
                    {highlightMatch(msg.content, searchQuery)}
                  </p>

                  {/* Reaction Toolbar */}
                  <div className="flex items-center gap-1.5 mt-3 pt-2 border-t border-slate-800/60 flex-wrap">
                    {['🔥', '⚔️', '👑', '⚡', '💎', '🛡️'].map((emoji) => {
                      const count = msg.reactions?.[emoji] || 0;
                      return (
                        <button
                          key={emoji}
                          onClick={() => handleReact(msg.id, emoji)}
                          className={`px-2 py-0.5 rounded-full text-xs flex items-center gap-1 transition-all active:scale-90 ${
                            count > 0
                              ? 'bg-slate-800 text-slate-200 border border-slate-700 shadow-sm'
                              : 'bg-slate-950/40 text-slate-500 hover:text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <span>{emoji}</span>
                          {count > 0 && <span className="text-[11px] font-bold text-amber-300">{count}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Transmission Input Bar */}
        <form onSubmit={handleSendMessage} className="space-y-2 pt-3 border-t border-slate-800">
          {/* Mode Selector / Strategy Target Preview */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-slate-400">Mode:</span>
              <button
                type="button"
                onClick={() => {
                  setMsgType('general');
                  setStrategyTarget('');
                }}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  msgType === 'general'
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                Standard
              </button>
              <button
                type="button"
                onClick={() => {
                  setMsgType('strategy');
                  setStrategyTarget(STRATEGY_PRESETS[0].target);
                }}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  msgType === 'strategy'
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                ⚔️ Strategy
              </button>
              <button
                type="button"
                onClick={() => {
                  setMsgType('victory_celebration');
                  setIsVictoryModalOpen(true);
                }}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  msgType === 'victory_celebration'
                    ? 'bg-amber-600 text-white font-semibold'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                🏆 Victory
              </button>
            </div>

            {msgType === 'strategy' && (
              <div className="flex items-center gap-1 text-[11px] text-indigo-300">
                <Target className="w-3 h-3 text-indigo-400" />
                <input
                  type="text"
                  value={strategyTarget}
                  onChange={(e) => setStrategyTarget(e.target.value)}
                  placeholder="Strategy objective (e.g. Dawn Assault)..."
                  className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-xs text-indigo-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={
                msgType === 'strategy'
                  ? 'Coordinate tactical timings, habit surges, or focus blocks...'
                  : 'Broadcast message to guild members before the war...'
              }
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs md:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={!chatInput.trim() || sending}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white text-xs md:text-sm font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-indigo-600/20 active:scale-95"
            >
              <Send className="w-4 h-4" />
              <span>Broadcast</span>
            </button>
          </div>
        </form>
      </div>

      {/* ================= MODAL 1: PROPOSE WAR STRATEGY ================= */}
      {isStrategyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-indigo-500/30 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Propose Guild War Strategy</h3>
                  <p className="text-xs text-slate-400">Rally the brotherhood for synchronized execution</p>
                </div>
              </div>
              <button
                onClick={() => setIsStrategyModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-sm"
              >
                ✕
              </button>
            </div>

            {/* Strategy Presets */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">Choose Tactical Preset:</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {STRATEGY_PRESETS.map((preset) => (
                  <button
                    type="button"
                    key={preset.target}
                    onClick={() => {
                      setStratTarget(preset.target);
                      setStratDesc(preset.description);
                    }}
                    className={`p-3 rounded-xl border text-left text-xs transition-all ${
                      stratTarget === preset.target
                        ? 'bg-indigo-950/60 border-indigo-500 text-indigo-200'
                        : 'bg-slate-950/40 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5">
                      <span>{preset.icon}</span>
                      <span>{preset.target}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Target Objective Name:</label>
              <input
                type="text"
                value={stratTarget}
                onChange={(e) => setStratTarget(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Tactical Instructions & Timing:</label>
              <textarea
                rows={3}
                value={stratDesc}
                onChange={(e) => setStratDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsStrategyModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBroadcastStrategyModal}
                disabled={sending}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-lg"
              >
                Broadcast Strategy Directive
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: BROADCAST VICTORY CELEBRATION ================= */}
      {isVictoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-amber-500/30 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <PartyPopper className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Broadcast Victory & Milestones</h3>
                  <p className="text-xs text-slate-400">Celebrate personal and guild triumphs with your brothers</p>
                </div>
              </div>
              <button
                onClick={() => setIsVictoryModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-sm"
              >
                ✕
              </button>
            </div>

            {/* Victory Presets */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">Select Milestone:</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {VICTORY_PRESETS.map((p) => (
                  <button
                    type="button"
                    key={p.title}
                    onClick={() => {
                      setVicTitle(p.title);
                      setVicXp(p.xp);
                      setVicDesc(p.desc);
                    }}
                    className={`p-3 rounded-xl border text-left text-xs transition-all ${
                      vicTitle === p.title
                        ? 'bg-amber-950/60 border-amber-500 text-amber-200'
                        : 'bg-slate-950/40 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between">
                      <span>{p.title}</span>
                      <span className="text-amber-400">+{p.xp} XP</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Achievement Title:</label>
                <input
                  type="text"
                  value={vicTitle}
                  onChange={(e) => setVicTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">XP Contribution:</label>
                <input
                  type="number"
                  value={vicXp}
                  onChange={(e) => setVicXp(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Victory Declaration / Shoutout:</label>
              <textarea
                rows={3}
                value={vicDesc}
                onChange={(e) => setVicDesc(e.target.value)}
                placeholder="Share your triumph with the guild..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsVictoryModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBroadcastVictoryModal}
                disabled={sending}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-semibold shadow-lg shadow-amber-600/25"
              >
                Broadcast Victory to Brotherhood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
