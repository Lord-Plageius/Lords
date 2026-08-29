import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Play,
  Sparkles,
  Target,
  Clock,
  ExternalLink,
  Edit3,
  Check,
  Plus,
  Compass,
  Award,
  Video,
  ListTodo,
  Trash2,
  Search,
  BookMarked,
  Brain,
  Lightbulb,
  Youtube,
  GraduationCap,
  Layers,
  ChevronRight,
  Flame,
  ArrowRight,
  RotateCcw,
  Zap,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile, StatKey, HunterRank, TruthLogRecord } from '../types';
import {
  SKILL_CATEGORIES,
  PRESET_SKILLS,
  SkillCategoryKey,
} from '../data/skillCategories';
import { getSkillCycleStatus } from '../utils/skillCycle';
import { sound } from '../utils/soundEffects';
import { TruthVerificationModal } from './TruthVerificationModal';
import { TruthLogModal } from './TruthLogModal';

interface LearnProps {
  user: UserProfile | null;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
  onOpenOnboardingModal?: () => void;
  onSimulateSkillUpgrade?: (type: 'phase' | 'cycle') => void;
}

export interface CustomSkillData {
  id: string;
  name: string;
  category: string;
  stat: StatKey;
  notes: string;
  youtubeIdOrUrl?: string;
  syllabus: string[];
  completedMilestones: number[];
  sessionsCompleted: number;
}

const INSPIRATION_DOMAINS = [
  'Full-Stack Web & Mobile Engineering',
  'Data Science, Python & Machine Learning',
  'Japanese / Spanish / Mandarin Language Fluency',
  'Advanced Mathematics & Calculus',
  'Biochemistry & Molecular Genetics',
  'Music Theory & Piano / Guitar Mastery',
  'Elite Calisthenics & Strength Protocol',
  'UI/UX Product Design & Typography',
  'Financial Accounting & Value Investing',
  'Creative Writing & Worldbuilding',
  'Chess Strategy & Tactical Calculation',
  'Public Speaking & Rhetoric',
];

