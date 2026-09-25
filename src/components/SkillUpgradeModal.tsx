import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  GraduationCap,
  Award,
  CheckCircle2,
  Lock,
  RotateCcw,
  Check,
  Plus,
  Compass,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile } from '../types';
import {
  SKILL_CATEGORIES,
  PRESET_SKILLS,
  SkillCategoryKey,
} from '../data/skillCategories';
import { sound } from '../utils/soundEffects';

export interface SkillUpgradeEvent {
  type: 'phase_upgrade' | 'cycle_complete';
  previousSkill: string;
  nextSkill?: string;
  phaseCompleted: number; // 1, 2, or 3
}

interface SkillUpgradeModalProps {
  isOpen: boolean;
  event: SkillUpgradeEvent | null;
  user: UserProfile | null;
  onClose: () => void;
  onConfirmUpgrade: (updates: Partial<UserProfile>) => void;
}

export const SkillUpgradeModal: React.FC<SkillUpgradeModalProps> = ({
  isOpen,
  event,
  user,
  onClose,
  onConfirmUpgrade,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<SkillCategoryKey>('it_tech');
  const [newSelectedSkills, setNewSelectedSkills] = useState<string[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !event) return null;

  const isPhaseUpgrade = event.type === 'phase_upgrade';

  const handleConfirmPhaseUpgrade = () => {
    if (!user || !event.nextSkill) return;
    sound.play('levelUp');
    confetti({
      particleCount: 75,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#6366f1', '#f0b429', '#10b981'],
    });

    const nextIndex = (user.currentSkillIndex || 0) + 1;
    const updates: Partial<UserProfile> = {
      currentSkillIndex: nextIndex,
      currentLearning: event.nextSkill,
      gold: (user.gold || 0) + 30,
      xp: (user.xp || 0) + 50,
    };
    onConfirmUpgrade(updates);
    onClose();
  };

  const toggleNewSkill = (skillName: string) => {
    setError(null);
    if (newSelectedSkills.includes(skillName)) {
      setNewSelectedSkills(newSelectedSkills.filter((s) => s !== skillName));
    } else {
      if (newSelectedSkills.length >= 3) {
        setError('Maximum 3 skills selected for the new 90-day cycle.');
        return;
      }
      setNewSelectedSkills([...newSelectedSkills, skillName]);
    }
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    const name = customInput.trim();
    if (newSelectedSkills.includes(name)) {
      setError('Skill already selected.');
      return;
    }
    if (newSelectedSkills.length >= 3) {
      setError('You already have 3 skills selected.');
      return;
    }
    setNewSelectedSkills([...newSelectedSkills, name]);
    setCustomInput('');
    setError(null);
  };

  const handleConfirmCycleRenewal = () => {
    if (newSelectedSkills.length !== 3) {
      setError('Please select exactly 3 skills for your next 90-Day Cycle (1 skill per 30-day block).');
      return;
    }

    sound.play('levelUp');
    confetti({
      particleCount: 100,
      spread: 90,
      origin: { y: 0.5 },
      colors: ['#f0b429', '#a855f7', '#06b6d4'],
    });

    const completedRecord = {
      completedAt: new Date().toISOString(),
      skills: user?.targetSkills || [],
      durationDays: 90,
    };

    const updates: Partial<UserProfile> = {
      targetSkills: newSelectedSkills,
      currentSkillIndex: 0,
      currentLearning: newSelectedSkills[0],
      skillsCycleStartedAt: new Date().toISOString(),
      completedSkillCycles: [...(user?.completedSkillCycles || []), completedRecord],
      gold: (user?.gold || 0) + 100,
      xp: (user?.xp || 0) + 150,
    };

    onConfirmUpgrade(updates);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto">
      <div className="system-panel w-full max-w-2xl p-6 sm:p-8 text-white relative animate-fadein shadow-2xl border-indigo-500/50 my-6 bg-slate-900/95">
        {/* Top Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 mb-3 shadow-lg shadow-indigo-500/20">
            {isPhaseUpgrade ? (
              <GraduationCap className="w-7 h-7 text-indigo-400" />
            ) : (
              <Award className="w-7 h-7 text-amber-400" />
            )}
          </div>

          <span className="system-tag block text-xs tracking-widest uppercase mx-auto">
            {isPhaseUpgrade
              ? '30-Day Protocol // Skill Upgrade Directive'
              : '90-Day Mastery Concluded // New Skill Calibration'}
          </span>

          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-2">
            {isPhaseUpgrade
              ? '30-Day Skill Upgrade Issued!'
              : '90-Day Skill Mastery Cycle Complete!'}
          </h2>

          <p className="text-xs text-slate-300 mt-1.5 max-w-lg mx-auto">
            {isPhaseUpgrade
              ? `You have completed 30 days of deep focus on Phase ${event.phaseCompleted} (${event.previousSkill}). The System now mandates advancing to your next chosen discipline.`
              : 'You have completed all 3 phases of your 90-Day skill cycle. Choose a fresh set of 3 categorized skills to begin your next 90-day mastery cycle.'}
          </p>
        </div>

        {/* Phase Upgrade View */}
        {isPhaseUpgrade ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Previous Skill */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-500/30">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">
                    Phase {event.phaseCompleted} (Completed)
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <h4 className="font-bold text-sm text-slate-200">{event.previousSkill}</h4>
                <p className="text-[11px] text-slate-400 mt-1">30 Days of deliberate study locked in.</p>
              </div>

              {/* Next Skill */}
              <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/50 shadow-md shadow-indigo-950/50">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono uppercase text-indigo-300 font-bold">
                    Phase {event.phaseCompleted + 1} (Incoming Active Focus)
                  </span>
                  <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                </div>
                <h4 className="font-bold text-sm text-white">{event.nextSkill}</h4>
                <p className="text-[11px] text-indigo-200/70 mt-1">
                  Active daily missions, focus timer, and codex will adapt to this discipline.
                </p>
              </div>
            </div>

            {/* Rewards Card */}
            <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">Phase Completion Rewards:</span>
              <div className="flex items-center gap-3">
                <span className="text-indigo-400 font-bold">+50 XP</span>
                <span className="text-amber-400 font-bold">+30 Gold</span>
              </div>
            </div>

            <button
              onClick={handleConfirmPhaseUpgrade}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
            >
              <span>Accept 30-Day Skill Upgrade & Advance</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          /* 90-Day Full Cycle Concluded - Pick 3 New Skills */
          <div className="space-y-5">
            {error && (
              <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-300 text-xs font-mono">
                {error}
              </div>
            )}

            {/* Category Selector Tabs */}
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
              {(Object.keys(SKILL_CATEGORIES) as SkillCategoryKey[]).map((catKey) => {
                const cat = SKILL_CATEGORIES[catKey];
                const Icon = cat.icon;
                const isSelected = selectedCategory === catKey;
                return (
                  <button
                    key={catKey}
                    onClick={() => {
                      sound.play('uiClick');
                      setSelectedCategory(catKey);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                      isSelected
                        ? 'bg-indigo-600 text-white font-bold shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{cat.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Category Skills Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto p-1">
              {PRESET_SKILLS.filter((s) => s.category === selectedCategory).map((skill) => {
                const isChecked = newSelectedSkills.includes(skill.name);
                return (
                  <div
                    key={skill.id}
                    onClick={() => {
                      sound.play('uiClick');
                      toggleNewSkill(skill.name);
                    }}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-start justify-between gap-2 ${
                      isChecked
                        ? 'bg-indigo-950/60 border-indigo-400 shadow-sm'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <h5 className="font-bold text-xs text-white leading-snug">{skill.name}</h5>
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{skill.description}</p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                        isChecked
                          ? 'bg-indigo-600 border-indigo-400 text-white'
                          : 'border-slate-700 bg-slate-900 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Custom Input */}
            <form onSubmit={handleAddCustom} className="flex gap-2">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Or write custom skill (e.g. Distributed Spanner Database, Latin Poetry)..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-mono font-bold flex items-center gap-1 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>

            {/* Selected 3-Skill Sequence Bar */}
            <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Next 90-Day Sequence (30 Days Each):</span>
                <span
                  className={`font-bold ${
                    newSelectedSkills.length === 3 ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {newSelectedSkills.length} / 3 Skills Chosen
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
                {[0, 1, 2].map((idx) => {
                  const s = newSelectedSkills[idx];
                  return (
                    <div
                      key={idx}
                      className={`p-2 rounded-lg border flex flex-col justify-between ${
                        s
                          ? 'bg-indigo-950/40 border-indigo-500/40 text-white'
                          : 'bg-slate-900/50 border-slate-800 text-slate-500 border-dashed'
                      }`}
                    >
                      <span className="text-[9px] uppercase tracking-wider text-indigo-400 font-bold block">
                        Phase {idx + 1} (Days {idx * 30 + 1}-{idx * 30 + 30})
                      </span>
                      <span className="font-bold text-xs truncate mt-0.5">
                        {s || 'Pending Selection...'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={handleConfirmCycleRenewal}
              disabled={newSelectedSkills.length !== 3}
              className={`w-full py-3.5 px-4 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all ${
                newSelectedSkills.length === 3
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black shadow-amber-500/20 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
              }`}
            >
              <span>Initialize New 90-Day Skill Cycle</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
