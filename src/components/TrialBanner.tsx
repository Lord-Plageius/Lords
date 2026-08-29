import React from 'react';
import { Crown, Sparkles, ShieldCheck, ArrowRight, Phone, Mail, Lock } from 'lucide-react';
import { UserProfile, isPaidUser, APP_CONTACT } from '../types';

interface TrialBannerProps {
  user: UserProfile | null;
  onOpenUpgradeModal: (reason?: string) => void;
}

export const TrialBanner: React.FC<TrialBannerProps> = ({ user, onOpenUpgradeModal }) => {
  if (!user) return null;

  if (user.isOwner || (user.email && user.email.toLowerCase().trim() === 'darthplageius2@gmail.com')) {
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/40 text-purple-300 text-xs font-mono shadow-sm shadow-purple-500/20">
        <Crown className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
        <span className="font-bold tracking-wider text-amber-300">PROJECT OWNER</span>
        <span className="text-[10px] text-purple-300/80 border-l border-purple-700/50 pl-1.5">
          FULL ACCESS // DARTH
        </span>
      </div>
    );
  }

  if (isPaidUser(user)) {
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
        <Crown className="w-3.5 h-3.5 text-amber-400" />
        <span className="font-bold">PAID VERSION (ALL FIELDS OPEN)</span>
        {user.licenseKey && (
          <span className="text-[10px] text-emerald-400/80 border-l border-emerald-700/50 pl-1.5">
            KEY: {user.licenseKey}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div
        onClick={() =>
          onOpenUpgradeModal(
            `Contact ${APP_CONTACT.phoneFormatted} or ${APP_CONTACT.email} to unlock the full Paid Version for Ksh ${APP_CONTACT.priceKes}.`
          )
        }
        className="cursor-pointer inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-mono transition-all hover:scale-[1.02] bg-amber-500/10 border-amber-500/30 text-amber-300 hover:border-amber-400/60"
      >
        <Lock className="w-3.5 h-3.5 text-amber-400" />
        <span className="font-semibold">FREE VERSION</span>
        <button
          type="button"
          className="ml-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[10px] font-bold uppercase tracking-wider border border-amber-500/30"
        >
          Unlock All (Ksh {APP_CONTACT.priceKes})
        </button>
      </div>
    </div>
  );
};

export const TrialExpiredOverlay: React.FC<{
  user: UserProfile | null;
  onOpenUpgradeModal: () => void;
}> = () => {
  // Free version is usable with limited fields; overlay not required to hard-block base usage
  return null;
};
