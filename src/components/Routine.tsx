import React from 'react';
import { Calendar, CheckCircle2, Clock } from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile, RoutineItem } from '../types';

interface RoutineProps {
  user: UserProfile | null;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
}

export const Routine: React.FC<RoutineProps> = ({ user, onUpdateUser }) => {
  const handleToggle = (id: string) => {
    if (!user) return;
    const routine = user.routine || [];
    const item = routine.find((r) => r.id === id);
    if (!item) return;

    const willBeDone = !item.done;
    const updated = routine.map((r) => (r.id === id ? { ...r, done: willBeDone } : r));

    let xpDelta = willBeDone ? 5 : -5;
    let goldDelta = willBeDone ? 1 : -1;

    let newXp = Math.max(0, user.xp + xpDelta);
    let newLevel = user.level;
    while (newXp >= user.xpMax) {
      newXp -= user.xpMax;
      newLevel += 1;
    }

    if (willBeDone) {
      confetti({
        particleCount: 25,
        spread: 40,
        origin: { y: 0.8 },
      });
    }

    onUpdateUser({
      routine: updated,
      xp: newXp,
      level: newLevel,
      gold: Math.max(0, user.gold + goldDelta),
    });
  };

  const handleLabelChange = (id: string, label: string) => {
    if (!user) return;
    const updated = (user.routine || []).map((r) => (r.id === id ? { ...r, label } : r));
    onUpdateUser({ routine: updated });
  };

  const doneCount = (user?.routine || []).filter((r) => r.done).length;
  const totalCount = user?.routine?.length || 14;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-blue-950/60 border border-blue-500/50 flex items-center justify-center text-blue-400 sigil-glow">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Daily Routine</h2>
            <p className="text-xs text-[#9088ab]">
              Fourteen time slots. Fill in your ideal schedule, check off each block for +5 XP.
            </p>
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-[#140f26] border border-[#2c2352] font-mono text-xs text-blue-300">
          Completed: <strong>{doneCount}</strong> / {totalCount} Blocks
        </div>
      </div>

      {/* Routine Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {user?.routine?.map((item) => (
          <div
            key={item.id}
            className={`p-3 rounded-lg border transition-all flex items-center gap-3 ${
              item.done
                ? 'bg-blue-950/20 border-blue-800/40 text-[#9088ab]'
                : 'bg-[#140f26] border-[#2c2352] text-white hover:border-purple-500/40'
            }`}
          >
            <span className="font-mono text-xs font-bold text-yellow-400 px-2 py-1 rounded bg-[#0d0a1a] border border-[#2c2352] shrink-0">
              {item.time}
            </span>

            <input
              type="text"
              value={item.label}
              onChange={(e) => handleLabelChange(item.id, e.target.value)}
              placeholder="Set planned activity..."
              className="flex-1 bg-transparent border-none text-xs text-white placeholder-[#655d84] focus:outline-none"
            />

            <button
              onClick={() => handleToggle(item.id)}
              className={`w-6 h-6 rounded flex items-center justify-center transition-all ${
                item.done
                  ? 'bg-blue-600 text-white'
                  : 'border border-[#2c2352] hover:border-blue-400'
              }`}
            >
              {item.done && <CheckCircle2 className="w-4 h-4" />}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
