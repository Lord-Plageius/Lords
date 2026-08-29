import React, { useState, useRef } from 'react';
import {
  ShieldCheck,
  Award,
  Coins,
  Sparkles,
  X,
  Upload,
  Link as LinkIcon,
  Flame,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Camera,
  Activity,
  Zap,
  Lock,
  Swords,
  BookOpen,
  HelpCircle,
  Eye,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile, HunterRank, StatKey, VerificationType, TruthLogRecord } from '../types';
import { sound } from '../utils/soundEffects';

export interface VerificationTargetData {
  id?: string;
  type: VerificationType;
  title: string;
  category?: string;
  stat?: StatKey;
  rank?: HunterRank;
  baseXp: number;
  baseGold: number;
  loreOrObjective?: string;
}

export interface TruthVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
  target: VerificationTargetData | null;
  onVerified: (
    record: TruthLogRecord,
    finalRewards: { xp: number; gold: number }
  ) => void;
}

const STATS_MAP: Record<StatKey, { label: string; icon: string; color: string }> = {
  attack: { label: 'Attack', icon: '💪', color: 'text-rose-400' },
  intelligence: { label: 'Intelligence', icon: '🧠', color: 'text-indigo-400' },
  willpower: { label: 'Willpower', icon: '🔥', color: 'text-amber-400' },
  charisma: { label: 'Charisma', icon: '✨', color: 'text-purple-400' },
  balance: { label: 'Balance', icon: '🌙', color: 'text-emerald-400' },
};

const EXERTION_TIERS = [
  { level: 1 as const, label: 'Warmup / Light', desc: 'Mild effort with zero fatigue', bonus: 0 },
  { level: 2 as const, label: 'Moderate Focus', desc: 'Solid consistent standard execution', bonus: 0 },
  { level: 3 as const, label: 'High Intensity', desc: 'Strong focus, noticeable sweat or fatigue', bonus: 2 },
  { level: 4 as const, label: 'Hardcore Exertion', desc: 'Pushed past discomfort & resistance', bonus: 5 },
  { level: 5 as const, label: 'Limit Break', desc: 'Absolute maximum physical or mental limit', bonus: 10 },
];

