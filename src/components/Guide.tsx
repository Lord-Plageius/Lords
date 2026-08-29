import React from 'react';
import { HelpCircle, Sparkles, Shield, Coins, Zap, Swords, ShoppingBag } from 'lucide-react';

export const Guide: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-lg bg-purple-950/60 border border-purple-500/50 flex items-center justify-center text-purple-400 sigil-glow">
          <HelpCircle className="w-6 h-6" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold text-white">System Guide & Rules</h2>
          <p className="text-xs text-[#9088ab]">
            Understand the formulas, stat mechanics, and rules that govern your leveling.
          </p>
        </div>
      </div>

      {/* Core Loop */}
      <div className="system-panel gold p-6 space-y-3">
        <span className="system-tag gold text-xs">The Fundamental Engine</span>
        <h3 className="font-display text-lg font-bold text-white">The Core Loop</h3>
        <p className="text-xs text-[#eae6f5] leading-relaxed">
          Complete daily tasks and routines → gain XP → level up your hunter rank and specific stat
          attributes → earn Gold (at 5 XP = 1 Gold) → redeem Gold in the Rest Shop for guilt-free
          real-world relaxation. That is the entire engine.
        </p>
      </div>

      {/* Formulas & Mechanics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="system-panel p-5 space-y-3">
          <span className="system-tag text-xs">Mathematical Constants</span>
          <h4 className="font-bold text-sm text-white">Conversion Formulas</h4>
          <div className="space-y-2 text-xs font-mono text-[#9088ab]">
            <div className="p-2 rounded bg-[#0d0a1a] border border-[#2c2352] text-white">
              100 XP = 1 Level (Overall & per Stat)
            </div>
            <div className="p-2 rounded bg-[#0d0a1a] border border-[#2c2352] text-yellow-400">
              5 XP = 1 Gold (Constant conversion)
            </div>
            <div className="p-2 rounded bg-[#0d0a1a] border border-[#2c2352] text-purple-300">
              Easy: 5xp · Medium: 10xp · Hard: 20xp
            </div>
            <div className="p-2 rounded bg-[#0d0a1a] border border-[#2c2352] text-red-300">
              Boss Battles: 500 – 5000+ XP (Monumental goals)
            </div>
          </div>
        </div>

        <div className="system-panel p-5 space-y-3">
          <span className="system-tag text-xs">Difficulty Multiplier</span>
          <h4 className="font-bold text-sm text-white">Global Rank Dial</h4>
          <p className="text-xs text-[#eae6f5]/90 leading-relaxed">
            The Rank dial (E through S) is a global multiplier applied to all quests and routines.
            When your daily habits become easy and effortless, raise the dial from E (1.0x) to D, C,
            B, A, or S (2.0x) to increase stakes and rewards.
          </p>
        </div>
      </div>

      {/* Rules That Matter */}
      <div className="system-panel blood p-6 space-y-3">
        <span className="system-tag blood text-xs">Immutable Directives</span>
        <h4 className="font-display text-base font-bold text-white">The Rules of the System</h4>
        <ul className="space-y-2 text-xs text-[#eae6f5]/90 list-disc list-inside leading-relaxed">
          <li>
            <strong>Assign the correct stat:</strong> Tag tasks honestly (e.g. an Intelligence task
            logged under Attack skews your diagnostic).
          </li>
          <li>
            <strong>Be honest about XP:</strong> The System only transforms you if the numbers
            reflect real effort.
          </li>
          <li>
            <strong>Rest must be bought:</strong> Use your earned Gold to redeem rest perks in the
            Rest Shop — do not steal rest without earning it.
          </li>
          <li>
            <strong>Consistency over intensity:</strong> Leveling up every single day beats a single
            exhausting burst every time.
          </li>
        </ul>
      </div>
    </div>
  );
};
