import React, { useEffect } from 'react';
import { AlertTriangle, Flame, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { UserProfile } from '../types';
import { sound } from '../utils/soundEffects';

interface PenaltyModalProps {
  isOpen: boolean;
  user: UserProfile | null;
  onAcceptPenalty: (penaltyText: string) => void;
}

export const PenaltyModal: React.FC<PenaltyModalProps> = ({
  isOpen,
  user,
  onAcceptPenalty,
}) => {
  useEffect(() => {
    if (isOpen) {
      sound.play('penalty');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const punishments = user?.punishments || [
    '20 push-ups right now. No negotiating.',
    'Deep-clean your desk to zero clutter.',
    'Write a 200-word review of what you avoided today.',
    'Zero phone / entertainment for the next 2 hours.',
  ];

  const randomPunishment =
    punishments[Math.floor(Math.random() * punishments.length)] || '20 push-ups. No negotiating.';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="system-panel blood w-full max-w-md p-6 sm:p-8 text-center text-white relative animate-fadein">
        <div className="w-16 h-16 rounded-full bg-red-950/80 border border-red-500/60 mx-auto flex items-center justify-center text-red-400 mb-4 sigil-glow">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <span className="system-tag blood block text-xs tracking-widest uppercase">
          Penalty Protocol Triggered
        </span>
        <h2 className="font-display text-2xl font-bold text-white mt-1">XP Dropped to Zero</h2>
        <p className="text-xs text-[#9088ab] mt-2">
          The System does not negotiate. Complete the assigned physical or discipline penalty to
          restore baseline status.
        </p>

        <div className="my-5 p-4 rounded-lg bg-[#0d0a1a] border border-red-900/60 text-center">
          <span className="text-[10px] font-mono text-red-400 uppercase tracking-widest block mb-1">
            MANDATORY ASSIGNMENT
          </span>
          <p className="font-mono text-sm sm:text-base font-bold text-red-200">
            "{randomPunishment}"
          </p>
        </div>

        <button
          onClick={() => onAcceptPenalty(randomPunishment)}
          className="w-full py-3 px-4 rounded bg-red-600 hover:bg-red-500 text-white font-mono text-xs font-bold uppercase tracking-wider shadow-lg shadow-red-950/80"
        >
          Penalty Accepted & Completed (+15 XP Reset)
        </button>
      </div>
    </div>
  );
};