export const TruthVerificationModal: React.FC<TruthVerificationModalProps> = ({
  isOpen,
  onClose,
  user,
  target,
  onVerified,
}) => {
  const [proofSummary, setProofSummary] = useState('');
  const [metricValue, setMetricValue] = useState('');
  const [keyInsight, setKeyInsight] = useState('');
  const [deliverableUrl, setDeliverableUrl] = useState('');
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [exertionRating, setExertionRating] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [honestyAccepted, setHonestyAccepted] = useState(false);

  // Scanning animation state
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen || !target) return null;

  const typeConfig = {
    quest: {
      title: 'Quest Completion Proof',
      badge: 'MISSION VERIFICATION',
      badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
      icon: <CheckCircle2 className="w-5 h-5 text-indigo-400" />,
      summaryPrompt: 'Describe your physical execution, reps completed, or task outcome in detail:',
      metricPlaceholder: 'e.g. 50 pushups, 5km run, 10 pullups',
      insightPrompt: 'Tactical Reflection / Energy State:',
      insightPlaceholder: 'e.g. Maintained explosive form, felt energy surge in final set',
    },
    study: {
      title: 'Deliberate Study Session Proof',
      badge: 'INTELLECTUAL CODEX VERIFICATION',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      icon: <BookOpen className="w-5 h-5 text-emerald-400" />,
      summaryPrompt: 'What specific modules, algorithms, techniques, or notes did you internalize?',
      metricPlaceholder: 'e.g. 45 min deep study, 12 flashcards mastered, 1 chapter read',
      insightPrompt: 'Core Concept Internalized / Key Takeaway:',
      insightPlaceholder: 'e.g. Understood pointer arithmetic and heap allocation in memory',
    },
    boss: {
      title: 'Boss Battle Vanquished Proof',
      badge: 'CALAMITY RAID VICTORY VERIFICATION',
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      icon: <Swords className="w-5 h-5 text-rose-400" />,
      summaryPrompt: 'Detail the major breakthrough, milestone, or physical feat achieved to conquer this boss:',
      metricPlaceholder: 'e.g. Shipped MVP v1.0, Ran 10k race, Completed 60-day trial',
      insightPrompt: 'Hunter Epiphany / Milestone Deliverable:',
      insightPlaceholder: 'e.g. Fully solved architectural bottleneck, verified production readiness',
    },
  }[target.type];

  // Integrity bonus calculations
  const hasImage = Boolean(proofImage);
  const hasUrl = Boolean(deliverableUrl.trim());
  const hasMetric = Boolean(metricValue.trim());
  const hasInsight = Boolean(keyInsight.trim());
  const textLength = proofSummary.trim().length;

  let integrityScore = 88;
  if (textLength >= 20) integrityScore += 4;
  if (textLength >= 60) integrityScore += 3;
  if (hasMetric) integrityScore += 2;
  if (hasInsight) integrityScore += 2;
  if (hasImage || hasUrl) integrityScore += 1;
  integrityScore = Math.min(100, integrityScore);

  const selectedTier = EXERTION_TIERS.find((t) => t.level === exertionRating) || EXERTION_TIERS[2];
  const exertionBonusPercent = selectedTier.bonus;
  const imageBonusPercent = hasImage ? 5 : 0;
  const totalBonusPercent = exertionBonusPercent + imageBonusPercent;

  const finalXp = Math.round(target.baseXp * (1 + totalBonusPercent / 100));
  const finalGold = Math.round(target.baseGold * (1 + (totalBonusPercent > 0 ? 0.1 : 0)));

  // File upload handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processImageFile(file);
  };

  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        setProofImage(event.target.result);
        sound.play('uiClick');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (proofSummary.trim().length < 10) {
      sound.play('glitchBuzz');
      alert('System Requirement: Please provide at least 10 characters describing what you accomplished.');
      return;
    }
    if (!honestyAccepted) {
      sound.play('glitchBuzz');
      alert('System Mandate: You must accept the Hunter Honesty Oath to verify this action.');
      return;
    }

    setIsScanning(true);
    setScanStep('🔍 Initializing System Authenticity Scanner...');
    sound.play('uiClick');

    setTimeout(() => {
      setScanStep('⚡ Parsing Hunter Exertion & Neural Payload...');
    }, 400);

    setTimeout(() => {
      setScanStep(`✨ Authenticity Confirmed: ${integrityScore}% Integrity Rating`);
    }, 850);

    setTimeout(() => {
      sound.play('truthVerification');
      confetti({
        particleCount: 100,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#f59e0b', '#10b981', '#ec4899'],
      });

      const truthRecord: TruthLogRecord = {
        id: 'truth_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        type: target.type,
        targetId: target.id,
        targetTitle: target.title,
        targetCategory: target.category,
        stat: target.stat,
        rank: target.rank,
        verifiedAt: new Date().toISOString(),
        proofSummary: proofSummary.trim(),
        keyInsight: keyInsight.trim() || undefined,
        metricValue: metricValue.trim() || undefined,
        deliverableUrl: deliverableUrl.trim() || undefined,
        proofImageUrl: proofImage || undefined,
        exertionRating,
        honestyOathAccepted: true,
        xpEarned: finalXp,
        goldEarned: finalGold,
        integrityScore,
        systemAppraisal:
          integrityScore >= 96
            ? 'Pristine Flawless Execution. Honesty verified.'
            : 'Authenticity confirmed. System record sealed.',
      };

      onVerified(truthRecord, { xp: finalXp, gold: finalGold });
      setIsScanning(false);
      onClose();
    }, 1350);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border-2 border-indigo-500/50 rounded-2xl shadow-2xl shadow-indigo-950/60 overflow-hidden text-white flex flex-col max-h-[92vh]">
        {/* Holographic Header Bar */}
        <div className="relative bg-gradient-to-r from-indigo-950/80 via-slate-900 to-indigo-950/80 px-5 py-4 border-b border-indigo-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/20 border border-indigo-500/50 text-indigo-400 animate-pulse">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`font-mono text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded border ${typeConfig.badgeColor}`}>
                  {typeConfig.badge}
                </span>
                <span className="text-[11px] font-mono text-amber-400 font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> System Truth Protocol
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-white tracking-wide mt-0.5">
                {typeConfig.title}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isScanning}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Target Mission Card Banner */}
        <div className="bg-slate-950/90 border-b border-slate-800/80 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-mono">Target:</span>
              <span className="text-sm font-bold text-white truncate">{target.title}</span>
            </div>
            {target.loreOrObjective && (
              <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{target.loreOrObjective}</p>
            )}
          </div>

          <div className="flex items-center gap-2.5 font-mono text-xs shrink-0">
            {target.stat && STATS_MAP[target.stat] && (
              <span className={`px-2 py-0.5 rounded bg-slate-900 border border-slate-800 ${STATS_MAP[target.stat].color} flex items-center gap-1`}>
                <span>{STATS_MAP[target.stat].icon}</span>
                <span>{STATS_MAP[target.stat].label}</span>
              </span>
            )}
            <span className="px-2 py-0.5 rounded bg-indigo-950/60 text-indigo-300 border border-indigo-500/30 flex items-center gap-1 font-bold">
              <Award className="w-3 h-3 text-indigo-400" />
              +{finalXp} XP {totalBonusPercent > 0 && <span className="text-emerald-400 text-[10px]">(+{totalBonusPercent}%)</span>}
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-950/60 text-amber-300 border border-amber-500/30 flex items-center gap-1 font-bold">
              <Coins className="w-3 h-3 text-amber-400" />
              +{finalGold} G
            </span>
          </div>
        </div>

        {/* Modal Body / Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1 scrollbar-thin">
          {/* Scanning Progress Overlay */}
          {isScanning && (
            <div className="p-4 rounded-xl bg-indigo-950/60 border border-indigo-500/50 flex flex-col items-center justify-center text-center space-y-2 animate-pulse">
              <div className="w-8 h-8 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
              <div className="font-mono text-xs text-indigo-300 font-bold">{scanStep}</div>
              <div className="text-[10px] text-slate-400 font-mono">Affirming genuine Hunter exertion into the permanent system vault...</div>
            </div>
          )}

          {/* Form Description Banner */}
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start gap-2.5">
            <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white">System Principle: </span>
              In accordance with Monarch standards, all growth requires authentic real-world exertion. Provide your proof of execution below to unlock rewards.
            </div>
          </div>

          {/* 1. Summary of Execution (Mandatory) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-400" />
                <span>{typeConfig.summaryPrompt}</span>
                <span className="text-rose-400">*</span>
              </label>
              <span className={`text-[10px] font-mono ${textLength >= 10 ? 'text-emerald-400' : 'text-slate-500'}`}>
                {textLength} chars (min 10)
              </span>
            </div>
            <textarea
              required
              rows={3}
              value={proofSummary}
              onChange={(e) => setProofSummary(e.target.value)}
              placeholder="e.g. Completed 4 sets of 25 reps with strict 45s rest intervals. Overcame fatigue on the 3rd set and pushed through with full range of motion..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
            />
          </div>

          {/* 2. Concrete Metrics & Key Insight Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-amber-400" />
                <span>Quantifiable Metric:</span>
              </label>
              <input
                type="text"
                value={metricValue}
                onChange={(e) => setMetricValue(e.target.value)}
                placeholder={typeConfig.metricPlaceholder}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>{typeConfig.insightPrompt}</span>
              </label>
              <input
                type="text"
                value={keyInsight}
                onChange={(e) => setKeyInsight(e.target.value)}
                placeholder={typeConfig.insightPlaceholder}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {/* 3. Proof Attachment: Photo Upload & Deliverable Link */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-indigo-400" />
                <span>Proof Artifact (Screenshot, Photo, or Deliverable URL)</span>
              </label>
              {hasImage && (
                <span className="text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                  <Check className="w-3 h-3" /> Image Attached (+5% XP Bonus)
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Drag & Drop / File Picker */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`p-3 rounded-xl border-2 border-dashed cursor-pointer transition-all flex flex-col items-center justify-center text-center ${
                  dragActive
                    ? 'border-indigo-400 bg-indigo-950/40'
                    : proofImage
                    ? 'border-emerald-500/40 bg-emerald-950/10'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {proofImage ? (
                  <div className="relative w-full flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 truncate">
                      <img
                        src={proofImage}
                        alt="Proof"
                        className="w-10 h-10 rounded-lg object-cover border border-emerald-500/50 shrink-0"
                      />
                      <div className="text-left truncate">
                        <span className="text-[11px] font-bold text-emerald-300 block truncate">Photo Proof Attached</span>
                        <span className="text-[10px] text-slate-400 font-mono">Click to replace</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setProofImage(null);
                      }}
                      className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-slate-900"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="py-1">
                    <Upload className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                    <span className="text-xs text-slate-300 font-bold block">Upload Photo / Screenshot</span>
                    <span className="text-[10px] text-slate-500 font-mono">Click or drag & drop</span>
                  </div>
                )}
              </div>

              {/* URL Link Input */}
              <div className="space-y-1">
                <div className="relative">
                  <LinkIcon className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="url"
                    value={deliverableUrl}
                    onChange={(e) => setDeliverableUrl(e.target.value)}
                    placeholder="https://github.com/... or https://docs.google.com/..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors font-mono"
                  />
                </div>
                <span className="text-[10px] text-slate-500 block px-1">
                  Optional link to commit, PR, Notion note, Loom video, or shared doc.
                </span>
              </div>
            </div>
          </div>

          {/* 4. Perceived Exertion Scale */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-rose-400" />
                <span>Perceived Effort & Resistance Overcome:</span>
              </label>
              <span className="text-[10px] font-mono text-amber-400">
                {selectedTier.label} ({selectedTier.bonus > 0 ? `+${selectedTier.bonus}% XP` : 'Standard'})
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {EXERTION_TIERS.map((tier) => {
                const isSelected = exertionRating === tier.level;
                return (
                  <button
                    key={tier.level}
                    type="button"
                    onClick={() => setExertionRating(tier.level)}
                    className={`py-2 px-1.5 rounded-xl text-center border transition-all ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold shadow-lg shadow-amber-950/50'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-mono font-black">{tier.level}★</div>
                    <div className="text-[9px] truncate mt-0.5 leading-tight">{tier.label.split('/')[0]}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. System Honesty Oath Checkbox */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                required
                checked={honestyAccepted}
                onChange={(e) => setHonestyAccepted(e.target.checked)}
                className="mt-1 w-4 h-4 rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
              />
              <span className="text-[11px] text-slate-300 leading-snug">
                <span className="font-bold text-white block">Hunter Truth Oath:</span>
                I affirm upon my Hunter Honor that this action was physically or intellectually executed in reality with genuine effort and without falsification.
              </span>
            </label>
          </div>

          {/* Action Footer */}
          <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-800/80">
            <div className="text-[11px] font-mono text-slate-400">
              Integrity: <span className="text-emerald-400 font-bold">{integrityScore}%</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isScanning}
                className="py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-mono transition-colors"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isScanning || !honestyAccepted || proofSummary.trim().length < 10}
                className="py-2 px-5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-mono font-bold uppercase tracking-wider transition-all shadow-lg shadow-indigo-950 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Seal Form of Truth</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
