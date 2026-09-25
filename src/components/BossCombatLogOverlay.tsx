import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Swords,
  Flame,
  Skull,
  Heart,
  FlaskConical,
  ChevronDown,
  ChevronUp,
  Trash2,
  Volume2,
  VolumeX,
  ArrowDown,
  Sparkles,
  Zap,
  Activity,
  Shield,
  Layers,
  Terminal,
} from 'lucide-react';
import { sound } from '../utils/soundEffects';

export interface CombatLogEntry {
  id: string;
  timestamp: string; // e.g. "14:20:15"
  type: 'crit' | 'hit' | 'playerDamage' | 'heal' | 'defeat' | 'system';
  title: string;
  source: string;
  target?: string;
  damage?: number;
  hpRestore?: number;
  details?: string;
  multiplier?: string;
  statBonus?: string;
}

export interface BossCombatLogOverlayProps {
  entries: CombatLogEntry[];
  isOpen: boolean;
  onToggleOpen: () => void;
  onClearLogs: () => void;
  onTestStrike?: (isCrit: boolean) => void;
  hunterName?: string;
  hunterHp?: { current: number; max: number };
  activeBossTitle?: string;
}

export const BossCombatLogOverlay: React.FC<BossCombatLogOverlayProps> = ({
  entries,
  isOpen,
  onToggleOpen,
  onClearLogs,
  onTestStrike,
  hunterName = 'Hunter',
  hunterHp,
  activeBossTitle,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'crit' | 'playerDamage' | 'hit' | 'heal'>('all');
  const [autoScroll, setAutoScroll] = useState<boolean>(true);
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(!sound.isSoundEnabled());
  const [hasUnread, setHasUnread] = useState<boolean>(false);
  const [isScrolledUp, setIsScrolledUp] = useState<boolean>(false);

  const logContainerRef = useRef<HTMLDivElement>(null);
  const previousEntriesCountRef = useRef<number>(entries.length);

  // Sync sound mute state with sound engine
  useEffect(() => {
    const handleSoundToggle = (e: Event) => {
      const customEvent = e as CustomEvent<{ isMuted: boolean }>;
      if (customEvent.detail) {
        setIsSoundMuted(customEvent.detail.isMuted);
      }
    };
    window.addEventListener('darth-sound-toggle', handleSoundToggle);
    return () => window.removeEventListener('darth-sound-toggle', handleSoundToggle);
  }, []);

  // Track unread entries when overlay is collapsed
  useEffect(() => {
    if (!isOpen && entries.length > previousEntriesCountRef.current) {
      setHasUnread(true);
    } else if (isOpen) {
      setHasUnread(false);
    }
    previousEntriesCountRef.current = entries.length;
  }, [entries.length, isOpen]);

  // Filter entries
  const filteredEntries = useMemo(() => {
    if (activeFilter === 'all') return entries;
    return entries.filter((e) => e.type === activeFilter);
  }, [entries, activeFilter]);

  // Aggregate Combat Statistics
  const stats = useMemo(() => {
    let totalDealt = 0;
    let totalCrits = 0;
    let totalDamageTaken = 0;
    let totalHealed = 0;

    entries.forEach((e) => {
      if ((e.type === 'hit' || e.type === 'crit') && e.damage) {
        totalDealt += e.damage;
      }
      if (e.type === 'crit') {
        totalCrits += 1;
      }
      if (e.type === 'playerDamage' && e.damage) {
        totalDamageTaken += e.damage;
      }
      if (e.type === 'heal' && e.hpRestore) {
        totalHealed += e.hpRestore;
      }
    });

    return { totalDealt, totalCrits, totalDamageTaken, totalHealed };
  }, [entries]);

  // Scroll to bottom helper
  const scrollToBottom = (smooth = true) => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTo({
        top: logContainerRef.current.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      });
      setIsScrolledUp(false);
    }
  };

  // Auto-scroll when new items arrive
  useEffect(() => {
    if (isOpen && autoScroll) {
      scrollToBottom(true);
    }
  }, [filteredEntries.length, isOpen, autoScroll]);

  // Handle scroll events to detect if user manually scrolled up
  const handleScroll = () => {
    if (!logContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = logContainerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 40;
    setIsScrolledUp(!isAtBottom);
  };

  const toggleSound = () => {
    const newMuted = sound.toggleMute();
    setIsSoundMuted(newMuted);
  };

  // Get most recent entry for HUD preview
  const latestEntry = entries[entries.length - 1];

  return (
    <>
      {/* =========================================================================
          1. MINIMIZED / FLOATING COMBAT HUD BAR (Always accessible at bottom-right)
         ========================================================================= */}
      {!isOpen && (
        <aside
          role="region"
          aria-label="Combat Log Overlay HUD"
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 max-w-[calc(100vw-2rem)] select-none"
        >
          <button
            type="button"
            onClick={() => {
              sound.play('uiClick');
              onToggleOpen();
            }}
            className={`group relative flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-2.5 rounded-xl border backdrop-blur-xl transition-all duration-300 shadow-2xl active:scale-95 ${
              hasUnread
                ? 'bg-slate-900/95 border-amber-500/80 shadow-amber-500/20 text-white animate-pulse'
                : 'bg-slate-950/90 hover:bg-slate-900/95 border-rose-500/40 hover:border-rose-400 text-slate-200'
            }`}
          >
            {/* Pulsing Combat Indicator */}
            <div className="relative flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-400 shrink-0">
              <Swords className="w-4 h-4 animate-pulse" />
              {hasUnread && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border-2 border-slate-950 animate-ping" />
              )}
            </div>

            {/* Combat HUD Preview Text */}
            <div className="text-left flex flex-col justify-center min-w-0 pr-1">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-400">
                  Combat Log HUD
                </span>
                <span className="font-mono text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {entries.length} Events
                </span>
                {stats.totalCrits > 0 && (
                  <span className="font-mono text-[9px] px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 border border-amber-500/40 font-bold flex items-center gap-0.5">
                    <Flame className="w-2.5 h-2.5 text-amber-400" />
                    {stats.totalCrits} Crits
                  </span>
                )}
              </div>

              {/* Latest Action Ticker */}
              <p className="font-mono text-[11px] text-slate-300 truncate max-w-[200px] sm:max-w-[280px]">
                {latestEntry ? (
                  latestEntry.type === 'crit' ? (
                    <span className="text-amber-300 font-bold">
                      💥 CRIT: -{latestEntry.damage} DMG on {latestEntry.target || 'Boss'}
                    </span>
                  ) : latestEntry.type === 'playerDamage' ? (
                    <span className="text-rose-400 font-bold">
                      🩸 SUSTAINED: -{latestEntry.damage} HP
                    </span>
                  ) : latestEntry.type === 'heal' ? (
                    <span className="text-emerald-400 font-bold">
                      🧪 RECOVERED: +{latestEntry.hpRestore} HP
                    </span>
                  ) : (
                    <span>
                      ⚔️ {latestEntry.title} (-{latestEntry.damage} DMG)
                    </span>
                  )
                ) : (
                  <span className="text-slate-500">Live raid strike stream ready...</span>
                )}
              </p>
            </div>

            {/* Expand Arrow */}
            <div className="pl-1 text-rose-400 group-hover:text-rose-300 transition-transform group-hover:-translate-y-0.5">
              <ChevronUp className="w-4 h-4" />
            </div>
          </button>
        </aside>
      )}

      {/* =========================================================================
          2. EXPANDED COMBAT LOG OVERLAY WINDOW (Full RPG Terminal Interface)
         ========================================================================= */}
      {isOpen && (
        <aside
          role="dialog"
          aria-label="Real-time Calamity Combat Log"
          className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-40 w-[calc(100vw-1.5rem)] sm:w-[440px] md:w-[480px] max-h-[85vh] sm:max-h-[580px] flex flex-col rounded-2xl bg-slate-950/95 backdrop-blur-2xl border border-rose-500/40 shadow-2xl shadow-rose-950/80 overflow-hidden transition-all duration-300 select-none animate-in fade-in slide-in-from-bottom-4"
        >
          {/* Top Decorative Tech Bar */}
          <div className="h-1 w-full bg-gradient-to-r from-rose-600 via-amber-500 to-indigo-600" />

          {/* Terminal Window Header */}
          <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-mono text-xs font-bold text-white tracking-wider flex items-center gap-1">
                    <Terminal className="w-3.5 h-3.5 text-rose-400" />
                    <span>DARTH // COMBAT HUD</span>
                  </h3>
                  <span className="font-mono text-[9px] uppercase px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    RAID MONITOR
                  </span>
                </div>
                <p className="text-[10px] font-mono text-slate-400 truncate">
                  Target: <strong className="text-slate-200">{activeBossTitle || 'Active Calamity Boss'}</strong>
                </p>
              </div>
            </div>

            {/* Header Action Buttons */}
            <div className="flex items-center gap-1 shrink-0">
              {/* Sound Toggle */}
              <button
                type="button"
                onClick={toggleSound}
                className="w-7 h-7 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-700/60"
                title={isSoundMuted ? 'Unmute Combat Audio FX' : 'Mute Combat Audio FX'}
                aria-label="Toggle Sound"
              >
                {isSoundMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-rose-400" />}
              </button>

              {/* Clear Logs */}
              <button
                type="button"
                onClick={() => {
                  sound.play('uiClick');
                  onClearLogs();
                }}
                disabled={entries.length === 0}
                className="w-7 h-7 rounded-lg bg-slate-800/80 hover:bg-rose-950/60 disabled:opacity-40 disabled:pointer-events-none text-slate-300 hover:text-rose-400 flex items-center justify-center transition-colors border border-slate-700/60"
                title="Clear Combat Log"
                aria-label="Clear Combat Log"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              {/* Minimize / Close Overlay */}
              <button
                type="button"
                onClick={() => {
                  sound.play('uiClick');
                  onToggleOpen();
                }}
                className="w-7 h-7 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-700/60"
                title="Minimize Combat Log HUD"
                aria-label="Minimize HUD"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Real-time Combat Statistics Dashboard Strip */}
          <div className="grid grid-cols-4 gap-1.5 p-2 bg-slate-950/70 border-b border-slate-800/80 text-center font-mono">
            <div className="bg-slate-900/60 rounded-lg p-1.5 border border-slate-800">
              <span className="text-[9px] text-slate-400 uppercase block">Dealt</span>
              <span className="text-xs font-bold text-indigo-300">
                {stats.totalDealt.toLocaleString()}
              </span>
            </div>
            <div className="bg-amber-950/30 rounded-lg p-1.5 border border-amber-500/20">
              <span className="text-[9px] text-amber-400 uppercase block flex items-center justify-center gap-0.5">
                <Flame className="w-2.5 h-2.5" /> Crits
              </span>
              <span className="text-xs font-bold text-amber-300">
                {stats.totalCrits}
              </span>
            </div>
            <div className="bg-rose-950/30 rounded-lg p-1.5 border border-rose-500/20">
              <span className="text-[9px] text-rose-400 uppercase block flex items-center justify-center gap-0.5">
                <Skull className="w-2.5 h-2.5" /> Taken
              </span>
              <span className="text-xs font-bold text-rose-300">
                -{stats.totalDamageTaken} HP
              </span>
            </div>
            <div className="bg-emerald-950/30 rounded-lg p-1.5 border border-emerald-500/20">
              <span className="text-[9px] text-emerald-400 uppercase block flex items-center justify-center gap-0.5">
                <Heart className="w-2.5 h-2.5" /> Healed
              </span>
              <span className="text-xs font-bold text-emerald-300">
                +{stats.totalHealed}
              </span>
            </div>
          </div>

          {/* Filter Tabs & Autoscroll Toggle */}
          <div className="px-3 py-1.5 bg-slate-900/50 border-b border-slate-800/80 flex items-center justify-between gap-2 overflow-x-auto">
            <div className="flex items-center gap-1 shrink-0">
              {(
                [
                  { id: 'all', label: `All (${entries.length})` },
                  { id: 'crit', label: `💥 Crits (${stats.totalCrits})` },
                  { id: 'playerDamage', label: `🩸 Recoil (${entries.filter(e => e.type === 'playerDamage').length})` },
                  { id: 'hit', label: `⚔️ Slashes (${entries.filter(e => e.type === 'hit').length})` },
                  { id: 'heal', label: `🧪 Recovery (${entries.filter(e => e.type === 'heal').length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    sound.play('uiClick');
                    setActiveFilter(tab.id);
                  }}
                  className={`px-2 py-1 rounded-md text-[10px] font-mono font-bold whitespace-nowrap transition-colors ${
                    activeFilter === tab.id
                      ? 'bg-rose-600 text-white shadow-sm shadow-rose-950'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Auto-scroll Switch */}
            <button
              type="button"
              onClick={() => setAutoScroll(!autoScroll)}
              className={`shrink-0 text-[10px] font-mono px-2 py-0.5 rounded border transition-colors flex items-center gap-1 ${
                autoScroll
                  ? 'bg-indigo-950/70 text-indigo-300 border-indigo-500/40'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
              title="Automatically keep combat log scrolled to the newest strike"
            >
              <span>Auto ↓</span>
              <span className={`w-1.5 h-1.5 rounded-full ${autoScroll ? 'bg-indigo-400 animate-pulse' : 'bg-slate-500'}`} />
            </button>
          </div>

          {/* Scrolling Log Stream */}
          <div
            ref={logContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto p-2.5 sm:p-3 space-y-2 min-h-[220px] max-h-[320px] sm:max-h-[360px] font-mono select-text"
          >
            {filteredEntries.length === 0 ? (
              <div className="py-10 text-center text-slate-500 flex flex-col items-center justify-center px-4">
                <Swords className="w-8 h-8 text-slate-700 mb-2 animate-pulse" />
                <p className="text-xs text-slate-400 font-bold">No combat log entries in this filter.</p>
                <p className="text-[11px] text-slate-500 mt-1 max-w-xs">
                  Execute Quick Slash or Crit Burst against any Calamity Boss to record tactical strikes.
                </p>

                {onTestStrike && (
                  <div className="flex items-center gap-2 mt-4">
                    <button
                      type="button"
                      onClick={() => onTestStrike(false)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-mono font-bold uppercase transition-colors border border-slate-700"
                    >
                      ⚔️ Simulate Slash
                    </button>
                    <button
                      type="button"
                      onClick={() => onTestStrike(true)}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 text-[10px] font-mono font-bold uppercase transition-colors border border-amber-500/40"
                    >
                      💥 Simulate Crit
                    </button>
                  </div>
                )}
              </div>
            ) : (
              filteredEntries.map((entry) => {
                const isCrit = entry.type === 'crit';
                const isPlayerDamage = entry.type === 'playerDamage';
                const isHeal = entry.type === 'heal';
                const isDefeat = entry.type === 'defeat';

                return (
                  <div
                    key={entry.id}
                    className={`rounded-xl p-2.5 transition-all text-xs border ${
                      isCrit
                        ? 'bg-amber-950/25 border-amber-500/50 text-amber-100 shadow-md shadow-amber-950/40 ring-1 ring-amber-500/20'
                        : isPlayerDamage
                        ? 'bg-rose-950/30 border-rose-500/50 text-rose-100 shadow-md shadow-rose-950/50'
                        : isHeal
                        ? 'bg-emerald-950/25 border-emerald-500/40 text-emerald-100'
                        : isDefeat
                        ? 'bg-purple-950/30 border-purple-500/50 text-purple-100 shadow-lg'
                        : 'bg-slate-900/60 border-slate-800 text-slate-300'
                    }`}
                  >
                    {/* Header Row: Timestamp + Badge + Damage Indicator */}
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-slate-500 font-mono">
                          [{entry.timestamp}]
                        </span>

                        {isCrit && (
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 shadow-sm flex items-center gap-0.5">
                            <Flame className="w-2.5 h-2.5 fill-slate-950" />
                            CRITICAL BURST
                          </span>
                        )}

                        {isPlayerDamage && (
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-rose-600 text-white flex items-center gap-0.5">
                            <Skull className="w-2.5 h-2.5" />
                            DAMAGE SUSTAINED
                          </span>
                        )}

                        {isHeal && (
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-emerald-600 text-slate-950 flex items-center gap-0.5">
                            <FlaskConical className="w-2.5 h-2.5" />
                            VITALITY RESTORED
                          </span>
                        )}

                        {isDefeat && (
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-purple-600 text-white flex items-center gap-0.5">
                            <Sparkles className="w-2.5 h-2.5" />
                            CALAMITY SLAIN
                          </span>
                        )}

                        {entry.type === 'hit' && (
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-0.5">
                            <Swords className="w-2.5 h-2.5" />
                            SLASH
                          </span>
                        )}
                      </div>

                      {/* Prominent Damage or Heal Metric */}
                      <div>
                        {entry.damage !== undefined && (
                          <span
                            className={`font-black text-xs sm:text-sm tracking-tight ${
                              isCrit
                                ? 'text-amber-300 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]'
                                : isPlayerDamage
                                ? 'text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]'
                                : 'text-indigo-300'
                            }`}
                          >
                            -{entry.damage} HP
                          </span>
                        )}
                        {entry.hpRestore !== undefined && (
                          <span className="font-black text-xs sm:text-sm text-emerald-300 drop-shadow-[0_0_8px_rgba(16,185,129,0.6)]">
                            +{entry.hpRestore} HP
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Title */}
                    <div className="font-bold text-[11px] sm:text-xs text-white flex items-center gap-1.5">
                      <span>{entry.title}</span>
                      {entry.multiplier && (
                        <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          {entry.multiplier}
                        </span>
                      )}
                    </div>

                    {/* Details / Narrative Lore */}
                    {entry.details && (
                      <p className="text-[10px] text-slate-300 mt-0.5 leading-relaxed font-sans opacity-90">
                        {entry.details}
                      </p>
                    )}

                    {/* Target & Stat scaling footer */}
                    {(entry.target || entry.statBonus) && (
                      <div className="mt-1 pt-1 border-t border-white/5 flex items-center justify-between text-[9px] text-slate-400">
                        <span>
                          Target: <strong className="text-slate-300">{entry.target}</strong>
                        </span>
                        {entry.statBonus && (
                          <span className="text-amber-400/90">{entry.statBonus}</span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Jump to bottom button when scrolled up */}
          {isScrolledUp && (
            <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-10">
              <button
                type="button"
                onClick={() => scrollToBottom(true)}
                className="py-1 px-3 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-mono text-[10px] font-bold uppercase tracking-wider shadow-lg shadow-rose-950 flex items-center gap-1.5 animate-bounce transition-all"
              >
                <ArrowDown className="w-3 h-3" />
                <span>Scroll to Newest</span>
              </button>
            </div>
          )}

          {/* Bottom Terminal Status Footer with Quick Strike Simulator */}
          <div className="px-3.5 py-2 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
            <div className="flex items-center gap-1.5 truncate">
              <Shield className="w-3 h-3 text-rose-400 shrink-0" />
              <span className="truncate">
                {hunterName} Vitality: <strong className="text-slate-200">{hunterHp ? `${hunterHp.current}/${hunterHp.max}` : '100%'} HP</strong>
              </span>
            </div>

            {/* Quick Test Trigger Buttons (Great for instant RPG test feedback) */}
            {onTestStrike && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onTestStrike(false)}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700 text-[9px]"
                  title="Simulate Regular Slash"
                >
                  ⚔️ Slash
                </button>
                <button
                  type="button"
                  onClick={() => onTestStrike(true)}
                  className="px-2 py-0.5 rounded bg-amber-600/30 hover:bg-amber-600/50 text-amber-300 border border-amber-500/40 transition-colors text-[9px] font-bold"
                  title="Simulate Critical Burst Strike"
                >
                  💥 Crit
                </button>
              </div>
            )}
          </div>
        </aside>
      )}
    </>
  );
};
