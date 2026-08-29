import React, { useState, useEffect } from 'react';
import {
  Swords,
  ShieldAlert,
  Flame,
  Zap,
  Award,
  Coins,
  Sparkles,
  X,
  AlertTriangle,
  Heart,
  Skull,
  Crosshair,
  Trophy,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile, HunterRank, StatKey, TruthLogRecord } from '../types';
import { ART_ASSETS } from '../data/artAssets';
import { sound } from '../utils/soundEffects';
import { TruthVerificationModal } from './TruthVerificationModal';

export interface MiniBossEncounterModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
  onVictory: (rewardGold: number, rewardXp: number, truthRecord?: TruthLogRecord) => void;
  productivityScore?: number;
}

interface MiniBossTemplate {
  name: string;
  subtitle: string;
  rank: HunterRank;
  maxHp: number;
  image: string;
  goldReward: number;
  xpReward: number;
  lore: string;
  attacks: Array<{
    id: string;
    name: string;
    damage: number;
    stat: StatKey;
    icon: string;
    description: string;
  }>;
}

const MINI_BOSS_TEMPLATES: MiniBossTemplate[] = [
  {
    name: 'Blood-Red Kasaka',
    subtitle: 'Warden of the Crimson Dungeon Break',
    rank: 'D',
    maxHp: 100,
    image: ART_ASSETS.bosses.igris,
    goldReward: 150,
    xpReward: 75,
    lore: 'A venomous serpent armored in hardened abyssal scales. Triggered by high daily productivity energy accumulation.',
    attacks: [
      { id: 'strike', name: 'Precision Dagger Slash', damage: 35, stat: 'attack', icon: '⚔️', description: 'Swift strike targeting vital scale fractures' },
      { id: 'focus_burst', name: 'Disciplined Mind Blast', damage: 45, stat: 'intelligence', icon: '⚡', description: 'Disrupts boss mana with sharp focus' },
      { id: 'willpower_crush', name: 'Iron Willpower Slam', damage: 55, stat: 'willpower', icon: '🛡️', description: 'Overwhelming decisive strike fueled by daily routine' },
    ],
  },
  {
    name: 'Shadow Gate Commander',
    subtitle: 'Abyssal Vanguard of the Red Gate',
    rank: 'C',
    maxHp: 130,
    image: ART_ASSETS.bosses.dragon,
    goldReward: 200,
    xpReward: 100,
    lore: 'An elite armored vanguard commander emerging from an unstable dimensional breach.',
    attacks: [
      { id: 'shadow_slash', name: 'Shadow Extraction Blade', damage: 45, stat: 'attack', icon: '🗡️', description: 'Channels shadows into a piercing thrust' },
      { id: 'hyper_focus', name: 'Strategic Execution', damage: 50, stat: 'intelligence', icon: '🎯', description: 'Calculated critical point assault' },
      { id: 'monarch_roar', name: 'Awakened Aura Surge', damage: 60, stat: 'willpower', icon: '👑', description: 'Monarch battle aura dealing devastating damage' },
    ],
  },
  {
    name: 'Cerberus of the Underworld',
    subtitle: 'Gatekeeper of the 100% Productivity Rift',
    rank: 'B',
    maxHp: 160,
    image: ART_ASSETS.bosses.demonKing,
    goldReward: 250,
    xpReward: 125,
    lore: 'The three-headed hellhound spawned when a hunter surpasses peak daily performance thresholds.',
    attacks: [
      { id: 'flame_cleave', name: 'Hellfire Cleave', damage: 55, stat: 'attack', icon: '🔥', description: 'Infuses blade with relentless hunter fury' },
      { id: 'codex_strike', name: '30-Day Codex Surge', damage: 60, stat: 'intelligence', icon: '📜', description: 'Applies deep focused learning knowledge' },
      { id: 'arise_burst', name: 'ARISE: Shadow Vanguard', damage: 70, stat: 'willpower', icon: '🌌', description: 'Commands shadow forces in an all-out assault' },
    ],
  },
];

