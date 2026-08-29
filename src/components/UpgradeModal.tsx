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
    if (!activationCode.trim()) return;
    setErrorMessage(null);
    setLoading(true);

    try {
      const res = await api.activateLicense(activationCode.trim());
      if (res.success && res.user) {
        setSuccessMessage(res.message || 'Paid version unlocked successfully!');
        triggerConfetti();
        onPaymentSuccess(res.user);
      } else {
        setErrorMessage(
          res.message ||
            'Invalid license code. Please contact 0110779908 or lord.plageius2@gmail.com to obtain your activation key after paying Ksh 400.'
        );
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Activation failed. Please check your network connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="system-panel w-full max-w-xl p-6 sm:p-7 text-white relative animate-fadein max-h-[92vh] overflow-y-auto shadow-2xl border-slate-800">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white text-xs font-mono px-2 py-1 rounded-md hover:bg-slate-800 transition-colors"
        >
          ✕ CLOSE
        </button>

        {/* Header */}
        <div className="flex items-center gap-3.5 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 shadow-lg shadow-amber-500/10">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] tracking-widest uppercase text-amber-400 font-bold px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30">
                FULL SYSTEM UPGRADE
              </span>
              <span className="text-[10px] font-mono text-slate-400">OFFICIAL PAID EDITION</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white mt-1">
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

        {/* Instructions to Contact for Ksh 400 */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-indigo-500/30 space-y-3.5 mb-5 shadow-lg">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-mono font-bold">
              1
            </span>
            <h3 className="font-display text-sm font-bold text-white uppercase tracking-wide">
              How to Get The Paid Version & App Download:
            </h3>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            To access the complete version with all fields open and receive the app download delivered to your email, contact the developer via phone or email and complete the <strong className="text-amber-400">Ksh 400</strong> payment:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {/* Phone Contact */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 font-bold">
                  <Phone className="w-3.5 h-3.5" />
                  <span>{APP_CONTACT.phoneFormatted}</span>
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
                  href={`https://wa.me/254110779908?text=Hello%2C%20I%20would%20like%20to%20purchase%20the%20paid%20DARTH%20SYSTEM%20app%20for%20Ksh%20400`}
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
                <div className="flex items-center gap-1.5 text-xs font-mono text-indigo-400 font-medium truncate max-w-[170px]" title={APP_CONTACT.email}>
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{APP_CONTACT.email}</span>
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
                href={`mailto:${APP_CONTACT.email}?subject=DARTH%20SYSTEM%20Paid%20App%20Access%20Order&body=Hello%2C%20I%20want%20to%20purchase%20the%20full%20paid%20version%20for%20Ksh%20400.%20My%20email%20is%3A%20${user?.email || ''}`}
                className="w-full py-1.5 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-[11px] font-bold text-center transition-colors flex items-center justify-center gap-1"
              >
                <Mail className="w-3 h-3" /> Send Email Order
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
              Already Contacted & Paid? Enter Activation Key:
            </h3>
          </div>

          <p className="text-xs text-slate-400">
            Enter the activation key you received after your Ksh 400 payment to immediately unlock this web app.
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
                value={activationCode}
                onChange={(e) => setActivationCode(e.target.value.toUpperCase())}
                placeholder="e.g. DARTH-400-PAID or your license key"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3.5 py-2.5 text-xs font-mono tracking-wider text-white placeholder-slate-600 focus:outline-none uppercase transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 active:bg-amber-700 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Activate Paid Version License</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
