import React, { useState } from 'react';
import {
  Swords,
  Lock,
  ShieldAlert,
  Sparkles,
  Plus,
  Trash2,
  Trophy,
  ArrowRight,
  Zap,
  Skull,
  Flame,
  ShieldCheck,
  Heart,
  Activity,
  AlertTriangle,
  FlaskConical,
  ShoppingBag,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  UserProfile,
  BossBattle,
  StatKey,
  TruthLogRecord,
  canAccessBossBattles,
  APP_CONTACT,
  HealthPotion,
  HEALTH_POTIONS_CATALOG,
} from '../types';
import { ART_ASSETS } from '../data/artAssets';
import { sound } from '../utils/soundEffects';
import { TruthVerificationModal } from './TruthVerificationModal';
import { TruthLogModal } from './TruthLogModal';
import { BossCombatLogOverlay, CombatLogEntry } from './BossCombatLogOverlay';

interface BossBattlesProps {
  user: UserProfile | null;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
  onOpenUpgradeModal: (reason?: string) => void;
  onNavigateToShop?: () => void;
}

interface FloatingCombatPop {
  id: string;
  text: string;
  type: 'hit' | 'crit' | 'playerDamage' | 'heal';
}

const STATS_MAP: Record<StatKey, { label: string; icon: string }> = {
  attack: { label: 'Attack', icon: '💪' },
  intelligence: { label: 'Intelligence', icon: '🧠' },
  willpower: { label: 'Willpower', icon: '🔥' },
  charisma: { label: 'Charisma', icon: '✨' },
  balance: { label: 'Balance', icon: '🌙' },
};

function getBossArtwork(boss: BossBattle): string {
  if (boss.image) return boss.image;
  const lower = boss.title.toLowerCase();
  if (lower.includes('dragon') || lower.includes('kamish') || lower.includes('fire') || lower.includes('wyrm')) {
    return ART_ASSETS.bosses.shadowDragon;
  }
  if (lower.includes('baran') || lower.includes('demon') || lower.includes('king') || lower.includes('lord')) {
    return ART_ASSETS.bosses.demonKing;
  }
  if (lower.includes('beru') || lower.includes('ant') || lower.includes('monarch') || lower.includes('beast')) {
    return ART_ASSETS.bosses.beru;
  }
  if (lower.includes('frost') || lower.includes('ice') || lower.includes('winter') || lower.includes('cold')) {
    return ART_ASSETS.bosses.frostMonarch;
  }
  return ART_ASSETS.bosses.igris;
}

const DEFAULT_BOSS_PRESETS: Partial<BossBattle>[] = [
  {
    id: 'boss_preset_igris',
    title: 'Red-Blood Commander: Igris',
    description: 'A 60-day trial of relentless focus and disciplined physical training.',
    stats: ['willpower', 'attack'],
    xp: 600,
    gold: 120,
    status: 'open',
    image: ART_ASSETS.bosses.igris,
    lore: 'Master of royal blade swordsmanship who guards the throne room of the System.',
  },
  {
    id: 'boss_preset_dragon',
    title: 'Shadow Wyrm Kamish: Calamity Raid',
    description: 'Complete and ship a major portfolio-grade full stack capstone project.',
    stats: ['intelligence', 'willpower', 'attack'],
    xp: 1200,
    gold: 240,
    status: 'open',
    image: ART_ASSETS.bosses.shadowDragon,
    lore: 'Humankinds greatest catastrophe, radiating draconic wrath across the dungeon skies.',
  },
];