export const MiniBossEncounterModal: React.FC<MiniBossEncounterModalProps> = ({
  isOpen,
  onClose,
  user,
  onVictory,
  productivityScore = 100,
}) => {
  const [bossIndex, setBossIndex] = useState(0);
  const [currentHp, setCurrentHp] = useState(100);
  const [battleLog, setBattleLog] = useState<string[]>([]);
  const [isSlashing, setIsSlashing] = useState(false);
  const [isVictorious, setIsVictorious] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  // Pick boss matching user level / rank
  useEffect(() => {
    if (isOpen) {
      const idx = (user?.level || 1) >= 10 ? 2 : (user?.level || 1) >= 5 ? 1 : 0;
      setBossIndex(idx);
      const selectedBoss = MINI_BOSS_TEMPLATES[idx];
      setCurrentHp(selectedBoss.maxHp);
      setBattleLog([
        `🚨 WARNING: Dimensional Red Gate emergence detected!`,
        `⚔️ ${selectedBoss.name} has appeared from the productivity breach!`,
        `🎯 Objective: Defeat the mini-boss to secure +${selectedBoss.goldReward} Bonus Gold!`,
      ]);
      setIsVictorious(false);
      setClaimed(false);
      setIsVerifying(false);

      // Play emergency alarm / alert chime
      sound.play('alarmAlert');
    }
  }, [isOpen, user?.level]);

  if (!isOpen) return null;

  const currentBoss = MINI_BOSS_TEMPLATES[bossIndex];
  const hpPercent = Math.max(0, Math.round((currentHp / currentBoss.maxHp) * 100));

  const handleAttack = (attack: MiniBossTemplate['attacks'][0]) => {
    if (currentHp <= 0 || isSlashing || isVictorious) return;

    setIsSlashing(true);
    sound.play('bossSlash');

    // Add slight variance to damage based on user stats
    const userStatLevel = user?.stats?.[attack.stat]?.level || 1;
    const statBonus = Math.floor(userStatLevel * 1.5);
    const totalDamage = attack.damage + statBonus;
    const nextHp = Math.max(0, currentHp - totalDamage);

    setCurrentHp(nextHp);
    setBattleLog((prev) => [
      `💥 Hunter used [${attack.name}] dealing ${totalDamage} damage! (${attack.stat.toUpperCase()} +${statBonus})`,
      ...prev.slice(0, 5),
    ]);

    setTimeout(() => {
      setIsSlashing(false);
      if (nextHp <= 0) {
        handleBossDefeated();
      }
    }, 450);
  };

  const handleBossDefeated = () => {
    setIsVictorious(true);
    sound.play('bossVictory');

    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.6 },
      colors: ['#f59e0b', '#ef4444', '#6366f1', '#10b981'],
    });

    setBattleLog((prev) => [
      `🏆 VICTORY! ${currentBoss.name} has been vanquished!`,
      `💰 Bonus Gold (+${currentBoss.goldReward} G) and XP (+${currentBoss.xpReward} XP) unlocked!`,
      ...prev.slice(0, 5),
    ]);
  };

  const handleInitiateClaim = () => {
    if (claimed) return;
    setIsVerifying(true);
  };

  const handleVerifiedVictory = (
    truthRecord: TruthLogRecord,
    finalRewards: { xp: number; gold: number }
  ) => {
    setClaimed(true);
    setIsVerifying(false);
    sound.play('goldPurchase');
    onVictory(finalRewards.gold, finalRewards.xp, truthRecord);
    setTimeout(() => {
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border-2 border-red-500/60 rounded-2xl shadow-2xl shadow-red-950/50 overflow-hidden text-white flex flex-col max-h-[90vh]">
        {/* Top Glowing Red Gate Header Bar */}
        <div className="relative bg-gradient-to-r from-red-950 via-red-900/60 to-slate-900 px-5 py-3.5 border-b border-red-500/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-red-500/20 border border-red-500/50 text-red-400 animate-pulse">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase font-black tracking-widest text-red-400 bg-red-950/80 px-2 py-0.5 rounded border border-red-500/40">
                  RED GATE EMERGENCE
                </span>
                <span className="text-[11px] font-mono text-amber-400 flex items-center gap-1 font-bold">
                  <Coins className="w-3.5 h-3.5" /> +{currentBoss.goldReward} Gold Bonus
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-white tracking-wide">
                Daily Productivity Milestone Encounter
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Boss Display Card with Art */}
          <div className="relative rounded-xl overflow-hidden border border-red-500/40 bg-slate-900/90 flex flex-col sm:flex-row items-center gap-4 p-4">
            {/* Boss Artwork */}
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden border-2 border-red-500/50 shrink-0 bg-slate-950">
              <img
                src={currentBoss.image}
                alt={currentBoss.name}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-transform duration-300 ${
                  isSlashing ? 'scale-110 brightness-150 filter invert-25' : 'hover:scale-105'
                }`}
              />
              <div className="absolute top-1 right-1 px-2 py-0.5 rounded bg-red-950/90 border border-red-500/80 text-[10px] font-mono font-black text-red-300">
                Rank {currentBoss.rank}
              </div>

              {isSlashing && (
                <div className="absolute inset-0 bg-red-600/30 flex items-center justify-center animate-ping">
                  <Swords className="w-10 h-10 text-amber-300 drop-shadow-[0_0_8px_#f59e0b]" />
                </div>
              )}
            </div>

            {/* Boss Stats & HP Bar */}
            <div className="flex-1 w-full space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono text-red-400 uppercase tracking-wider block">
                    {currentBoss.subtitle}
                  </span>
                  <h4 className="font-display text-lg font-bold text-white flex items-center gap-2">
                    {currentBoss.name}
                    {currentHp <= 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[10px] font-mono text-emerald-300">
                        DEFEATED
                      </span>
                    )}
                  </h4>
                </div>
                <div className="text-right">
                  <span className="font-mono text-xs font-bold text-amber-400 flex items-center justify-end gap-1">
                    <Coins className="w-3.5 h-3.5" /> +{currentBoss.goldReward} G
                  </span>
                  <span className="font-mono text-[10px] text-indigo-300">+{currentBoss.xpReward} XP</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-300 leading-relaxed">{currentBoss.lore}</p>

              {/* Boss Health Bar */}
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[11px] font-mono">
                  <span className="text-red-400 flex items-center gap-1">
                    <Heart className="w-3 h-3 text-red-500 fill-red-500" />
                    BOSS HP
                  </span>
                  <span className="text-white font-bold">
                    {currentHp} / {currentBoss.maxHp} ({hpPercent}%)
                  </span>
                </div>
                <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      hpPercent > 50
                        ? 'bg-gradient-to-r from-red-600 to-amber-500'
                        : hpPercent > 20
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                        : 'bg-red-500 animate-pulse'
                    }`}
                    style={{ width: `${hpPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Combat Actions / Slaying Panel */}
          {!isVictorious ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5 text-indigo-400" />
                  Select Hunter Strike to Execute:
                </span>
                <span className="text-[10px] font-mono text-emerald-400">⚡ Zero Mana Cost</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {currentBoss.attacks.map((attack) => (
                  <button
                    key={attack.id}
                    onClick={() => handleAttack(attack)}
                    disabled={isSlashing || currentHp <= 0}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/70 hover:bg-slate-850 hover:shadow-lg hover:shadow-indigo-950/40 text-left transition-all group disabled:opacity-50 disabled:cursor-not-allowed flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-base">{attack.icon}</span>
                        <span className="font-mono text-xs font-bold text-amber-400">
                          -{attack.damage} DMG
                        </span>
                      </div>
                      <span className="font-display text-xs font-bold text-white group-hover:text-indigo-300 block truncate">
                        {attack.name}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block line-clamp-2">
                      {attack.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Victory & Claim Panel */
            <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-amber-950/30 border border-emerald-500/50 text-center space-y-3 animate-fadeIn">
              <div className="inline-flex p-3 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
                <Trophy className="w-8 h-8 text-amber-400 animate-bounce" />
              </div>
              <div>
                <h4 className="font-display text-xl font-bold text-white">
                  Dungeon Cleared — Slaying Reward Secured!
                </h4>
                <p className="text-xs text-slate-300 mt-1">
                  You conquered the daily productivity mini-boss encounter. The System grants you bonus gold and experience points.
                </p>
              </div>

              <div className="flex items-center justify-center gap-4 py-2 font-mono">
                <div className="px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 flex items-center gap-2 text-sm font-bold">
                  <Coins className="w-4 h-4 text-amber-400" />
                  +{currentBoss.goldReward} Bonus Gold
                </div>
                <div className="px-4 py-2 rounded-xl bg-indigo-500/15 border border-indigo-500/40 text-indigo-300 flex items-center gap-2 text-sm font-bold">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  +{currentBoss.xpReward} Bonus XP
                </div>
              </div>

              <button
                onClick={handleInitiateClaim}
                disabled={claimed}
                className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-950/50 transition-all active:scale-98 disabled:opacity-60"
              >
                <Coins className="w-4 h-4" />
                <span>{claimed ? 'Rewards Claimed!' : 'Verify Form of Truth & Claim Bonus'}</span>
              </button>
            </div>
          )}

          {/* Battle Feed Log */}
          <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800/80 space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1">
              System Combat Telemetry
            </span>
            <div className="space-y-0.5 font-mono text-[11px] text-slate-300">
              {battleLog.map((log, i) => (
                <div key={i} className="truncate">
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Truth Verification Modal for Mini Boss Encounter */}
      {isVerifying && (
        <TruthVerificationModal
          isOpen={isVerifying}
          onClose={() => setIsVerifying(false)}
          user={user}
          target={{
            id: 'miniboss_' + Date.now(),
            type: 'boss',
            title: `Red Gate: ${currentBoss.name}`,
            category: 'Productivity Mini-Boss',
            rank: currentBoss.rank,
            baseXp: currentBoss.xpReward,
            baseGold: currentBoss.goldReward,
            loreOrObjective: currentBoss.lore,
          }}
          onVerified={handleVerifiedVictory}
        />
      )}
    </div>
  );
};
