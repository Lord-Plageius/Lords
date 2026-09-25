import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { UserProfile } from '../types';

interface LeaderboardProps {
  user?: UserProfile | null;
  onUpdateUser?: (updates: Partial<UserProfile>) => void;
  onNavigateToShop?: () => void;
  onOpenUpgradeModal?: (reason?: string) => void;
}

export const Leaderboard: React.FC<LeaderboardProps> = () => {
  return (
    <div className="flex items-center justify-center min-h-[50vh] p-4">
      <div className="system-panel max-w-lg w-full p-8 sm:p-10 text-center border-indigo-500/30 bg-slate-900/80 shadow-2xl relative overflow-hidden">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto mb-5 shadow-lg shadow-indigo-500/10">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <p className="font-display text-lg sm:text-xl font-bold text-white leading-relaxed">
          This dungeon break is under development hunter so please wait while the Architect designs It fully
        </p>
      </div>
    </div>
  );
};
