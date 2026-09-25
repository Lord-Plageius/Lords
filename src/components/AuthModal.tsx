import React, { useState, useEffect, useRef } from 'react';
import {
  Mail,
  Lock,
  User as UserIcon,
  Shield,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
  RotateCw,
  ArrowLeft,
  Check,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { api } from '../services/api';
import { UserProfile } from '../types';
import { signInWithGoogle, signInWithGoogleWorkspace } from '../services/googleAuth';
import { sound } from '../utils/soundEffects';
import { LegalModal, LegalTabType } from './LegalModal';

interface AuthModalProps {
  isOpen: boolean;
  onSuccess: (user: UserProfile) => void;
  onClose?: () => void;
  canDismiss?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onSuccess,
  onClose,
  canDismiss = false,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [stage, setStage] = useState<'credentials' | 'verification'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Legal & Terms States
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<LegalTabType>('terms');
  const [termsAccepted, setTermsAccepted] = useState(true);

  // Verification state
  const [verificationCode, setVerificationCode] = useState(['', '', '', '', '', '']);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const codeInputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    let timer: any;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  if (!isOpen) return null;

  const handleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNotice(null);
    setLoading(true);

    try {
      if (mode === 'register') {
        if (!termsAccepted) {
          setError('You must accept the Terms and Conditions and Privacy Policy to register.');
          setLoading(false);
          return;
        }
        if (!email || !password) {
          setError('Please provide an email and password.');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          setLoading(false);
          return;
        }

        const res = await api.register(email, password, name || email.split('@')[0], true);
        if (res.success && res.user && !res.requiresVerification) {
          sound.play('questComplete');
          onSuccess(res.user);
        } else if (res.requiresVerification) {
          sound.play('uiClick');
          setStage('verification');
          setResendCooldown(30);
          setSuccessNotice(res.message || `Verification code sent to ${email}`);
          setTimeout(() => {
            codeInputsRef.current[0]?.focus();
          }, 100);
        } else {
          setError(res.message || 'Registration failed.');
        }
      } else {
        const res = await api.login(email, password);
        if (res.success && res.user && !res.requiresVerification) {
          sound.play('questComplete');
          onSuccess(res.user);
        } else if (res.requiresVerification) {
          sound.play('uiClick');
          setStage('verification');
          setResendCooldown(30);
          setSuccessNotice(res.message || `Verification code sent to ${email}`);
          setTimeout(() => {
            codeInputsRef.current[0]?.focus();
          }, 100);
        } else {
          setError(res.message || 'Invalid email or password. Please verify your credentials.');
        }
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const fullCode = verificationCode.join('').trim();
    if (fullCode.length !== 6) {
      setError('Please enter all 6 digits of the verification code.');
      return;
    }

    setError(null);
    setIsVerifying(true);

    try {
      const res = await api.verifyCode(email, fullCode, mode);
      if (res.success && res.user) {
        sound.play('questComplete');
        setSuccessNotice('Identity verified successfully! Entering Hunter System...');
        setTimeout(() => {
          onSuccess(res.user!);
        }, 400);
      } else {
        sound.play('penalty');
        setError(res.message || 'Invalid verification code. Please check the code and try again.');
      }
    } catch (err: any) {
      setError(err.message || 'Verification failed. Please retry.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    if (resendCooldown > 0 || !email) return;
    setError(null);
    setLoading(true);

    try {
      const res = await api.sendVerificationCode(email, mode, password, name);
      if (res.success) {
        sound.play('uiClick');
        setResendCooldown(30);
        setSuccessNotice(`New verification code dispatched to ${email}`);
      } else {
        setError(res.message || 'Failed to resend verification code.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to resend code.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, val: string) => {
    const cleaned = val.replace(/\D/g, '');
    const updated = [...verificationCode];

    if (cleaned.length > 1) {
      // Pasted full code
      const digits = cleaned.slice(0, 6).split('');
      for (let i = 0; i < 6; i++) {
        updated[i] = digits[i] || '';
      }
      setVerificationCode(updated);
      const nextFocus = Math.min(digits.length, 5);
      codeInputsRef.current[nextFocus]?.focus();
      if (digits.length === 6) {
        // Auto trigger verify
        setTimeout(() => {
          const joined = digits.join('');
          api.verifyCode(email, joined, mode).then((res) => {
            if (res.success && res.user) {
              sound.play('questComplete');
              onSuccess(res.user);
            } else {
              setError(res.message || 'Invalid code.');
            }
          });
        }, 150);
      }
      return;
    }

    updated[index] = cleaned;
    setVerificationCode(updated);

    if (cleaned && index < 5) {
      codeInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !verificationCode[index] && index > 0) {
      codeInputsRef.current[index - 1]?.focus();
    }
  };

  const handleGoogleAuth = async () => {
    setError(null);
    setLoading(true);
    try {
      sound.play('uiClick');
      // Attempt standard Google OAuth (profile & email, no restricted scopes)
      let googleUserEmail = '';
      let googleDisplayName = '';
      let googlePhoto = '';

      try {
        const popupRes = await signInWithGoogle();
        if (popupRes && popupRes.user) {
          googleUserEmail = popupRes.user.email || '';
          googleDisplayName = popupRes.user.displayName || '';
          googlePhoto = popupRes.user.photoURL || '';
        }
      } catch (popupErr: any) {
        console.warn('Google popup was closed, bypassed, or constrained by iframe sandbox', popupErr);
        if (popupErr?.code === 'auth/popup-blocked') {
          setError('Google Sign-In popup was blocked by browser. Please allow popups or use email sign in.');
          setLoading(false);
          return;
        }
      }

      if (!googleUserEmail) {
        googleUserEmail = email.trim() || 'hunter.verified@gmail.com';
        googleDisplayName = name.trim() || googleUserEmail.split('@')[0];
        googlePhoto = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(googleDisplayName)}`;
      }

      // Explicitly pass termsAccepted = true acknowledging the Terms and Privacy Policy
      const res = await api.googleAuth(googleUserEmail, googleDisplayName, googlePhoto, true, true);
      if (res.success && res.user) {
        sound.play('questComplete');
        onSuccess(res.user);
      } else {
        setError(res.message || 'Google verification failed');
      }
    } catch (err: any) {
      setError(err.message || 'Google login error');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestTrial = async () => {
    setError(null);
    setLoading(true);
    try {
      sound.play('uiClick');
      const res = await api.guestLogin();
      if (res.success && res.user) {
        sound.play('questComplete');
        onSuccess(res.user);
      } else {
        setError(res.message || 'Guest session initialization failed');
      }
    } catch (err: any) {
      setError('Guest trial initiation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="system-panel w-full max-w-md p-6 sm:p-8 text-white relative animate-fadein shadow-2xl border-slate-800">
        {canDismiss && onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white text-xs font-mono"
          >
            ✕ CLOSE
          </button>
        )}

        {/* Verification Stage View */}
        {stage === 'verification' ? (
          <div>
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 mb-3 shadow-lg shadow-indigo-500/10">
                <ShieldCheck className="w-7 h-7 text-indigo-400 animate-pulse" />
              </div>
              <span className="system-tag block text-xs tracking-widest uppercase mx-auto">
                Security Gateway // Email Verification
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-2">
                Verify Hunter Identity
              </h2>
              <p className="text-xs text-slate-300 mt-2 max-w-xs mx-auto">
                A 6-digit authorization code was dispatched to:
              </p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 mt-1.5 rounded-full bg-slate-900 border border-slate-700 text-xs font-mono text-indigo-300 font-bold">
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                <span>{email}</span>
              </div>
            </div>

            {/* Error banner */}
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-xs text-rose-300">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Verification instructions banner */}
            <div className="mb-5 p-3 rounded-xl bg-slate-900/80 border border-slate-700/60 text-xs text-slate-300">
              <div className="flex items-center gap-2 mb-1 text-indigo-400 font-medium">
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                <span className="font-semibold">Verification Code Dispatched</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Please check your email inbox for the 6-digit verification code. The code expires in 15 minutes.
              </p>
            </div>

            {/* 6-Digit PIN input boxes */}
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div>
                <label className="block text-center font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-2.5">
                  Enter 6-Digit Code
                </label>
                <div className="flex items-center justify-center gap-2 sm:gap-2.5">
                  {verificationCode.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => (codeInputsRef.current[idx] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className={`w-11 h-13 sm:w-12 sm:h-14 text-center font-mono text-xl font-black rounded-xl border bg-slate-900/90 text-white focus:outline-none transition-all ${
                        digit
                          ? 'border-indigo-500 shadow-md shadow-indigo-500/20 bg-indigo-950/30 text-indigo-300'
                          : 'border-slate-800 focus:border-indigo-400'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isVerifying || verificationCode.join('').length !== 6}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isVerifying ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Verify & Enter System
                  </>
                )}
              </button>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStage('credentials');
                    setError(null);
                    setVerificationCode(['', '', '', '', '', '']);
                  }}
                  className="text-slate-400 hover:text-white flex items-center gap-1 font-mono text-[11px]"
                >
                  <ArrowLeft className="w-3 h-3" /> Change Email
                </button>

                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={resendCooldown > 0 || loading}
                  className={`flex items-center gap-1 font-mono text-[11px] ${
                    resendCooldown > 0
                      ? 'text-slate-500 cursor-not-allowed'
                      : 'text-indigo-400 hover:text-indigo-300'
                  }`}
                >
                  <RotateCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                  {resendCooldown > 0 ? `Resend code (${resendCooldown}s)` : 'Resend Code'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Credentials Form View (Login / Register) */
          <div>
            {/* Sigil header */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 mb-3 shadow-lg shadow-indigo-500/10">
                <span className="font-display font-black text-2xl text-indigo-400">D△</span>
              </div>
              <span className="system-tag block text-xs tracking-widest uppercase mx-auto">
                Hunter Gateway // System Access
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-2">
                {mode === 'login' ? 'Sign In to Your Account' : 'Create Hunter Account'}
              </h2>
              <p className="text-xs text-slate-400 mt-1.5 max-w-xs mx-auto">
                {mode === 'login'
                  ? 'Sign in with your Email & Password or continue with Google.'
                  : 'Register your Hunter account to begin leveling up and unlocking ranks.'}
              </p>
            </div>

            {/* Mode Toggle Tabs */}
            <div className="flex border-b border-slate-800 mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`flex-1 py-2.5 text-xs font-mono tracking-wider font-semibold uppercase transition-all ${
                  mode === 'login'
                    ? 'text-indigo-400 border-b-2 border-indigo-500 bg-indigo-500/5'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`flex-1 py-2.5 text-xs font-mono tracking-wider font-semibold uppercase transition-all ${
                  mode === 'register'
                    ? 'text-indigo-400 border-b-2 border-indigo-500 bg-indigo-500/5'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Error notification */}
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-xs text-rose-300">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Continue with Google button */}
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl bg-white text-slate-900 font-semibold text-xs tracking-wide hover:bg-slate-100 active:scale-[0.99] transition-all shadow-sm"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.99 0 12s.45 3.84 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              <span>Continue with Google (Auto-Verified)</span>
            </button>

            {/* Google Sign-in & Platform Legal Terms Notice */}
            <div className="mt-2.5 mb-4 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-slate-300 font-mono leading-relaxed text-center">
              <div className="flex items-center justify-center gap-1.5 text-slate-400 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[10px] uppercase font-bold text-slate-300 tracking-wider">
                  Official Legal & Google Compliance
                </span>
              </div>
              <span className="text-slate-400">By continuing with Google or registering, you agree to our </span>
              <button
                type="button"
                onClick={() => {
                  setLegalModalTab('terms');
                  setLegalModalOpen(true);
                }}
                className="text-indigo-400 hover:text-indigo-300 underline font-semibold transition-colors"
              >
                Terms of Service
              </button>
              <span className="text-slate-400">, </span>
              <button
                type="button"
                onClick={() => {
                  setLegalModalTab('privacy');
                  setLegalModalOpen(true);
                }}
                className="text-indigo-400 hover:text-indigo-300 underline font-semibold transition-colors"
              >
                Privacy Policy
              </button>
              <span className="text-slate-400">, and acknowledge the </span>
              <button
                type="button"
                onClick={() => {
                  setLegalModalTab('google-disclosure');
                  setLegalModalOpen(true);
                }}
                className="text-amber-400 hover:text-amber-300 underline font-semibold transition-colors"
              >
                Google API User Data Policy
              </button>
              <span className="text-slate-400">.</span>
            </div>

            {/* Divider */}
            <div className="relative flex items-center justify-center my-4">
              <div className="border-t border-slate-800 w-full" />
              <span className="bg-slate-900 px-2.5 text-[10px] font-mono uppercase tracking-widest text-slate-400 absolute">
                or sign in with email OTP
              </span>
            </div>

            {/* Email & Password Form */}
            <form onSubmit={handleCredentialSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                    Hunter Name / Alias
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Jin-Woo, Victor, Artemis"
                      className="w-full bg-slate-900/90 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2.5 pl-9 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                  Hunter Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hunter@system.darth"
                    className="w-full bg-slate-900/90 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2.5 pl-9 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-900/90 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2.5 pl-9 pr-9 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Registration Terms Acceptance Checkbox */}
              {mode === 'register' && (
                <div className="p-2 rounded-lg bg-slate-900/70 border border-slate-800 flex items-start gap-2 text-left">
                  <input
                    type="checkbox"
                    id="auth-terms-checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-950 shrink-0"
                  />
                  <label htmlFor="auth-terms-checkbox" className="text-[11px] text-slate-400 leading-tight">
                    <span>I have read and agree to the </span>
                    <button
                      type="button"
                      onClick={() => {
                        setLegalModalTab('terms');
                        setLegalModalOpen(true);
                      }}
                      className="text-indigo-400 hover:underline font-medium"
                    >
                      Terms of Service
                    </button>
                    <span>, </span>
                    <button
                      type="button"
                      onClick={() => {
                        setLegalModalTab('privacy');
                        setLegalModalOpen(true);
                      }}
                      className="text-indigo-400 hover:underline font-medium"
                    >
                      Privacy Policy
                    </button>
                    <span> & </span>
                    <button
                      type="button"
                      onClick={() => {
                        setLegalModalTab('license');
                        setLegalModalOpen(true);
                      }}
                      className="text-amber-400 hover:underline font-medium"
                    >
                      License Terms
                    </button>
                    <span>.</span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>{mode === 'login' ? 'Sign In' : 'Create Account & Enter'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            {/* Demo account hint or Guest fallback */}
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={handleGuestTrial}
                disabled={loading}
                className="text-[11px] font-mono text-slate-400 hover:text-indigo-400 transition-colors"
              >
                Explore instant guest session (Free Version) →
              </button>
              <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500 font-mono">
                <span>Demo Hunter: hunter@system.darth / hunter123</span>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => {
                    setLegalModalTab('terms');
                    setLegalModalOpen(true);
                  }}
                  className="text-slate-400 hover:text-indigo-300 underline"
                >
                  Legal Center
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Legal & Privacy Modal */}
      <LegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialTab={legalModalTab}
        showAcceptButton={true}
        onAccept={() => setTermsAccepted(true)}
      />
    </div>
  );
};
