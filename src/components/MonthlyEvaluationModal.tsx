import React, { useEffect } from 'react';
import { ShieldAlert, AlertTriangle, ArrowDown, Award, Zap, Skull, Flame, CheckCircle2 } from 'lucide-react';
import { HunterRank, UserProfile, getRankDetails } from '../types';
import { sound } from '../utils/soundEffects';

export interface MonthlyEvaluationEvent {
  previousRank: HunterRank;
  newRank: HunterRank;
  isLowestRank: boolean;
  monthString: string;
  punishmentText?: string;
}

interface MonthlyEvaluationModalProps {
  event: MonthlyEvaluationEvent | null;
  user: UserProfile | null;
  onClose: () => void;
  onAcceptPenalty?: (punishmentText: string) => void;
}

export const MonthlyEvaluationModal: React.FC<MonthlyEvaluationModalProps> = ({
  event,
  user,
  onClose,
  onAcceptPenalty,
}) => {
  useEffect(() => {
    if (event) {
      if (event.isLowestRank) {
        sound.play('penalty');
      } else {
        sound.play('levelUp');
      }
    }
  }, [event]);

  if (!event) return null;

  const oldRankDetails = getRankDetails(event.previousRank);
  const newRankDetails = getRankDetails(event.newRank);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
      <div
        className={`system-panel w-full max-w-lg p-6 sm:p-8 text-center text-white relative border-2 ${
          event.isLowestRank
            ? 'blood border-red-500/70 shadow-2xl shadow-red-950/80 ring-2 ring-red-500/40'
            : 'border-amber-500/50 shadow-2xl shadow-amber-950/60'
        }`}
      >
        {/* Top Sigil Icon */}
        <div
          className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4 border ${
            event.isLowestRank
              ? 'bg-red-950/90 border-red-500 text-red-400 sigil-glow'
              : 'bg-amber-950/90 border-amber-500/60 text-amber-400'
          }`}
        >
          {event.isLowestRank ? (
            <Skull className="w-9 h-9 animate-pulse" />
          ) : (
            <ArrowDown className="w-9 h-9" />
          )}
        </div>

        {/* System Tag */}
        <span
          className={`system-tag text-xs tracking-widest uppercase font-black px-3 py-1 rounded-full border ${
            event.isLowestRank
              ? 'blood bg-red-950 text-red-300 border-red-500/70'
              : 'bg-amber-950 text-amber-300 border-amber-500/50'
          }`}
        >
          {event.isLowestRank
            ? '🚨 MANDATORY SYSTEM PUNISHMENT PROTOCOL'
            : '⚠️ MONTHLY EVALUATION: RANK DEMOTION APPLIED'}
        </span>

        {/* Title */}
        <h2 className="font-display text-2xl sm:text-3xl font-black text-white mt-2">
          {event.isLowestRank
            ? 'Lowest Rank Penalty Enforced'
            : 'Monthly Rank Demotion Cycle'}
        </h2>

        <p className="text-xs text-slate-300 mt-2 max-w-md mx-auto leading-relaxed">
          {event.isLowestRank
            ? 'You entered the monthly evaluation cycle at the lowest rank (Rank E). With no rank buffer remaining to demote, the System has triggered an automatic mandatory discipline penalty.'
            : 'Every month, all active hunters are demoted by one rank. Maintain disciplined habit execution and clear tougher daily quests to ascend back!'}
        </p>

        {/* Rank Transition Card */}
        <div className="my-5 p-4 rounded-xl bg-slate-950/90 border border-slate-800 flex items-center justify-center gap-4 sm:gap-6">
          <div className="text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase block mb-1">
              Previous Rank
            </span>
            <div className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 font-mono text-sm font-black text-slate-200">
              Rank {event.previousRank}
            </div>
            <span className="text-[9px] font-mono text-slate-400 mt-1 block">
              {oldRankDetails.title}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center text-rose-400">
            <ArrowDown className="w-6 h-6 animate-bounce" />
            <span className="text-[9px] font-mono uppercase font-bold text-rose-400">
              {event.isLowestRank ? 'Floor Hit' : '-1 Rank'}
            </span>
          </div>

          <div className="text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase block mb-1">
              {event.isLowestRank ? 'Floor Status' : 'New Current Rank'}
            </span>
            <div
              className={`px-3.5 py-1.5 rounded-lg font-mono text-sm font-black border ${
                event.isLowestRank
                  ? 'bg-red-950/80 text-red-400 border-red-500/80'
                  : 'bg-amber-950/80 text-amber-300 border-amber-500/80'
              }`}
            >
              Rank {event.newRank}
            </div>
            <span className="text-[9px] font-mono text-slate-400 mt-1 block">
              {newRankDetails.title}
            </span>
          </div>
        </div>

        {/* Lowest Rank Punishment Box */}
        {event.isLowestRank && event.punishmentText && (
          <div className="my-4 p-4 rounded-xl bg-red-950/60 border border-red-500/60 text-left">
            <div className="flex items-center gap-2 text-red-400 font-mono text-xs font-bold uppercase mb-1">
              <AlertTriangle className="w-4 h-4" />
              <span>Mandatory Physical / Discipline Penalty</span>
            </div>
            <p className="font-mono text-sm sm:text-base font-bold text-red-200 pl-6">
              "{event.punishmentText}"
            </p>
            <p className="text-[10px] font-mono text-slate-400 mt-2 pl-6">
              Failure to execute will compromise your standing in the Hunter Association.
            </p>
          </div>
        )}

        {/* Action Button */}
        <div className="mt-5 space-y-2">
          {event.isLowestRank && event.punishmentText ? (
            <button
              onClick={() => {
                if (onAcceptPenalty) {
                  onAcceptPenalty(event.punishmentText!);
                }
                onClose();
              }}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-mono text-xs font-bold uppercase tracking-wider shadow-lg shadow-red-950/80 transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>I Have Completed the Mandatory Penalty</span>
            </button>
          ) : (
            <button
              onClick={onClose}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-mono text-xs font-black uppercase tracking-wider shadow-lg shadow-amber-950/60 transition-all flex items-center justify-center gap-2"
            >
              <Award className="w-4 h-4" />
              <span>Acknowledge Demotion & Begin Re-Ascension</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