export const BossBattles: React.FC<BossBattlesProps> = ({
  user,
  onUpdateUser,
  onOpenUpgradeModal,
  onNavigateToShop,
}) => {
  const isPro = canAccessBossBattles(user);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newXp, setNewXp] = useState('600');
  const [selectedStats, setSelectedStats] = useState<StatKey[]>(['willpower', 'intelligence']);
  const [artChoice, setArtChoice] = useState<string>('igris');
  const [verificationBoss, setVerificationBoss] = useState<BossBattle | null>(null);
  const [truthLogModalOpen, setTruthLogModalOpen] = useState(false);

  // Dynamic Combat & Animation State
  const [bossHpMap, setBossHpMap] = useState<Record<string, number>>({});
  const [attackingBossId, setAttackingBossId] = useState<string | null>(null);
  const [activeAttackType, setActiveAttackType] = useState<'hit' | 'crit' | null>(null);
  const [playerSustainingDamage, setPlayerSustainingDamage] = useState(false);
  const [playerHealingActive, setPlayerHealingActive] = useState(false);
  const [floatingPops, setFloatingPops] = useState<FloatingCombatPop[]>([]);

  // Real-time Combat Log Overlay HUD State
  const [isCombatLogOpen, setIsCombatLogOpen] = useState(false);
  const [combatLogs, setCombatLogs] = useState<CombatLogEntry[]>(() => {
    const now = new Date();
    const timeStr = (offsetSec: number) => {
      const d = new Date(now.getTime() - offsetSec * 1000);
      return d.toTimeString().split(' ')[0];
    };
    return [
      {
        id: 'init_log_1',
        timestamp: timeStr(45),
        type: 'system',
        title: 'Calamity Dungeon Gate Breach Detected',
        source: 'DARTH // SYSTEM',
        details: 'Calamity mana signature stabilized. Tactical real-time combat monitor engaged.',
      },
      {
        id: 'init_log_2',
        timestamp: timeStr(28),
        type: 'hit',
        title: 'Preliminary Skirmish Slash',
        source: user?.name || 'Hunter',
        target: 'Abyssal Calamity Boss',
        damage: 82,
        details: 'Initial physical blade contact inflicted -82 HP. Protective ward damaged.',
        statBonus: `ATK Lvl ${user?.stats?.attack?.level || 1}`,
      },
      {
        id: 'init_log_3',
        timestamp: timeStr(12),
        type: 'crit',
        title: 'CRITICAL BURST on Vanguard Core',
        source: user?.name || 'Hunter',
        target: 'Abyssal Calamity Boss',
        damage: 215,
        details: 'Devastating mana explosion pierced boss shield! Catastrophic critical hit.',
        multiplier: '2.5x CRIT',
        statBonus: `ATK Lvl ${user?.stats?.attack?.level || 1} + Mana Burst`,
      },
    ];
  });

  const appendCombatLog = (entry: Omit<CombatLogEntry, 'id' | 'timestamp'>) => {
    const newEntry: CombatLogEntry = {
      ...entry,
      id: 'clog_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toTimeString().split(' ')[0],
    };
    setCombatLogs((prev) => [...prev.slice(-99), newEntry]);
  };

  const totalPotionsOwned = HEALTH_POTIONS_CATALOG.reduce(
    (acc, pot) => acc + (user?.consumables?.[pot.id] || 0),
    0
  );

  const spawnFloatingPop = (text: string, type: 'hit' | 'crit' | 'playerDamage' | 'heal') => {
    const popId = 'pop_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    setFloatingPops((prev) => [...prev, { id: popId, text, type }]);
    setTimeout(() => {
      setFloatingPops((prev) => prev.filter((p) => p.id !== popId));
    }, 1100);
  };

  const handleUsePotionCombat = (potion: HealthPotion) => {
    if (!user) return;
    const currentQty = user.consumables?.[potion.id] || 0;

    if (currentQty <= 0) {
      sound.play('glitchBuzz');
      spawnFloatingPop(`⚠️ ZERO ${potion.name.toUpperCase()} LEFT!`, 'playerDamage');
      return;
    }

    if (user.hp.current >= user.hp.max) {
      sound.play('uiClick');
      spawnFloatingPop('✨ VITALITY ALREADY AT 100%!', 'heal');
      return;
    }

    const missingHp = user.hp.max - user.hp.current;
    const actualRestore = Math.min(missingHp, potion.hpRestore);
    const newHp = Math.min(user.hp.max, user.hp.current + potion.hpRestore);

    const updatedConsumables = {
      ...(user.consumables || {}),
      [potion.id]: Math.max(0, currentQty - 1),
    };

    sound.play('potionDrink');
    setPlayerHealingActive(true);
    setTimeout(() => {
      setPlayerHealingActive(false);
    }, 750);

    spawnFloatingPop(`+${actualRestore} HP RECOVERED! 🧪✨`, 'heal');

    appendCombatLog({
      type: 'heal',
      title: `${potion.name} Consumed`,
      hpRestore: actualRestore,
      source: potion.name,
      target: user.name || 'Hunter',
      details: `Field alchemical potion restored +${actualRestore} HP vitality. Current health: ${newHp}/${user.hp.max} HP.`,
    });

    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#10b981', '#34d399', '#6ee7b7', '#f59e0b', '#38bdf8'],
    });

    onUpdateUser({
      hp: {
        ...user.hp,
        current: newHp,
      },
      consumables: updatedConsumables,
    });
  };

  const handleQuickPotionCombat = () => {
    if (!user) return;
    const availablePotions = HEALTH_POTIONS_CATALOG.filter(
      (p) => (user.consumables?.[p.id] || 0) > 0
    );

    if (availablePotions.length === 0) {
      sound.play('glitchBuzz');
      spawnFloatingPop('⚠️ NO POTIONS IN COMBAT BELT!', 'playerDamage');
      return;
    }

    if (user.hp.current >= user.hp.max) {
      sound.play('uiClick');
      spawnFloatingPop('✨ VITALITY ALREADY AT 100%!', 'heal');
      return;
    }

    const missingHp = user.hp.max - user.hp.current;
    const chosenPotion =
      availablePotions.find((p) => p.hpRestore >= missingHp) ||
      availablePotions[availablePotions.length - 1];

    handleUsePotionCombat(chosenPotion);
  };

  const triggerPlayerDamage = (damageAmount: number, sourceName: string) => {
    if (!user) return;
    setPlayerSustainingDamage(true);
    sound.play('penalty');
    spawnFloatingPop(`-${damageAmount} HP SUSTAINED! 🩸`, 'playerDamage');

    const newHp = Math.max(5, user.hp.current - damageAmount);
    appendCombatLog({
      type: 'playerDamage',
      title: `${sourceName} Strike Recoil`,
      damage: damageAmount,
      source: sourceName,
      target: user.name || 'Hunter',
      details: `Hunter sustained -${damageAmount} HP damage! Remaining Vitality: ${newHp}/${user.hp.max} HP.`,
    });

    onUpdateUser({
      hp: {
        ...user.hp,
        current: newHp,
      },
    });

    setTimeout(() => {
      setPlayerSustainingDamage(false);
    }, 550);
  };

  const handleAttackBoss = (boss: BossBattle, isCrit: boolean = false) => {
    if (!user) return;
    if (!isPro) {
      onOpenUpgradeModal('Unlock Paid Version (Ksh 400) to engage in Boss Battles.');
      return;
    }

    const attackLevel = user.stats.attack?.level || 1;
    const baseDamage = isCrit
      ? Math.round(180 + attackLevel * 25 + Math.random() * 40)
      : Math.round(75 + attackLevel * 12 + Math.random() * 20);

    // Play combat sound
    if (isCrit) {
      sound.play('bossSlash');
    } else {
      sound.play('uiClick');
    }

    // Set animation classes on targeted boss
    setAttackingBossId(boss.id);
    setActiveAttackType(isCrit ? 'crit' : 'hit');
    spawnFloatingPop(isCrit ? `💥 -${baseDamage} CRITICAL BURST!` : `⚔️ -${baseDamage} SLASH!`, isCrit ? 'crit' : 'hit');

    // Update Boss HP
    const maxHp = boss.xp;
    const currentHp = bossHpMap[boss.id] !== undefined ? bossHpMap[boss.id] : maxHp;
    const nextHp = Math.max(0, currentHp - baseDamage);

    // Record combat action in Combat Log Overlay
    if (isCrit) {
      appendCombatLog({
        type: 'crit',
        title: `CRITICAL BURST on ${boss.title}!`,
        damage: baseDamage,
        source: user.name || 'Hunter',
        target: boss.title,
        details: `Devastating mana explosion dealt -${baseDamage} burst damage! Boss HP: ${nextHp}/${maxHp}.`,
        multiplier: `${(2.2 + Math.random() * 0.6).toFixed(1)}x CRIT`,
        statBonus: `ATK Lvl ${attackLevel} + Willpower Burst`,
      });
    } else {
      appendCombatLog({
        type: 'hit',
        title: `Quick Slash on ${boss.title}`,
        damage: baseDamage,
        source: user.name || 'Hunter',
        target: boss.title,
        details: `Standard blade strike inflicted -${baseDamage} physical slash damage. Boss HP: ${nextHp}/${maxHp}.`,
        statBonus: `ATK Lvl ${attackLevel}`,
      });
    }

    setBossHpMap((prev) => ({
      ...prev,
      [boss.id]: nextHp,
    }));

    // Reset attack animation after duration
    setTimeout(() => {
      setAttackingBossId(null);
      setActiveAttackType(null);
    }, isCrit ? 750 : 450);

    // If boss reaches 0 HP, prompt victory defeat
    if (nextHp === 0 && boss.status !== 'done') {
      appendCombatLog({
        type: 'defeat',
        title: `Calamity Boss Slain: ${boss.title}!`,
        source: user.name || 'Hunter',
        target: boss.title,
        details: `Dungeon Calamity defeated! Ready for Form of Truth verification. Bounty: +${boss.xp} XP / +${boss.gold} Gold.`,
      });
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
      setTimeout(() => {
        handleDefeatBoss(boss);
      }, 500);
      return;
    }

    // Chance for boss retaliation counter-attack (30% chance on hit, 50% on crit)
    const retaliationChance = isCrit ? 0.45 : 0.25;
    if (Math.random() < retaliationChance && nextHp > 0) {
      setTimeout(() => {
        const bossCounterDmg = Math.round(10 + Math.random() * 10);
        triggerPlayerDamage(bossCounterDmg, boss.title);
      }, isCrit ? 550 : 350);
    }
  };

  const toggleStat = (stat: StatKey) => {
    if (selectedStats.includes(stat)) {
      if (selectedStats.length > 1) {
        setSelectedStats(selectedStats.filter((s) => s !== stat));
      }
    } else {
      setSelectedStats([...selectedStats, stat]);
    }
  };

  const handleAddBoss = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTitle.trim()) return;
    const xpVal = parseInt(newXp) || 300;
    const goldVal = Math.max(1, Math.round(xpVal / 5));
    const selectedArt = (ART_ASSETS.bosses as any)[artChoice] || ART_ASSETS.bosses.igris;

    sound.play('bossSlash');

    const newBoss: BossBattle = {
      id: 'boss_' + Date.now(),
      title: newTitle.trim(),
      description: newDesc.trim() || undefined,
      stats: selectedStats,
      xp: xpVal,
      gold: goldVal,
      status: 'open',
      createdAt: new Date().toISOString(),
      image: selectedArt,
    };

    const updatedBosses = [...(user.bossBattles || []), newBoss];
    onUpdateUser({ bossBattles: updatedBosses });
    setNewTitle('');
    setNewDesc('');
    setNewXp('600');
  };

  // Open Form of Truth verification modal for Boss Raid Victory
  const handleDefeatBoss = (boss: BossBattle) => {
    if (!user) return;
    sound.play('uiClick');
    setVerificationBoss(boss);
  };

  const handleVerifiedBoss = (
    truthRecord: TruthLogRecord,
    finalRewards: { xp: number; gold: number }
  ) => {
    if (!user || !verificationBoss) return;
    const boss = verificationBoss;

    // Trigger player sustaining damage feedback as combat exertion
    setPlayerSustainingDamage(true);
    sound.play('penalty');
    spawnFloatingPop('-15 HP RAID EXERTION! 🩸', 'playerDamage');

    appendCombatLog({
      type: 'playerDamage',
      title: 'Raid Exertion & Dimensional Strain',
      damage: 15,
      source: 'Gate Closure Strain',
      target: user.name || 'Hunter',
      details: `Dimensional gate collapse and high-potency raid conclusion incurred a -15 HP vitality exertion toll.`,
    });

    setTimeout(() => {
      setPlayerSustainingDamage(false);
    }, 550);

    const updatedBosses = (user.bossBattles || []).map((b) =>
      b.id === boss.id ? { ...b, status: 'done' as const } : b
    );

    // Distribute XP across stats
    const updatedStats = { ...user.stats };
    boss.stats.forEach((st) => {
      const current = updatedStats[st] || { level: 1, xp: 0, xpMax: 100 };
      let newXp = current.xp + finalRewards.xp;
      let newLevel = current.level;
      while (newXp >= current.xpMax) {
        newXp -= current.xpMax;
        newLevel += 1;
      }
      updatedStats[st] = { ...current, xp: newXp, level: newLevel };
    });

    // Overall XP & Gold
    let newOverallXp = user.xp + finalRewards.xp;
    let newOverallLevel = user.level;
    while (newOverallXp >= user.xpMax) {
      newOverallXp -= user.xpMax;
      newOverallLevel += 1;
    }

    const updatedTruthLogs = [truthRecord, ...(user.truthLogs || [])];

    onUpdateUser({
      bossBattles: updatedBosses,
      xp: newOverallXp,
      level: newOverallLevel,
      gold: user.gold + finalRewards.gold,
      stats: updatedStats,
      truthLogs: updatedTruthLogs,
      hp: {
        ...user.hp,
        current: Math.max(10, user.hp.current - 15),
      },
    });

    setVerificationBoss(null);
  };

  const handleDeleteBoss = (id: string) => {
    if (!user) return;
    const updatedBosses = (user.bossBattles || []).filter((b) => b.id !== id);
    onUpdateUser({ bossBattles: updatedBosses });
  };

  const handleSeedPresets = () => {
    if (!user) return;
    const current = user.bossBattles || [];
    const presetsToAdd = DEFAULT_BOSS_PRESETS.map((p, i) => ({
      ...p,
      id: 'boss_preset_' + Date.now() + '_' + i,
      createdAt: new Date().toISOString(),
    })) as BossBattle[];

    onUpdateUser({ bossBattles: [...current, ...presetsToAdd] });
  };

  const bossList = user?.bossBattles || [];

  return (
    <div className="space-y-4 sm:space-y-5 md:space-y-6 relative">
      {/* Screen Blood Flash Effect when Player Sustains Damage */}
      {playerSustainingDamage && (
        <div className="fixed inset-0 pointer-events-none z-50 screen-blood-flash" />
      )}

      {/* Screen Healing Flash Effect when Player Consumes Potion */}
      {playerHealingActive && (
        <div className="fixed inset-0 pointer-events-none z-50 screen-heal-flash" />
      )}

      {/* Floating Damage Numbers & Combat Notifications */}
      {floatingPops.length > 0 && (
        <div className="fixed top-20 sm:top-24 right-4 sm:right-8 z-50 pointer-events-none flex flex-col gap-1.5 sm:gap-2">
          {floatingPops.map((pop) => (
            <div
              key={pop.id}
              className={`font-mono text-xs sm:text-sm md:text-base font-extrabold px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg shadow-2xl floating-damage-pop ${
                pop.type === 'crit'
                  ? 'bg-amber-500 text-slate-950 border border-amber-300 shadow-amber-500/50'
                  : pop.type === 'playerDamage'
                  ? 'bg-rose-700 text-white border border-rose-400 shadow-rose-950/80'
                  : pop.type === 'heal'
                  ? 'bg-emerald-500 text-slate-950 border border-emerald-300 shadow-emerald-500/60 font-black'
                  : 'bg-rose-600 text-white border border-rose-400 shadow-rose-900/60'
              }`}
            >
              {pop.text}
            </div>
          ))}
        </div>
      )}

      {/* Head */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0 shadow-lg shadow-rose-500/10">
            <Swords className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex flex-wrap items-center gap-2 tracking-tight">
              <span>Boss Battles & Calamity Raids</span>
              {!isPro && (
                <span className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400">
                  🔒 Free Version (Paid Required)
                </span>
              )}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              High-impact combat encounters featuring real-time damage animations, shake, glow, and Form of Truth verified rewards.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Real-time Combat Log HUD Toggle Button */}
          <button
            type="button"
            onClick={() => {
              sound.play('uiClick');
              setIsCombatLogOpen(!isCombatLogOpen);
            }}
            className={`text-[11px] sm:text-xs font-mono py-1.5 px-3 sm:py-2 sm:px-3.5 rounded-lg sm:rounded-xl border flex items-center gap-1.5 transition-all ${
              isCombatLogOpen
                ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-950/60 font-bold'
                : 'bg-slate-900 border-slate-800 text-rose-300 hover:text-white hover:border-rose-500/40'
            }`}
            title="Toggle live scrolling Combat Log HUD"
          >
            <Swords className="w-3.5 h-3.5 text-rose-400" />
            <span>Combat Log ({combatLogs.length})</span>
            {combatLogs.some((l) => l.type === 'crit') && (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            )}
          </button>

          <button
            onClick={() => setTruthLogModalOpen(true)}
            className="text-[11px] sm:text-xs font-mono py-1.5 px-3 sm:py-2 sm:px-3.5 rounded-lg sm:rounded-xl bg-slate-900 border border-slate-800 text-rose-300 hover:text-white hover:border-rose-500/40 flex items-center gap-1.5 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-rose-400" />
            <span>Truth Codex ({user?.truthLogs?.length || 0})</span>
          </button>

          {bossList.length === 0 && (
            <button
              onClick={handleSeedPresets}
              className="text-[11px] sm:text-xs font-mono py-1.5 px-3 sm:py-2 sm:px-3.5 rounded-lg sm:rounded-xl bg-slate-900 border border-slate-800 text-rose-300 hover:text-white hover:border-rose-500/40 flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              <span>Load Presets</span>
            </button>
          )}
        </div>
      </div>

      {/* Hunter Combat Readiness & Vitality HUD with Sustained Damage Feedback */}
      {user && (
        <div
          className={`system-panel p-3.5 sm:p-4 md:p-5 transition-all border ${
            playerHealingActive
              ? 'player-heal-glow border-emerald-500 bg-emerald-950/40 shadow-xl shadow-emerald-950/80'
              : playerSustainingDamage
              ? 'player-damage-shake player-damage-glow border-rose-500 bg-rose-950/40 shadow-xl shadow-rose-950/80'
              : 'border-slate-800 bg-slate-900/80'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white transition-all ${
                  playerHealingActive
                    ? 'bg-emerald-600 scale-110 shadow-lg shadow-emerald-600/60'
                    : playerSustainingDamage
                    ? 'bg-rose-600 scale-110 shadow-lg shadow-rose-600/50'
                    : 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                }`}
              >
                <Heart
                  className={`w-5 h-5 ${
                    playerHealingActive
                      ? 'animate-bounce text-emerald-200'
                      : playerSustainingDamage
                      ? 'animate-pulse text-white'
                      : 'text-rose-400'
                  }`}
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-display font-bold text-white">Hunter Combat Readiness</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800">
                    Rank {user.difficulty.toUpperCase()}
                  </span>
                  {playerHealingActive ? (
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-600 text-slate-950 animate-pulse">
                      RESTORING VITALITY...
                    </span>
                  ) : playerSustainingDamage ? (
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-600 text-white animate-pulse">
                      SUSTAINING DAMAGE!
                    </span>
                  ) : null}
                </div>
                <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-3">
                  <span>Attack: <strong className="text-slate-200">{user.stats.attack?.level || 1}</strong></span>
                  <span>Willpower: <strong className="text-slate-200">{user.stats.willpower?.level || 1}</strong></span>
                  <span>Armor Integrity: <strong className="text-emerald-400">Optimal</strong></span>
                </div>
              </div>
            </div>

            {/* HP Bar */}
            <div className="w-full sm:w-64 space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-rose-400" /> Vitality
                </span>
                <span className={`font-bold ${playerHealingActive ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {user.hp.current} / {user.hp.max} HP
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full transition-all duration-300 ${
                    playerHealingActive
                      ? 'bg-emerald-400'
                      : playerSustainingDamage
                      ? 'bg-white'
                      : 'bg-gradient-to-r from-rose-600 to-rose-400'
                  }`}
                  style={{ width: `${Math.max(5, (user.hp.current / user.hp.max) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Field Alchemical Belt (Consumable Health Potions) */}
          <div className="mt-4 pt-3.5 border-t border-slate-800/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-emerald-400" />
                <span className="font-display text-xs font-bold text-white uppercase tracking-wider">
                  Field Alchemical Belt
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 font-bold">
                  {totalPotionsOwned} Potions Available
                </span>
              </div>

              {onNavigateToShop && (
                <button
                  type="button"
                  onClick={onNavigateToShop}
                  className="text-[11px] font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors self-start sm:self-auto"
                >
                  <ShoppingBag className="w-3 h-3" />
                  <span>Restock Potions at Rest Shop &rarr;</span>
                </button>
              )}
            </div>

            {/* 4 Potion Quick-Use Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {HEALTH_POTIONS_CATALOG.map((potion) => {
                const qty = user.consumables?.[potion.id] || 0;
                const hasStock = qty > 0;
                return (
                  <div
                    key={potion.id}
                    className={`p-2.5 rounded-xl border transition-all flex flex-col justify-between ${
                      hasStock
                        ? 'bg-slate-900/90 border-slate-700/80 hover:border-emerald-500/50'
                        : 'bg-slate-950/50 border-slate-800/60 opacity-60'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <img
                        src={potion.image}
                        alt={potion.name}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-lg object-cover border border-slate-700 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-[9px] font-mono font-bold px-1 rounded ${
                              potion.rank === 'S'
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                : potion.rank === 'A'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                : potion.rank === 'C'
                                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            }`}
                          >
                            {potion.rank}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-md ${
                              hasStock
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : 'bg-slate-800 text-slate-500'
                            }`}
                          >
                            x{qty}
                          </span>
                        </div>
                        <h5 className="text-[11px] font-bold text-white truncate mt-0.5" title={potion.name}>
                          {potion.name}
                        </h5>
                        <span className="text-[10px] font-mono text-emerald-400 font-semibold block">
                          +{potion.hpRestore} HP
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleUsePotionCombat(potion)}
                      disabled={!hasStock}
                      className={`mt-2 w-full py-1.5 px-2 rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all ${
                        hasStock
                          ? 'bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white shadow-sm shadow-emerald-950/60'
                          : 'bg-slate-800/60 text-slate-500 cursor-not-allowed border border-slate-800'
                      }`}
                    >
                      <FlaskConical className="w-3 h-3" />
                      <span>{hasStock ? 'Drink' : 'Depleted'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Free Tier Lock Gate */}
      {!isPro && (
        <div className="system-panel p-6 sm:p-7 relative overflow-hidden border-rose-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/30">
          <div className="flex flex-col md:flex-row items-center justify-between gap-5">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-rose-400 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30">
                <Lock className="w-3.5 h-3.5" />
                Boss Battles Reserved for Paid Version
              </div>
              <h3 className="font-display text-xl font-bold text-white">
                Unlock High-Stakes Boss Battles & Claim Monumental XP
              </h3>
              <p className="text-xs text-slate-300 max-w-xl">
                The Free Version limits hunters from participating in monumental Boss Quests.
                Contact <strong className="text-white">{APP_CONTACT.phoneFormatted}</strong> or{' '}
                <strong className="text-white">{APP_CONTACT.email}</strong> to pay{' '}
                <strong className="text-amber-400">Ksh {APP_CONTACT.priceKes}</strong> and unlock the
                full version + get the app download sent to your email.
              </p>
            </div>

            <button
              onClick={() =>
                onOpenUpgradeModal('Unlock Paid Version (Ksh 400) to battle and defeat bosses.')
              }
              className="shrink-0 py-3 px-6 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-mono text-xs font-bold uppercase tracking-wider shadow-lg shadow-amber-950/80 flex items-center gap-2 transition-all hover:scale-105"
            >
              <Zap className="w-4 h-4 text-amber-200" />
              <span>Unlock Paid Version (Ksh {APP_CONTACT.priceKes})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Boss Battles Grid with Visual Pictures, Shake & Glow Animations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        {bossList.length === 0 && (
          <div className="col-span-full system-panel p-6 sm:p-8 text-center text-slate-400">
            <Trophy className="w-8 h-8 sm:w-10 sm:h-10 mx-auto text-slate-600 mb-2.5" />
            <p className="text-sm font-semibold text-white">No active boss battles yet.</p>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto mb-3">
              Summon a major milestone project or load high-rank presets below.
            </p>
            <button
              onClick={handleSeedPresets}
              className="py-2 px-3.5 rounded-lg sm:rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono uppercase font-bold tracking-wider transition-colors inline-flex items-center gap-2 shadow-lg shadow-rose-950/50"
            >
              <Skull className="w-4 h-4" />
              <span>Spawn Dungeon Boss Presets</span>
            </button>
          </div>
        )}

        {bossList.map((boss) => {
          const isDefeated = boss.status === 'done';
          const artUrl = getBossArtwork(boss);

          // Calculate combat animation classes when this boss is attacked
          const isBeingAttacked = attackingBossId === boss.id;
          const combatAnimationClass = isBeingAttacked
            ? activeAttackType === 'crit'
              ? 'boss-crit-shake boss-crit-glow'
              : 'boss-hit-shake boss-attack-glow'
            : '';

          // Calculate dynamic Boss HP
          const maxHp = boss.xp;
          const currentHp = isDefeated
            ? 0
            : bossHpMap[boss.id] !== undefined
            ? bossHpMap[boss.id]
            : maxHp;

          return (
            <div
              key={boss.id}
              className={`system-panel overflow-hidden flex flex-col justify-between transition-all relative border ${
                isDefeated
                  ? 'opacity-60 border-slate-800 bg-slate-950/60'
                  : isBeingAttacked
                  ? `${combatAnimationClass} border-rose-500 shadow-2xl`
                  : 'border-rose-500/30 hover:border-rose-500/60 bg-slate-900/90'
              }`}
            >
              {/* Boss Visual Picture Banner */}
              <div className="relative h-36 sm:h-44 md:h-48 w-full overflow-hidden bg-slate-950">
                <img
                  src={artUrl}
                  alt={boss.title}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover transition-transform duration-700 ${
                    isBeingAttacked ? 'scale-110 brightness-125' : 'hover:scale-105'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                {/* Top Status & Stat Badges */}
                <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 max-w-[80%]">
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-md font-bold backdrop-blur-md ${
                      isDefeated
                        ? 'bg-emerald-500/90 text-white border border-emerald-400'
                        : 'bg-rose-600/90 text-white border border-rose-400 shadow-md shadow-rose-950/50'
                    }`}
                  >
                    {isDefeated ? '✓ DEFEATED' : '⚔️ CALAMITY BOSS'}
                  </span>

                  {boss.stats?.map((st) => (
                    <span
                      key={st}
                      className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-950/80 text-slate-200 border border-slate-700 backdrop-blur-md"
                    >
                      {STATS_MAP[st]?.icon} {STATS_MAP[st]?.label}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => handleDeleteBoss(boss.id)}
                  className="absolute top-3 right-3 w-6 h-6 rounded-full bg-slate-950/80 text-slate-400 hover:text-rose-400 flex items-center justify-center text-xs transition-colors border border-slate-700"
                  title="Remove Boss"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Boss Content, Vitality & Combat Actions */}
              <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-display font-bold text-base text-white tracking-tight leading-snug">
                    {boss.title}
                  </h4>

                  {boss.description && (
                    <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                      {boss.description}
                    </p>
                  )}

                  {boss.lore && (
                    <p className="text-[11px] text-slate-500 italic mt-1.5 border-l-2 border-rose-500/40 pl-2">
                      "{boss.lore}"
                    </p>
                  )}

                  {/* Boss Vitality Bar */}
                  <div className="mt-3 pt-2.5 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                      <span className="text-slate-400">Boss Calamity Vitality</span>
                      <span className="text-rose-400 font-bold">
                        {currentHp} / {maxHp} HP
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 transition-all duration-300"
                        style={{ width: `${Math.max(0, (currentHp / maxHp) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mt-2.5 text-xs font-mono">
                    <span className="text-indigo-400 font-semibold">
                      +<strong className="text-white text-sm">{boss.xp}</strong> XP Bounty
                    </span>
                    <span className="text-amber-400 font-semibold">
                      +<strong className="text-amber-300 text-sm">{boss.gold}</strong> Gold
                    </span>
                  </div>
                </div>

                {/* Combat Attack & Defeat Controls */}
                <div className="mt-4 space-y-2">
                  {!isDefeated ? (
                    <>
                      {/* Real-time Attack & Healing Actions with Shake & Glow */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <button
                          type="button"
                          disabled={!isPro}
                          onClick={() => handleAttackBoss(boss, false)}
                          className="py-2 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-mono text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all border border-slate-700 hover:border-rose-500/50"
                        >
                          <Swords className="w-3.5 h-3.5 text-rose-400" />
                          <span>Quick Slash</span>
                        </button>

                        <button
                          type="button"
                          disabled={!isPro}
                          onClick={() => handleAttackBoss(boss, true)}
                          className="py-2 px-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 active:scale-95 text-white font-mono text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-rose-950/60"
                        >
                          <Flame className="w-3.5 h-3.5 text-amber-200" />
                          <span>Crit Burst</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleQuickPotionCombat}
                          className={`py-2 px-2 rounded-xl font-mono text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all border ${
                            totalPotionsOwned > 0
                              ? 'bg-emerald-950/70 hover:bg-emerald-900/90 active:scale-95 text-emerald-300 border-emerald-500/50 hover:border-emerald-400 shadow-md shadow-emerald-950/60'
                              : 'bg-slate-900/50 text-slate-500 border-slate-800 hover:border-slate-700'
                          }`}
                          title={
                            totalPotionsOwned > 0
                              ? `Drink Health Potion (${totalPotionsOwned} remaining)`
                              : 'No potions available. Buy in Rest Shop.'
                          }
                        >
                          <FlaskConical className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Potion ({totalPotionsOwned})</span>
                        </button>
                      </div>

                      {/* Main Defeat & Claim Victory with Truth Verification */}
                      <button
                        disabled={!isPro}
                        onClick={() => {
                          if (!isPro) {
                            onOpenUpgradeModal('Unlock Paid Version (Ksh 400) to defeat Boss Battles.');
                          } else {
                            handleDefeatBoss(boss);
                          }
                        }}
                        className={`w-full py-2.5 px-3 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                          !isPro
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:border-rose-500/60'
                            : 'bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white shadow-md shadow-rose-950/60'
                        }`}
                      >
                        {!isPro ? (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>Defeat Boss (Paid Version Required)</span>
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>Verify Victory & Claim Bounty</span>
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <div className="text-center py-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 rounded-xl border border-emerald-500/30 font-bold">
                      ✓ Boss Slain & Monumental XP Claimed
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Boss Form */}
      <div className="system-panel p-5 sm:p-6 border-slate-800 bg-slate-900/70">
        <span className="system-tag text-xs">Summon Boss Milestone Quest</span>
        <p className="text-xs text-slate-400 mb-4 mt-1">
          Estimate XP honestly. 100 XP = 1 Level. A genuine 3-month project or transformation is worth 500–2500 XP.
        </p>

        <form onSubmit={handleAddBoss} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                Boss Objective / Milestone Title
              </label>
              <input
                type="text"
                required
                disabled={!isPro}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Master Full-Stack Web App, Launch SaaS, Run Marathon"
                className="w-full bg-slate-900/90 border border-slate-800 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none disabled:opacity-50 transition-colors"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                Target Objective Description
              </label>
              <input
                type="text"
                disabled={!isPro}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Key deliverables and victory criteria for completion"
                className="w-full bg-slate-900/90 border border-slate-800 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none disabled:opacity-50 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
              Stats Trained (Select One or More)
            </label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(STATS_MAP) as StatKey[]).map((key) => {
                const active = selectedStats.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!isPro}
                    onClick={() => toggleStat(key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono tracking-wider transition-all ${
                      active
                        ? 'bg-indigo-600 text-white font-bold shadow-sm'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                    } disabled:opacity-50`}
                  >
                    {STATS_MAP[key].icon} {STATS_MAP[key].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                XP Bounty Reward
              </label>
              <input
                type="number"
                min="50"
                max="10000"
                step="50"
                required
                disabled={!isPro}
                value={newXp}
                onChange={(e) => setNewXp(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-800 focus:border-rose-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none disabled:opacity-50 font-mono transition-colors"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                Boss Visual Avatar
              </label>
              <select
                value={artChoice}
                onChange={(e) => setArtChoice(e.target.value)}
                disabled={!isPro}
                className="w-full bg-slate-900/90 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 focus:border-rose-500 focus:outline-none disabled:opacity-50"
              >
                <option value="igris">⚔️ Commander Igris</option>
                <option value="shadowDragon">🐉 Shadow Dragon Kamish</option>
                <option value="demonKing">👑 Demon King Baran</option>
                <option value="beru">🐜 Shadow Monarch Ant Beru</option>
                <option value="frostMonarch">❄️ Frost Monarch</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={!isPro}
              className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-40 transition-all shadow-md shadow-rose-950/50"
            >
              <Plus className="w-4 h-4" />
              <span>Summon Boss Battle</span>
            </button>
          </div>
        </form>
      </div>

      {/* Form of Truth Verification Modal for Boss Defeat */}
      {verificationBoss && (
        <TruthVerificationModal
          isOpen={Boolean(verificationBoss)}
          onClose={() => setVerificationBoss(null)}
          user={user}
          target={{
            id: verificationBoss.id,
            type: 'boss',
            title: verificationBoss.title,
            category: 'Boss Raid',
            stat: verificationBoss.stats[0],
            baseXp: verificationBoss.xp,
            baseGold: verificationBoss.gold,
            loreOrObjective: verificationBoss.description || verificationBoss.lore || 'Monumental Hunter Boss Raid Conquest',
          }}
          onVerified={handleVerifiedBoss}
        />
      )}

      {/* Truth Codex Archive Modal */}
      <TruthLogModal
        isOpen={truthLogModalOpen}
        onClose={() => setTruthLogModalOpen(false)}
        user={user}
        onUpdateUser={onUpdateUser}
      />

      {/* Real-time Scrolling Combat Log Overlay HUD */}
      <BossCombatLogOverlay
        entries={combatLogs}
        isOpen={isCombatLogOpen}
        onToggleOpen={() => setIsCombatLogOpen(!isCombatLogOpen)}
        onClearLogs={() => setCombatLogs([])}
        onTestStrike={(isCrit) => {
          const targetBoss = bossList.find((b) => b.status !== 'done') || bossList[0];
          if (targetBoss) {
            handleAttackBoss(targetBoss, isCrit);
          } else {
            // Simulated combat log entry if no boss is created yet
            const dmg = isCrit
              ? Math.round(200 + Math.random() * 60)
              : Math.round(80 + Math.random() * 25);
            if (isCrit) {
              sound.play('bossSlash');
              appendCombatLog({
                type: 'crit',
                title: 'CRITICAL BURST (Simulated Skirmish)',
                damage: dmg,
                source: user?.name || 'Hunter',
                target: 'Calamity Training Golem',
                details: `Catastrophic critical mana eruption dealt -${dmg} burst damage! Armor integrity shattered.`,
                multiplier: `${(2.2 + Math.random() * 0.5).toFixed(1)}x CRIT`,
                statBonus: `ATK Lvl ${user?.stats?.attack?.level || 1} + Training Focus`,
              });
              spawnFloatingPop(`💥 -${dmg} CRITICAL BURST!`, 'crit');
            } else {
              sound.play('uiClick');
              appendCombatLog({
                type: 'hit',
                title: 'Quick Slash (Simulated Skirmish)',
                damage: dmg,
                source: user?.name || 'Hunter',
                target: 'Calamity Training Golem',
                details: `Standard physical edge contact inflicted -${dmg} slash damage.`,
                statBonus: `ATK Lvl ${user?.stats?.attack?.level || 1}`,
              });
              spawnFloatingPop(`⚔️ -${dmg} SLASH!`, 'hit');
            }
          }
        }}
        hunterName={user?.name || 'Hunter'}
        hunterHp={user?.hp}
        activeBossTitle={bossList.find((b) => b.status !== 'done')?.title || 'No Active Calamity Target'}
      />
    </div>
  );
};
