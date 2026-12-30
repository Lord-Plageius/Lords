import React from 'react';
import { Crown, Sparkles, ShieldCheck, ArrowRight, Phone, Mail, Lock } from 'lucide-react';
import { UserProfile, isPaidUser, APP_CONTACT } from '../types';

interface TrialBannerProps {
  user: UserProfile | null;
  onOpenUpgradeModal: (reason?: string) => void;
}

export const TrialBanner: React.FC<TrialBannerProps> = ({ user, onOpenUpgradeModal }) => {
  if (!user) return null;

  const isRealOwner = Boolean(
    user.email && (
      user.email.toLowerCase().trim() === 'darth.thechnologies2@gmail.com' ||
      user.email.toLowerCase().trim() === 'lord.plageius2@gmail.com'
    )
  );

  if (isRealOwner) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/40 text-purple-300 text-xs font-mono">
        <Crown className="w-3 h-3 text-amber-400" />
        <span className="font-bold tracking-wider text-amber-300">ADMIN</span>
      </div>
    );
  }

  if (isPaidUser(user)) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
        <Crown className="w-3 h-3 text-emerald-400" />
        <span className="font-bold">PAID ACCESS</span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        onOpenUpgradeModal(
          `Contact ${APP_CONTACT.phoneFormatted} or ${APP_CONTACT.email} to unlock the full Paid Version for Ksh ${APP_CONTACT.priceKes}.`
        )
      }
      className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-mono transition-colors bg-amber-500/10 border-amber-500/30 text-amber-300 hover:border-amber-400/60"
    >
      <Lock className="w-3 h-3 text-amber-400" />
      <span className="font-semibold">FREE VERSION</span>
      <span className="hidden sm:inline px-1.5 py-0.2 rounded bg-amber-500/20 text-[10px] font-bold">
        Unlock
      </span>
    </button>
  );
};

export const TrialExpiredOverlay: React.FC<{
  user: UserProfile | null;
  onOpenUpgradeModal: () => void;
}> = () => {
  // Free version is usable with limited fields; overlay not required to hard-block base usage
  return null;
};
