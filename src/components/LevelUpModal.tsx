import React, { useEffect } from 'react';
import {
  Sparkles,
  Shield,
  Crown,
  Zap,
  ArrowRight,
  TrendingUp,
  Award,
  Heart,
  Coins,
  CheckCircle2,
  Flame,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { HunterRank, getRankDetails } from '../types';
import { sound } from '../utils/soundEffects';

export interface LevelUpEvent {
  oldLevel: number;
  newLevel: number;
  oldRank: HunterRank;
  newRank: HunterRank;
  goldEarned?: number;
}

interface LevelUpModalProps {
  isOpen: boolean;
  event: LevelUpEvent | null;
  onClose: () => void;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({ isOpen, event, onClose }) => {
  useEffect(() => {
    if (isOpen && event) {
      // Play triumphant level up fanfare sound effect
      sound.play('levelUp');

      // Trigger dramatic celebratory confetti cascades
      const end = Date.now() + 2.5 * 1000;
      const colors = event.newRank !== event.oldRank
        ? ['#f59e0b', '#ec4899', '#8b5cf6', '#3b82f6', '#10b981']
        : ['#6366f1', '#a855f7', '#ec4899', '#38bdf8'];

      (function frame() {
        confetti({
          particleCount: 4,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.7 },
          colors,
        });
        confetti({
          particleCount: 4,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.7 },
          colors,
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      })();
    }
  }, [isOpen, event]);

  if (!isOpen || !event) return null;

  const isRankUp = event.newRank !== event.oldRank;
  const rankInfo = getRankDetails(event.newRank);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-300">
      {/* Background glowing energy aura */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none flex items-center justify-center">
        <div
          className={`w-[500px] h-[500px] rounded-full blur-[120px] opacity-40 animate-pulse ${
            isRankUp ? 'bg-amber-500' : 'bg-indigo-600'
          }`}
        />
      </div>

      <div className="relative w-full max-w-lg system-panel p-6 sm:p-8 bg-[#0b0817]/95 border-2 border-indigo-500/50 shadow-[0_0_50px_rgba(99,102,241,0.35)] rounded-3xl overflow-hidden text-center space-y-6 animate-in zoom-in-95 duration-300">
        {/* Top Solo Leveling System Alert Tag */}
        <div className="flex items-center justify-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 font-mono text-xs uppercase tracking-widest font-bold animate-pulse">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>[ SYSTEM NOTIFICATION: HUNTER AWAKENING ]</span>
          </div>
        </div>

        {/* Title Header */}
        <div className="space-y-1">
          <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-white uppercase drop-shadow-md">
            {isRankUp ? (
              <span className="bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 bg-clip-text text-transparent">
                RANK ASCENSION!
              </span>
            ) : (
              <span className="bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                LEVEL UP REACHED!
              </span>
            )}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 font-mono">
            {isRankUp
              ? `You have transcended your limits and achieved Rank ${event.newRank} classification!`
              : `Your persistent discipline has increased your combat and cognitive capacity.`}
          </p>
        </div>

        {/* Level & Rank Badge Display */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-indigo-500/30 space-y-4">
          <div className="flex items-center justify-center gap-6">
            {/* Old Status */}
            <div className="space-y-1 opacity-60">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                Previous State
              </span>
              <div className="font-display font-bold text-xl text-slate-300">
                Lv. {event.oldLevel}
              </div>
              <div className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400">
                Rank {event.oldRank}
              </div>
            </div>

            {/* Dynamic Arrow */}
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 rounded-full bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center text-amber-400 animate-bounce">
                <ArrowRight className="w-5 h-5" />
              </div>
            </div>

            {/* New Status */}
            <div className="space-y-1 scale-105 transition-transform">
              <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider font-bold block">
                Ascended State
              </span>
              <div className="font-display font-black text-2xl sm:text-3xl text-white drop-shadow-[0_0_12px_rgba(245,158,11,0.5)]">
                Lv. {event.newLevel}
              </div>
              <div
                className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-gradient-to-r ${rankInfo.badgeColor} text-white shadow-md`}
              >
                Rank {event.newRank}
              </div>
            </div>
          </div>

          {/* If Rank Up, show Rank Title & Perk */}
          {isRankUp && (
            <div className="pt-2 border-t border-slate-800 space-y-1">
              <div className="text-sm font-bold text-amber-300 flex items-center justify-center gap-1.5">
                <Crown className="w-4 h-4 text-amber-400" />
                <span>{rankInfo.title}</span>
              </div>
              <p className="text-[11px] text-slate-300 font-mono">
                System Perk Unlocked: <strong className="text-emerald-400">{rankInfo.perk}</strong>
              </p>
            </div>
          )}
        </div>

        {/* Rewards Unlocked */}
        <div className="grid grid-cols-2 gap-3 text-left">
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Vital Status</span>
              <span className="text-xs font-bold text-emerald-300">HP Fully Restored (100%)</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2.5">
            <Coins className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <span className="text-[10px] font-mono text-slate-400 block uppercase">System Reward</span>
              <span className="text-xs font-bold text-amber-300">+{event.goldEarned || 25} Gold Coins</span>
            </div>
          </div>
        </div>

        {/* Solo Leveling Prompt */}
        <p className="text-[11px] font-mono text-slate-400 italic">
          "The system will continue to grant power to those who execute their daily missions."
        </p>

        {/* Claim & Close Button */}
        <button
          onClick={onClose}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 active:scale-[0.99] text-white font-mono text-xs sm:text-sm font-bold uppercase tracking-wider shadow-lg shadow-indigo-600/40 transition-all flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Accept Awakening & Resume Missions</span>
        </button>
      </div>
    </div>
  );
};
