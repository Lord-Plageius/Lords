import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Shield,
  BookOpen,
  Target,
  CheckCircle2,
  Code,
  Activity,
  Brain,
  MessageSquare,
  BarChart3,
  Rocket,
  Zap,
  Plus,
  RotateCcw,
  GraduationCap,
  Music,
  Languages,
  BookMarked,
  Layers,
} from 'lucide-react';
import { UserProfile } from '../types';

interface OnboardingModalProps {
  isOpen: boolean;
  user: UserProfile | null;
  onComplete: (updates: Partial<UserProfile>) => void;
}

const INSPIRATION_SKILLS = [
  { id: 'dev', name: 'Full-Stack Software Architecture', icon: Code, category: 'Tech' },
  { id: 'languages', name: 'Foreign Language Fluency', icon: Languages, category: 'Language' },
  { id: 'academics', name: 'Advanced Mathematics & Sciences', icon: GraduationCap, category: 'Academic' },
  { id: 'fitness', name: 'Elite Calisthenics & Strength', icon: Activity, category: 'Physical' },
  { id: 'focus', name: 'Deep Focus & Cognitive Mastery', icon: Brain, category: 'Mind' },
  { id: 'oratory', name: 'High-Stakes Negotiation & Rhetoric', icon: MessageSquare, category: 'Communication' },
  { id: 'data', name: 'Data Analysis & Quantitative Logic', icon: BarChart3, category: 'Tech' },
  { id: 'creative', name: 'Creative Writing & Worldbuilding', icon: BookMarked, category: 'Creative' },
  { id: 'music', name: 'Music Theory & Instrument Mastery', icon: Music, category: 'Art' },
  { id: 'business', name: 'Business Strategy & Product Building', icon: Rocket, category: 'Business' },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  user,
  onComplete,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState(user?.name || '');
  const [currentLearning, setCurrentLearning] = useState(user?.currentLearning || '');
  const [workSchool, setWorkSchool] = useState(user?.workSchool || '');
  const [primaryGoal, setPrimaryGoal] = useState(user?.primaryGoal || '');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    user?.targetSkills && user.targetSkills.length > 0
      ? user.targetSkills
      : []
  );
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const toggleSkill = (skillName: string) => {
    setError(null);
    if (selectedSkills.includes(skillName)) {
      setSelectedSkills(selectedSkills.filter((s) => s !== skillName));
    } else {
      if (selectedSkills.length >= 3) {
        setError('You can select up to 3 active skills for your current focus cycle.');
        return;
      }
      setSelectedSkills([...selectedSkills, skillName]);
    }
  };

  const handleAddCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSkillInput.trim()) return;
    const skillName = customSkillInput.trim();
    if (selectedSkills.includes(skillName)) {
      setError('This skill is already in your selected list.');
      return;
    }
    if (selectedSkills.length >= 3) {
      setError('You can select up to 3 active skills. Unselect one to add another.');
      return;
    }
    setSelectedSkills([...selectedSkills, skillName]);
    setCustomSkillInput('');
    setError(null);
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide your Hunter Alias.');
      return;
    }
    if (!currentLearning.trim()) {
      setError('Please state what you desire to learn and master during this period.');
      return;
    }
    // Pre-populate skills with currentLearning if empty
    if (selectedSkills.length === 0 && currentLearning.trim()) {
      setSelectedSkills([currentLearning.trim()]);
    }
    setError(null);
    setStep(2);
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSkills.length === 0) {
      setError('Please add or select at least 1 skill you desire to learn.');
      return;
    }

    const updates: Partial<UserProfile> = {
      name: name.trim() || user?.name || 'Hunter',
      workSchool: workSchool.trim() || currentLearning.trim(),
      currentLearning: currentLearning.trim(),
      targetSkills: selectedSkills,
      skillsCycleStartedAt: new Date().toISOString(),
      skills: selectedSkills.join(', '),
      primaryGoal: primaryGoal.trim(),
    };

    if (primaryGoal.trim()) {
      const bossGoal = {
        id: 'boss_' + Date.now(),
        title: primaryGoal.trim(),
        stats: ['willpower' as const],
        xp: 300,
        gold: 60,
        status: 'open' as const,
        createdAt: new Date().toISOString(),
      };
      updates.bossBattles = [bossGoal, ...(user?.bossBattles || [])];
    }

    onComplete(updates);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto">
      <div className="system-panel w-full max-w-xl p-6 sm:p-8 text-white relative animate-fadein shadow-2xl border-indigo-500/40 my-8">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 mb-3 shadow-lg shadow-indigo-500/10">
            <Sparkles className="w-7 h-7 text-indigo-400" />
          </div>
          <span className="system-tag block text-xs tracking-widest uppercase mx-auto">
            Hunter Calibration // System Registration
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1.5">
            {step === 1 ? 'What Do You Desire to Learn?' : 'Define Your Active Target Skills'}
          </h2>
          <p className="text-xs text-slate-300 mt-1.5 max-w-md mx-auto">
            {step === 1
              ? 'Calibrate your Hunter profile with what you genuinely desire to master during this time.'
              : 'Add or choose 1 to 3 specific skills or subjects you wish to practice.'}
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div
            className={`h-1.5 rounded-full transition-all ${
              step === 1 ? 'w-12 bg-indigo-500' : 'w-6 bg-emerald-500'
            }`}
          />
          <div
            className={`h-1.5 rounded-full transition-all ${
              step === 2 ? 'w-12 bg-indigo-500' : 'w-6 bg-slate-800'
            }`}
          />
        </div>

        {/* Error notification */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
            {error}
          </div>
        )}

        {/* STEP 1: Basic Identity & Desired Learning Focus */}
        {step === 1 && (
          <form onSubmit={handleNextStep} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                Hunter Name / Alias *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jin-Woo, Victor, Sarah, Kenji"
                className="w-full bg-slate-900/90 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                What do you desire to learn and master during this period? *
              </label>
              <input
                type="text"
                required
                value={currentLearning}
                onChange={(e) => setCurrentLearning(e.target.value)}
                placeholder="e.g. Next.js & TypeScript, Japanese N3, Linear Algebra, Organic Chemistry, Chess..."
                className="w-full bg-slate-900/90 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
              />
              <p className="text-[10px] text-slate-400 mt-1 font-mono">
                The Hunter System adapts all daily study quests and deliberate practice to this domain.
              </p>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                Current Field / School / Context (Optional)
              </label>
              <input
                type="text"
                value={workSchool}
                onChange={(e) => setWorkSchool(e.target.value)}
                placeholder="e.g. Self-Taught, University, Studio, Tech Lab"
                className="w-full bg-slate-900/90 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                Primary Boss Goal (The Big Milestone You Aim to Conquer)
              </label>
              <input
                type="text"
                value={primaryGoal}
                onChange={(e) => setPrimaryGoal(e.target.value)}
                placeholder="e.g. Build production project, Pass certification, Complete portfolio"
                className="w-full bg-slate-900/90 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
            >
              <span>Next: Set Target Skills</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        )}

        {/* STEP 2: Desired Skills */}
        {step === 2 && (
          <form onSubmit={handleFinalSubmit} className="space-y-4">
            {/* Custom Skill Input */}
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-indigo-500/30 space-y-2">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-indigo-300 font-bold">
                Type What You Desire to Learn:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customSkillInput}
                  onChange={(e) => setCustomSkillInput(e.target.value)}
                  placeholder="e.g. Rust Programming, Microeconomics, Piano..."
                  className="flex-1 bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomSkill(e);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddCustomSkill}
                  className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* Currently Selected Skills */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                Selected Active Skills ({selectedSkills.length}/3)
              </span>
              <div className="flex flex-wrap gap-1.5 min-h-[32px]">
                {selectedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-600/30 border border-indigo-500 text-indigo-200 text-xs font-mono font-bold"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className="hover:text-rose-400 text-slate-400 font-bold ml-1"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Inspiration Suggestions */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">
                Or Tap to Add Suggested Disciplines:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 scrollbar-thin">
                {INSPIRATION_SKILLS.map((skill) => {
                  const Icon = skill.icon;
                  const isSelected = selectedSkills.includes(skill.name);

                  return (
                    <div
                      key={skill.id}
                      onClick={() => toggleSkill(skill.name)}
                      className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-all ${
                        isSelected
                          ? 'bg-indigo-600/20 border-indigo-500 text-white ring-1 ring-indigo-500/50'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-indigo-400' : 'text-slate-500'}`} />
                        <span className="truncate">{skill.name}</span>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0 ml-1" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono text-xs"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Initialize Hunter System</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
