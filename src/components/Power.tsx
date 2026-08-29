import React, { useState } from 'react';
import { Zap, Shield, Sparkles, RefreshCw } from 'lucide-react';
import { UserProfile, StatKey } from '../types';

interface PowerProps {
  user: UserProfile | null;
}

const STATS_MAP: Record<StatKey, { label: string; desc: string; icon: string }> = {
  attack: {
    label: 'Attack',
    desc: 'Body and physical endurance. Trained by workouts, running, cold showers, quality sleep.',
    icon: '💪',
  },
  intelligence: {
    label: 'Intelligence',
    desc: 'Mental sharpness and knowledge. Trained by reading, learning, problem solving, courses.',
    icon: '🧠',
  },
  willpower: {
    label: 'Willpower',
    desc: 'Self-discipline and inner grit. Trained by waking early, deep focus, resisting urge to quit.',
    icon: '🔥',
  },
  charisma: {
    label: 'Charisma',
    desc: 'Social presence and influence. Trained by speaking up, networking, leading conversations.',
    icon: '✨',
  },
  balance: {
    label: 'Balance',
    desc: 'Rest and rejuvenation. Trained by genuine restorative leisure and guilt-free decompression.',
    icon: '🌙',
  },
};

const QUOTES = [
  'Show up before you feel ready.',
  'XP does not lie — neither does gold.',
  'Rest bought is rest earned. Rest stolen does not count.',
  'Difficulty is a dial, not a wall.',
  'A missed day is data, not a verdict.',
  'The System does not negotiate. Neither do you.',
  'Small reps, compounded, outrank one heroic day.',
  'Every S-Rank Hunter was once an E-Rank candidate.',
];

const DIRECTIVES = [
  'Log the habit the moment it is done — not at the end of the day.',
  'One failed quest does not undo the streak. A pattern does.',
  'Emergency quests exist to test your range — do not ignore them.',
  'Gold spent on legitimate rest in the shop is never wasted.',
  'Raise the difficulty dial when your current rank stops costing you anything.',
  'The punishment is not the enemy. Silence about it is.',
  'Consistency outranks intensity. Level up daily, not heroically.',
];

export const Power: React.FC<PowerProps> = ({ user }) => {
  const [quoteIdx, setQuoteIdx] = useState(0);

  const streakSum = (user?.habits || []).reduce((acc, h) => acc + h.streak, 0);
  const powerScore = Math.min(
    100,
    Math.round(
      (user?.level || 1) * 4 + streakSum * 3 + ((user?.xp || 0) / (user?.xpMax || 100)) * 10
    )
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-lg bg-purple-950/60 border border-purple-500/50 flex items-center justify-center text-purple-400 sigil-glow">
          <Zap className="w-6 h-6" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Hunter Power Index</h2>
          <p className="text-xs text-[#9088ab]">
            Live diagnostic of your five core attributes and composite Hunter Power score.
          </p>
        </div>
      </div>

      {/* Top Banner: Directive & Composite Score */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Quote Directive */}
        <div className="lg:col-span-2 system-panel p-6 flex flex-col justify-between">
          <div>
            <span className="system-tag text-xs">System Directive</span>
            <p className="font-display italic text-lg sm:text-xl text-white mt-2 leading-relaxed">
              "{QUOTES[quoteIdx]}"
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-[#221b3f] flex items-center justify-between">
            <span className="text-[10px] font-mono text-[#655d84] uppercase">
              Directive {quoteIdx + 1} of {QUOTES.length}
            </span>
            <button
              onClick={() => setQuoteIdx((prev) => (prev + 1) % QUOTES.length)}
              className="text-xs font-mono text-purple-300 hover:text-white flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Next Directive</span>
            </button>
          </div>
        </div>

        {/* Composite Power Gauge */}
        <div className="system-panel p-6 flex flex-col items-center justify-center text-center">
          <span className="system-tag gold text-xs mb-2">Composite Power</span>
          <div
            className="w-32 h-32 rounded-full flex flex-col items-center justify-center relative my-2"
            style={{
              background: `conic-gradient(#8b5cf6 ${powerScore * 3.6}deg, #1a1433 0deg)`,
              boxShadow: '0 0 24px rgba(139, 92, 246, 0.25)',
            }}
          >
            <div className="w-24 h-24 rounded-full bg-[#140f26] border border-[#2c2352] flex flex-col items-center justify-center">
              <span className="font-mono text-2xl font-black text-white">{powerScore}</span>
              <span className="text-[9px] font-mono text-purple-300 uppercase tracking-widest">
                PTS
              </span>
            </div>
          </div>
          <span className="text-xs text-[#9088ab] font-mono">Rank {user?.difficulty || 'E'} Active</span>
        </div>
      </div>

      {/* 5 Stats Grid */}
      <div>
        <h3 className="font-display text-lg font-bold text-white mb-3">Core Hunter Attributes</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(STATS_MAP).map(([key, meta]) => {
            const statData = user?.stats?.[key as StatKey] || { level: 1, xp: 0, xpMax: 100 };
            const pct = Math.min(100, Math.round((statData.xp / statData.xpMax) * 100));

            return (
              <div key={key} className="system-panel p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-sm text-white">
                    <span>{meta.icon}</span>
                    <span>{meta.label}</span>
                  </div>
                  <span className="font-mono text-xs text-yellow-400 font-bold">
                    Lv. {statData.level}
                  </span>
                </div>

                <p className="text-xs text-[#9088ab] min-h-[2.5rem] leading-relaxed">{meta.desc}</p>

                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] text-[#655d84] mb-1">
                    <span>PROGRESS</span>
                    <span>
                      {statData.xp} / {statData.xpMax} XP
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#0d0a1a] overflow-hidden border border-[#2c2352]">
                    <div
                      className="h-full bg-gradient-to-r from-purple-700 to-purple-400 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Directives Grid */}
      <div className="system-panel p-5">
        <span className="system-tag text-xs">The Tenets of Progression</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
          {DIRECTIVES.map((dir, i) => (
            <div
              key={i}
              className="p-3 rounded bg-[#0d0a1a] border border-[#221b3f] text-xs text-[#eae6f5]/90 flex items-start gap-2.5"
            >
              <span className="font-mono text-purple-400 font-bold text-xs">{i + 1}.</span>
              <span>{dir}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