export const Learn: React.FC<LearnProps> = ({
  user,
  onUpdateUser,
  onOpenOnboardingModal,
  onSimulateSkillUpgrade,
}) => {
  const [currentLearningInput, setCurrentLearningInput] = useState(
    user?.currentLearning || ''
  );
  const [isEditingDomain, setIsEditingDomain] = useState(false);
  const [selectedCodexCategory, setSelectedCodexCategory] = useState<SkillCategoryKey>('it_tech');

  const cycleStatus = getSkillCycleStatus(user);

  // Active Skills list derived from user.targetSkills or custom skills
  const activeSkillsList: string[] =
    user?.targetSkills && user.targetSkills.length > 0
      ? user.targetSkills
      : user?.currentLearning
      ? [user.currentLearning]
      : [];

  const [activeSkillTab, setActiveSkillTab] = useState<string>(
    activeSkillsList[0] || ''
  );

  // New Skill Creator State
  const [isAddingSkill, setIsAddingSkill] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('Academic / Tech');
  const [newSkillNotes, setNewSkillNotes] = useState('');
  const [newSkillVideo, setNewSkillVideo] = useState('');

  // Active Video URL Input per skill
  const [videoUrlInputs, setVideoUrlInputs] = useState<Record<string, string>>({});
  const [activeVideoEmbed, setActiveVideoEmbed] = useState<Record<string, string>>({});

  // Study Practice Timers (Minutes:Seconds)
  const [timerActive, setTimerActive] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(25 * 60);
  const [verificationStudy, setVerificationStudy] = useState<{
    skillName: string;
    xp: number;
    gold: number;
  } | null>(null);
  const [truthLogModalOpen, setTruthLogModalOpen] = useState(false);

  // New Milestone Input
  const [newMilestoneText, setNewMilestoneText] = useState('');

  // Synchronize active tab if list changes
  useEffect(() => {
    if (activeSkillsList.length > 0 && !activeSkillsList.includes(activeSkillTab)) {
      setActiveSkillTab(activeSkillsList[0]);
    }
  }, [user?.targetSkills, activeSkillTab]);

  // Timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerActive && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => prev - 1);
      }, 1000);
    } else if (secondsRemaining === 0 && timerActive) {
      setTimerActive(false);
      sound.play('pomodoroBell');
      confetti({ particleCount: 50, spread: 60 });
      handleCompletePracticeSession(currentSkillName);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, secondsRemaining]);

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Helper to extract YouTube video ID or embed
  const getEmbedUrl = (rawInput?: string) => {
    if (!rawInput) return null;
    const trimmed = rawInput.trim();
    if (trimmed.length === 11 && !trimmed.includes('/') && !trimmed.includes('.')) {
      return `https://www.youtube-nocookie.com/embed/${trimmed}`;
    }
    const match = trimmed.match(
      /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
    );
    if (match && match[1]) {
      return `https://www.youtube-nocookie.com/embed/${match[1]}`;
    }
    return null;
  };

  // Handle saving new Domain / Current Focus
  const handleSaveCurrentFocus = () => {
    if (!currentLearningInput.trim()) return;
    onUpdateUser({
      currentLearning: currentLearningInput.trim(),
    });
    setIsEditingDomain(false);
  };

  // Handle adding a new desired skill
  const handleAddDesiredSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newSkillName.trim();
    if (!name) return;

    const currentSkills = user?.targetSkills || [];
    if (currentSkills.includes(name)) {
      alert('This skill is already in your active learning codex.');
      return;
    }

    const updatedSkills = [...currentSkills, name];
    onUpdateUser({
      targetSkills: updatedSkills,
      currentLearning: user?.currentLearning || name,
    });

    if (newSkillVideo.trim()) {
      setActiveVideoEmbed((prev) => ({ ...prev, [name]: newSkillVideo.trim() }));
    }

    setActiveSkillTab(name);
    setNewSkillName('');
    setNewSkillNotes('');
    setNewSkillVideo('');
    setIsAddingSkill(false);
  };

  // Handle removing a skill
  const handleRemoveSkill = (skillToRemove: string) => {
    const currentSkills = user?.targetSkills || [];
    const updatedSkills = currentSkills.filter((s) => s !== skillToRemove);
    onUpdateUser({
      targetSkills: updatedSkills,
    });
    if (activeSkillTab === skillToRemove) {
      setActiveSkillTab(updatedSkills[0] || '');
    }
  };

  // Open Form of Truth verification modal for deliberate practice study session
  const handleCompletePracticeSession = (skillName: string) => {
    if (!user) return;
    sound.play('uiClick');
    setVerificationStudy({
      skillName,
      xp: 35,
      gold: 10,
    });
  };

  const handleVerifiedStudy = (
    truthRecord: TruthLogRecord,
    finalRewards: { xp: number; gold: number }
  ) => {
    if (!user || !verificationStudy) return;
    const skillName = verificationStudy.skillName;

    let newXp = (user.xp || 0) + finalRewards.xp;
    let newLevel = user.level || 1;
    while (newXp >= (user.xpMax || 100)) {
      newXp -= user.xpMax || 100;
      newLevel += 1;
    }

    const currentWatched = { ...(user.learnWatched || {}) };
    const sessionKey = `study_${skillName.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`;
    currentWatched[sessionKey] = true;

    // Stat progression in intelligence
    const stats = { ...user.stats };
    const intelStat = stats.intelligence || { level: 1, xp: 0, xpMax: 100 };
    let intelXp = intelStat.xp + Math.round(finalRewards.xp * 0.6);
    let intelLvl = intelStat.level;
    while (intelXp >= intelStat.xpMax) {
      intelXp -= intelStat.xpMax;
      intelLvl += 1;
    }
    stats.intelligence = { ...intelStat, xp: intelXp, level: intelLvl };

    const updatedTruthLogs = [truthRecord, ...(user.truthLogs || [])];

    onUpdateUser({
      xp: newXp,
      level: newLevel,
      gold: (user.gold || 0) + finalRewards.gold,
      learnWatched: currentWatched,
      stats,
      truthLogs: updatedTruthLogs,
    });

    setVerificationStudy(null);
  };

  const currentSkillName = activeSkillTab || activeSkillsList[0] || 'My Primary Discipline';
  const customEmbedUrl = getEmbedUrl(
    activeVideoEmbed[currentSkillName] || videoUrlInputs[currentSkillName]
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="system-tag text-xs">Hunter Knowledge Codex</span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
            Active Study & Skill Mastery
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            A dynamic learning engine tailored strictly to what you desire to master right now.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTruthLogModalOpen(true)}
            className="py-2 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-indigo-300 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-all"
          >
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span>Truth Codex ({user?.truthLogs?.length || 0})</span>
          </button>

          <button
            onClick={() => setIsAddingSkill(true)}
            className="py-2 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Desired Skill</span>
          </button>
        </div>
      </div>

      {/* 30-Day Skill Cycle & 90-Day Mastery Progression Hub */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/95 to-indigo-950/30 border border-indigo-500/30 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-400 font-bold block">
                30-DAY PROGRESSION & 90-DAY SKILL CYCLE
              </span>
              <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
                <span>Phase {cycleStatus.currentPhase} of 3</span>
                <span className="text-slate-500">•</span>
                <span className="text-indigo-300 font-mono text-xs">
                  {cycleStatus.daysRemainingInPhase} Days Left in Current Skill
                </span>
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenOnboardingModal && (
              <button
                onClick={onOpenOnboardingModal}
                className="py-1.5 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-mono flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3 text-indigo-400" />
                <span>Cycle Codex</span>
              </button>
            )}

            {onSimulateSkillUpgrade && (
              <button
                onClick={() => onSimulateSkillUpgrade('phase')}
                className="py-1.5 px-3 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-xs font-mono font-bold flex items-center gap-1.5"
              >
                <Sparkles className="w-3 h-3 text-indigo-400" />
                <span>Simulate 30d Upgrade</span>
              </button>
            )}
          </div>
        </div>

        {/* 3-Phase Stepper */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[1, 2, 3].map((phaseNum) => {
            const skillIndex = phaseNum - 1;
            const skillName = user?.targetSkills?.[skillIndex] || `Discipline ${phaseNum}`;
            const isCompleted = (user?.currentSkillIndex || 0) > skillIndex;
            const isCurrent = (user?.currentSkillIndex || 0) === skillIndex;
            const isUpcoming = (user?.currentSkillIndex || 0) < skillIndex;

            return (
              <div
                key={phaseNum}
                className={`p-3.5 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-indigo-950/40 border-indigo-500/60 shadow-lg shadow-indigo-950/40'
                    : isCompleted
                    ? 'bg-emerald-950/20 border-emerald-500/40'
                    : 'bg-slate-950/60 border-slate-800/80 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      isCurrent
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        : isCompleted
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Phase {phaseNum} (Days {(phaseNum - 1) * 30 + 1}-{phaseNum * 30})
                  </span>

                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : isCurrent ? (
                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                  )}
                </div>

                <div className="text-xs font-bold text-white truncate">
                  {skillName}
                </div>
                <div className="text-[10px] font-mono text-slate-400 mt-1 flex items-center justify-between">
                  <span>{isCompleted ? 'Mastered' : isCurrent ? 'Active Focus' : 'Locked'}</span>
                  {isCurrent && (
                    <span className="text-indigo-400 font-bold">{cycleStatus.phaseProgressDays}/30 Days</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* 90-day progress bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-slate-400">Total 90-Day Mastery Journey</span>
            <span className="text-amber-400 font-bold">{cycleStatus.daysElapsed}/90 Days ({Math.max(0, 90 - cycleStatus.daysElapsed)}d left)</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(5, (cycleStatus.daysElapsed / 90) * 100))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Current Learning Focus Banner (Editable Inline) */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-indigo-950/50 via-slate-900/90 to-slate-900/90 border border-indigo-500/30 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-indigo-300 font-bold uppercase tracking-widest block">
                CURRENT MAIN LEARNING FOCUS
              </span>
              {isEditingDomain ? (
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="text"
                    value={currentLearningInput}
                    onChange={(e) => setCurrentLearningInput(e.target.value)}
                    placeholder="e.g. Distributed Backend Systems, Organic Chemistry, Japanese Kanji..."
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-indigo-500/60 text-white text-sm font-medium focus:outline-none focus:ring-1 focus:ring-indigo-400 w-72 sm:w-96"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveCurrentFocus}
                    className="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setIsEditingDomain(false)}
                    className="px-2 py-1 text-slate-400 hover:text-white text-xs font-mono"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 mt-0.5">
                  <h3 className="font-display font-bold text-lg text-white">
                    {user?.currentLearning || 'Not yet defined — Click to set your active study goal'}
                  </h3>
                  <button
                    onClick={() => {
                      setCurrentLearningInput(user?.currentLearning || '');
                      setIsEditingDomain(true);
                    }}
                    className="p-1 rounded-md text-slate-400 hover:text-indigo-300 hover:bg-slate-800 transition-colors"
                    title="Edit Current Study Focus"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">
              {activeSkillsList.length} Active Tracks
            </span>
          </div>
        </div>
      </div>

      {/* If No Skills Yet, show Clean Setup Prompter */}
      {activeSkillsList.length === 0 ? (
        <div className="p-8 sm:p-12 rounded-3xl bg-slate-900/60 border border-slate-800 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto">
            <Brain className="w-8 h-8" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="font-display text-xl font-bold text-white">
              What do you desire to learn right now?
            </h3>
            <p className="text-xs text-slate-400">
              Enter any subject, language, framework, craft, or academic domain you want to master during your sessions.
            </p>
          </div>

          {/* Quick Input Form */}
          <form
            onSubmit={handleAddDesiredSkill}
            className="max-w-md mx-auto flex items-center gap-2"
          >
            <input
              type="text"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="e.g. Next.js Architecture, Spanish Fluency, Calculus..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold uppercase tracking-wider"
            >
              Start Track
            </button>
          </form>

          {/* Inspiration Tags */}
          <div className="pt-4 space-y-2">
            <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider block">
              Quick Inspiration Suggestions
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto">
              {INSPIRATION_DOMAINS.map((domain) => (
                <button
                  key={domain}
                  type="button"
                  onClick={() => {
                    const currentSkills = user?.targetSkills || [];
                    onUpdateUser({
                      targetSkills: [...currentSkills, domain],
                      currentLearning: user?.currentLearning || domain,
                    });
                    setActiveSkillTab(domain);
                  }}
                  className="px-3 py-1.5 rounded-full bg-slate-950 border border-slate-800 hover:border-indigo-500/50 text-slate-300 hover:text-white text-xs transition-colors flex items-center gap-1.5"
                >
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  <span>{domain}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Skill Selector Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
            {activeSkillsList.map((skillName) => {
              const isActive = activeSkillTab === skillName;
              return (
                <button
                  key={skillName}
                  onClick={() => setActiveSkillTab(skillName)}
                  className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold tracking-wide whitespace-nowrap flex items-center gap-2 border transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/25'
                      : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <BookMarked className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{skillName}</span>
                </button>
              );
            })}

            <button
              onClick={() => setIsAddingSkill(true)}
              className="px-3 py-2 rounded-xl bg-slate-900/50 border border-dashed border-slate-800 hover:border-indigo-500/60 text-slate-400 hover:text-indigo-300 text-xs font-mono flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Skill</span>
            </button>
          </div>

          {/* Active Skill Mastery Dashboard */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Masterclass Video & Study Material */}
            <div className="lg:col-span-2 space-y-6">
              {/* Active Skill Title Card */}
              <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/90 border border-indigo-500/20 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">
                      ACTIVE HUNTER TRACK
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                      {currentSkillName}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Deliberate study focus for your current development cycle.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                        currentSkillName + ' tutorial masterclass'
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 text-xs font-mono flex items-center gap-1.5 transition-colors"
                      title="Search YouTube Lectures for this Skill"
                    >
                      <Youtube className="w-4 h-4" />
                      <span className="hidden sm:inline">Search Lectures</span>
                    </a>

                    <button
                      onClick={() => handleRemoveSkill(currentSkillName)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 hover:text-rose-400 text-slate-400 transition-colors"
                      title="Remove this track"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Video Lecture Player / Embed */}
                <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 aspect-video relative flex items-center justify-center">
                  {customEmbedUrl ? (
                    <iframe
                      src={customEmbedUrl}
                      title={`Lecture for ${currentSkillName}`}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="text-center p-6 space-y-3">
                      <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 mx-auto">
                        <Video className="w-6 h-6" />
                      </div>
                      <div className="space-y-1 max-w-sm">
                        <h4 className="text-sm font-bold text-white">
                          No Custom Lecture Video Linked Yet
                        </h4>
                        <p className="text-xs text-slate-400">
                          Paste any YouTube video URL or ID below to watch masterclass lectures directly inside the app.
                        </p>
                      </div>
                      <div className="pt-2 flex items-center justify-center gap-2">
                        <a
                          href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                            currentSkillName + ' masterclass course'
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold flex items-center gap-1.5"
                        >
                          <Search className="w-3.5 h-3.5" />
                          <span>Find Video on YouTube</span>
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                {/* Custom Video URL Input Form */}
                <div className="flex items-center gap-2 pt-1">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={videoUrlInputs[currentSkillName] || ''}
                      onChange={(e) =>
                        setVideoUrlInputs({
                          ...videoUrlInputs,
                          [currentSkillName]: e.target.value,
                        })
                      }
                      placeholder="Paste YouTube Lecture URL or Video ID (e.g. https://youtu.be/...)"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <button
                    onClick={() => {
                      const input = videoUrlInputs[currentSkillName];
                      if (input) {
                        setActiveVideoEmbed({
                          ...activeVideoEmbed,
                          [currentSkillName]: input,
                        });
                      }
                    }}
                    className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold uppercase tracking-wider"
                  >
                    Load Video
                  </button>
                </div>
              </div>
            </div>

            {/* Right Col: 25-Min Study Timer & Practice Logger */}
            <div className="space-y-6">
              {/* Study Focus Timer */}
              <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4 text-center">
                <div className="flex items-center justify-center gap-2 text-xs font-mono text-indigo-400 font-bold uppercase tracking-wider">
                  <Clock className="w-4 h-4" />
                  <span>Deliberate Practice Timer</span>
                </div>

                <div className="font-display font-black text-4xl sm:text-5xl text-white tracking-tight drop-shadow-md">
                  {formatTimer(secondsRemaining)}
                </div>

                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => setTimerActive(!timerActive)}
                    className={`py-2.5 px-5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all ${
                      timerActive
                        ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30'
                    }`}
                  >
                    {timerActive ? 'Pause Timer' : 'Start 25-Min Focus'}
                  </button>

                  <button
                    onClick={() => {
                      setTimerActive(false);
                      setSecondsRemaining(25 * 60);
                    }}
                    className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono"
                    title="Reset to 25 min"
                  >
                    Reset
                  </button>
                </div>
              </div>

              {/* Complete Practice Action Card */}
              <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-indigo-950/40 to-slate-900/90 border border-indigo-500/30 space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider">
                    REWARD GATEWAY
                  </span>
                  <h4 className="font-display text-base font-bold text-white">
                    Register Study Session
                  </h4>
                  <p className="text-xs text-slate-300">
                    Log completed deliberate practice for <strong className="text-white">{currentSkillName}</strong>.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">SESSION REWARDS:</span>
                  <div className="flex items-center gap-2 font-bold">
                    <span className="text-indigo-400">+35 XP</span>
                    <span className="text-amber-400">+10 Gold</span>
                    <span className="text-emerald-400">+20 INT</span>
                  </div>
                </div>

                <button
                  onClick={() => handleCompletePracticeSession(currentSkillName)}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-[0.99] text-white font-mono text-xs font-bold uppercase tracking-wider shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Log Completed Session</span>
                </button>
              </div>

              {/* Quick Inspiration Card */}
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-left space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
                  <Lightbulb className="w-4 h-4 text-amber-400" />
                  <span>Study Discipline Rule</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed font-mono">
                  High performers do not passively browse content. Spend 20% consuming theory, and 80% producing code, notes, proofs, or active recall drills.
                </p>
              </div>
            </div>
          </div>

          {/* Classified Skill Taxonomy Codex Explorer */}
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <span className="system-tag text-xs">Skill Codex Library</span>
                <h3 className="font-display text-lg font-bold text-white mt-1">
                  Classified Skill Disciplines Taxonomy
                </h3>
                <p className="text-xs text-slate-400">
                  Browse categorized skill paths across IT, Communications, Leadership, Physical, Mindset, and more.
                </p>
              </div>
              <span className="text-[11px] font-mono text-indigo-400">
                {Object.values(SKILL_CATEGORIES).length} Mastery Domains
              </span>
            </div>

            {/* Category Selector Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
              {Object.values(SKILL_CATEGORIES).map((cat) => {
                const isSelected = selectedCodexCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    onClick={() => setSelectedCodexCategory(cat.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold whitespace-nowrap border transition-all ${
                      isSelected
                        ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    {cat.shortLabel || cat.label}
                  </button>
                );
              })}
            </div>

            {/* Selected Category Skill List */}
            {(() => {
              const activeCat = SKILL_CATEGORIES[selectedCodexCategory];
              const skillsInCat = PRESET_SKILLS.filter((s) => s.category === selectedCodexCategory);

              return (
                <div className="space-y-3">
                  <div className="text-xs text-slate-300">
                    <span className="font-bold text-white">{activeCat?.label}: </span>
                    <span className="text-slate-400">{activeCat?.description}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {skillsInCat.map((item, idx) => {
                      const isAlreadyTarget = (user?.targetSkills || []).includes(item.name);
                      const isCurrentLearning = user?.currentLearning === item.name;

                      return (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 hover:border-indigo-500/40 space-y-2 transition-all flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h4 className="text-xs font-bold text-white">{item.name}</h4>
                              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
                                {item.stat}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 leading-relaxed">
                              {item.description}
                            </p>
                          </div>

                          <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-900">
                            {isCurrentLearning ? (
                              <span className="text-[10px] font-mono font-bold text-emerald-400 flex items-center gap-1">
                                <Check className="w-3 h-3" /> Active Focus
                              </span>
                            ) : isAlreadyTarget ? (
                              <span className="text-[10px] font-mono text-indigo-400 flex items-center gap-1">
                                <Check className="w-3 h-3" /> In Codex Track
                              </span>
                            ) : (
                              <button
                                onClick={() => {
                                  sound.play('uiClick');
                                  const currentSkills = user?.targetSkills || [];
                                  onUpdateUser({
                                    targetSkills: [...currentSkills, item.name],
                                    currentLearning: user?.currentLearning || item.name,
                                  });
                                  setActiveSkillTab(item.name);
                                }}
                                className="text-[10px] font-mono font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                              >
                                <Plus className="w-3 h-3" /> Add to Codex
                              </button>
                            )}

                            {!isCurrentLearning && (
                              <button
                                onClick={() => {
                                  sound.play('uiClick');
                                  onUpdateUser({
                                    currentLearning: item.name,
                                  });
                                }}
                                className="text-[10px] font-mono text-slate-400 hover:text-white"
                              >
                                Set as Focus
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        </>
      )}

      {/* Add New Desired Skill Modal */}
      {isAddingSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md system-panel p-6 bg-slate-950 border border-indigo-500/40 rounded-3xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-indigo-400" />
                <h3 className="font-display font-bold text-lg text-white">
                  Add Desired Skill / Subject
                </h3>
              </div>
              <button
                onClick={() => setIsAddingSkill(false)}
                className="text-slate-400 hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddDesiredSkill} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-300 uppercase tracking-wider block">
                  Skill / Subject Name
                </label>
                <input
                  type="text"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  placeholder="e.g. Distributed Systems, Japanese Kanji, Calculus..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm focus:outline-none focus:border-indigo-500"
                  required
                  autoFocus
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-300 uppercase tracking-wider block">
                  Category / Discipline
                </label>
                <input
                  type="text"
                  value={newSkillCategory}
                  onChange={(e) => setNewSkillCategory(e.target.value)}
                  placeholder="e.g. Engineering, Languages, Sciences, Arts..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-300 uppercase tracking-wider block">
                  Optional YouTube Lecture URL or ID
                </label>
                <input
                  type="text"
                  value={newSkillVideo}
                  onChange={(e) => setNewSkillVideo(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddingSkill(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold uppercase tracking-wider shadow-md shadow-indigo-600/30"
                >
                  Add to Active Tracks
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Form of Truth Verification Modal for Study Session */}
      {verificationStudy && (
        <TruthVerificationModal
          isOpen={Boolean(verificationStudy)}
          onClose={() => setVerificationStudy(null)}
          user={user}
          target={{
            id: 'study_' + Date.now(),
            type: 'study',
            title: `Mastery Study: ${verificationStudy.skillName}`,
            category: 'Deliberate Practice',
            stat: 'intelligence',
            baseXp: verificationStudy.xp,
            baseGold: verificationStudy.gold,
            loreOrObjective: `Deliberate Practice & Study session logged for ${verificationStudy.skillName}. Sealed via Hunter Truth Verification.`,
          }}
          onVerified={handleVerifiedStudy}
        />
      )}

      {/* Truth Codex Archive Modal */}
      <TruthLogModal
        isOpen={truthLogModalOpen}
        onClose={() => setTruthLogModalOpen(false)}
        user={user}
        onUpdateUser={onUpdateUser}
      />
    </div>
  );
};
