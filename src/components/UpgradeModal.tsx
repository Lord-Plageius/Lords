import React, { useState } from 'react';
import {
  ShieldCheck,
  Zap,
  Lock,
  CheckCircle2,
  Phone,
  Mail,
  Copy,
  Check,
  Sparkles,
  KeyRound,
  ExternalLink,
  MessageSquare,
  AlertCircle,
  Download
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';
import { UserProfile, APP_CONTACT } from '../types';
import { PaymentQrCode } from './PaymentQrCode';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
  onPaymentSuccess: (updatedUser: UserProfile) => void;
  initialReason?: string;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  onClose,
  user,
  onPaymentSuccess,
  initialReason,
}) => {
  const [activationCode, setActivationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  if (!isOpen) return null;

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#00d084', '#8b5cf6', '#f0b429', '#3b82f6'],
    });
  };

  const copyToClipboard = (text: string, type: 'phone' | 'email') => {
    navigator.clipboard.writeText(text);
    if (type === 'phone') {
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } else {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activationCode.trim() || isLocked) return;
    setErrorMessage(null);
    setLoading(true);

    try {
      const res = await api.activateLicense(activationCode.trim());
      if (res.success && res.user) {
        setSuccessMessage(res.message || 'Paid version unlocked successfully!');
        triggerConfetti();
        onPaymentSuccess(res.user);
      } else {
        if (res.locked) {
          setIsLocked(true);
        }
        setErrorMessage(
          res.message ||
            'Invalid license code. Please contact 0181267642 or lord.plageius2@gmail.com to obtain your activation key after paying Ksh 400.'
        );
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Activation failed. Please check your network connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="system-panel w-full max-w-xl p-4 sm:p-6 md:p-7 text-white relative animate-fadein max-h-[92vh] overflow-y-auto shadow-2xl border-slate-800">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 text-slate-400 hover:text-white text-xs font-mono px-2 py-1 rounded-md hover:bg-slate-800 transition-colors"
        >
          ✕ CLOSE
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-3 sm:mb-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 shadow-lg shadow-amber-500/10">
            <Zap className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[9px] sm:text-[10px] tracking-widest uppercase text-amber-400 font-bold px-1.5 sm:px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30">
                FULL SYSTEM UPGRADE
              </span>
              <span className="text-[9px] sm:text-[10px] font-mono text-slate-400">OFFICIAL PAID EDITION</span>
            </div>
            <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-white mt-0.5 sm:mt-1">
              Unlock Paid Version (All Fields Open)
            </h2>
          </div>
        </div>

        {initialReason && (
          <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{initialReason}</span>
          </div>
        )}

        {/* Pricing & Offer Card */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-amber-950/30 border border-amber-500/30 mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-semibold">
              COMPLETE FULL ACCESS LICENSE
            </span>
            <div className="font-display text-2xl sm:text-3xl font-black text-white mt-0.5 flex items-baseline gap-2">
              <span>Ksh {APP_CONTACT.priceKes}</span>
              <span className="text-xs font-normal text-slate-400 font-sans">
                / One-Time Only
              </span>
            </div>
            <p className="text-[11px] text-slate-300 mt-1">
              All fields & features fully open + App download sent directly to your email.
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
            <Download className="w-3.5 h-3.5" /> Email Delivery
          </div>
        </div>

        {/* Free vs Paid Comparison */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-2">
            <div className="font-mono text-[11px] uppercase tracking-wider text-rose-400 font-bold flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Free Version Limits
            </div>
            <ul className="space-y-1.5 text-slate-400 text-[11px]">
              <li>• Boss Battles are restricted</li>
              <li>• Rest shop limited to Rank D & C only</li>
              <li>• Rank B, A & S rewards locked</li>
              <li>• Advanced skill learning modules gated</li>
            </ul>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-emerald-500/30 text-xs space-y-2">
            <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Paid Version (All Open)
            </div>
            <ul className="space-y-1.5 text-slate-300 text-[11px]">
              <li>• <strong className="text-white">Boss Battles:</strong> All open & defeatable</li>
              <li>• <strong className="text-white">Rest Shop:</strong> All Rank D, C, B, A, S open</li>
              <li>• <strong className="text-white">App Download:</strong> Direct to your email</li>
              <li>• <strong className="text-white">Unlimited:</strong> Habits, templates & routines</li>
            </ul>
          </div>
        </div>

        {/* Step 1: Payment Instructions & Dynamic QR Code */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-indigo-500/30 space-y-4 mb-5 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-mono font-bold shrink-0">
                1
              </span>
              <h3 className="font-display text-sm font-bold text-white uppercase tracking-wide">
                Pay via Pochi la Biashara (0181267642)
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-md font-bold uppercase">
                POCHI LA BIASHARA: 0181267642
              </span>
            </div>
          </div>

          {/* License Details */}
          <div className="p-3.5 rounded-xl border border-amber-500/40 bg-amber-500/10 flex items-center justify-between">
            <div>
              <div className="font-mono text-xs font-bold text-white flex items-center gap-1.5">
                <span>Paid Version License</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold">
                  Lifetime VIP
                </span>
              </div>
              <div className="text-[11px] text-slate-300 mt-0.5">
                Unlocks all specialized domains, exports, priority guilds & continuous progression
              </div>
            </div>
            <div className="font-mono font-black text-amber-400 text-base">Ksh {APP_CONTACT.priceKes}</div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            For all payments, please pay to <strong className="text-amber-400 font-mono">Pochi la Biashara no 0181267642</strong>. Scan the dynamic QR code below with your phone camera or payment scanner to load the exact payment details instantly:
          </p>

          {/* DYNAMIC QR CODE COMPONENT */}
          <PaymentQrCode
            amount={APP_CONTACT.priceKes}
            purpose="DARTH SYSTEM Complete Paid License"
            userEmail={user?.email}
            className="my-1"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {/* Phone Contact */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono uppercase text-slate-400">POCHI LA BIASHARA</div>
                  <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 font-bold mt-0.5">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{APP_CONTACT.phoneFormatted}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(APP_CONTACT.phone, 'phone')}
                  className="text-slate-400 hover:text-white text-[10px] font-mono flex items-center gap-1 bg-slate-800 px-2 py-1 rounded"
                >
                  {copiedPhone ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedPhone ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="flex gap-2">
                <a
                  href={`tel:${APP_CONTACT.phone}`}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[11px] font-bold text-center transition-colors flex items-center justify-center gap-1"
                >
                  <Phone className="w-3 h-3" /> Call
                </a>
                <a
                  href={`https://wa.me/254181267642?text=Hello%2C%20I%20have%20paid%20Ksh%20${APP_CONTACT.priceKes}%20to%20Pochi%20la%20Biashara%200181267642%20for%20PAID%20LICENSE.%20My%20email%20is%3A%20${encodeURIComponent(user?.email || '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-mono text-[11px] font-bold text-center transition-colors flex items-center justify-center gap-1"
                >
                  <MessageSquare className="w-3 h-3" /> WhatsApp
                </a>
              </div>
            </div>

            {/* Email Contact */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono uppercase text-slate-400">DEVELOPER EMAIL</div>
                  <div className="flex items-center gap-1.5 text-xs font-mono text-indigo-400 font-medium truncate max-w-[170px] mt-0.5" title={APP_CONTACT.email}>
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{APP_CONTACT.email}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(APP_CONTACT.email, 'email')}
                  className="text-slate-400 hover:text-white text-[10px] font-mono flex items-center gap-1 bg-slate-800 px-2 py-1 rounded shrink-0"
                >
                  {copiedEmail ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedEmail ? 'Copied' : 'Copy'}
                </button>
              </div>

              <a
                href={`mailto:${APP_CONTACT.email}?subject=DARTH%20SYSTEM%20Pochi%20Payment%20Order&body=Hello%20Lord%20Plageius%2C%20I%20have%20sent%20payment%20to%20Pochi%20la%20Biashara%20no%200181267642.%20My%20email%20is%3A%20${user?.email || ''}`}
                className="w-full py-1.5 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-[11px] font-bold text-center transition-colors flex items-center justify-center gap-1"
              >
                <Mail className="w-3 h-3" /> Send Email Notice
              </a>
            </div>
          </div>
        </div>

        {/* Step 2: License Code Activation */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-mono font-bold">
              2
            </span>
            <h3 className="font-display text-sm font-bold text-white uppercase tracking-wide">
              Paid to Pochi la Biashara? Enter Key or Transaction Reference:
            </h3>
          </div>

          <p className="text-xs text-slate-400">
            Enter the activation key you received after paying via <strong>Pochi la Biashara (0181267642)</strong>, or enter your 10-character transaction confirmation code (e.g. TK78XY8912) to unlock immediately.
          </p>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2 text-xs text-rose-300">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-2 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleActivate} className="space-y-3">
            <div className="relative">
              <input
                type="text"
                required
                disabled={isLocked || loading}
                value={activationCode}
                onChange={(e) => setActivationCode(e.target.value.toUpperCase())}
                placeholder={isLocked ? "Redemption temporarily locked" : "e.g. DARTH-XXXX-XXXX-XXXX-SIG4"}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3.5 py-2.5 text-xs font-mono tracking-wider text-white placeholder-slate-600 focus:outline-none uppercase transition-colors disabled:opacity-50"
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 px-1">
              <span className="flex items-center gap-1.5 text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-500/80" />
                HMAC Cryptographic Validation
              </span>
              <span className="text-slate-500">Strictly Single-Use</span>
            </div>

            <button
              type="submit"
              disabled={loading || isLocked}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 active:bg-amber-700 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{isLocked ? 'Security Lockout Active' : 'Activate Paid Version License'}</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
