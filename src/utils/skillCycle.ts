import { UserProfile } from '../types';

export interface SkillCycleStatus {
  daysElapsed: number;
  totalCycleDays: number; // 90
  phaseLength: number; // 30
  currentPhase: number; // 1, 2, 3
  phaseProgressDays: number; // 1 to 30
  daysRemainingInPhase: number;
  currentSkillIndex: number; // 0, 1, 2
  currentActiveSkill: string;
  targetSkills: string[];
  isPhaseUpgradeReady: boolean;
  isFullCycleComplete: boolean;
  nextSkillName: string | null;
  phaseLabel: string;
}

/**
 * Calculates current progress within the 90-Day (3x30 Day) Skill Mastery Cycle.
 */
export function getSkillCycleStatus(user?: UserProfile | null): SkillCycleStatus {
  const targetSkills =
    user?.targetSkills && user.targetSkills.length > 0
      ? user.targetSkills
      : user?.currentLearning
      ? [user.currentLearning, 'Advanced System Mastery', 'Strategic High-Stakes Execution']
      : ['Full-Stack Software Architecture', 'High-Stakes Public Speaking', 'Elite Calisthenics & Strength'];

  const startedAt = user?.skillsCycleStartedAt
    ? new Date(user.skillsCycleStartedAt).getTime()
    : Date.now();

  const now = Date.now();
  const msElapsed = Math.max(0, now - startedAt);
  const daysElapsed = Math.floor(msElapsed / (1000 * 60 * 60 * 24));

  // Determine current active index (user manual / tracked index or time-based)
  const storedIndex = user?.currentSkillIndex ?? 0;
  
  // Calculate expected phase from days elapsed
  let expectedPhase = Math.floor(daysElapsed / 30) + 1; // 1, 2, 3, or 4+
  const isFullCycleComplete = daysElapsed >= 90 || expectedPhase > 3;

  let currentPhase = Math.min(3, Math.max(1, storedIndex + 1));
  let currentSkillIndex = Math.min(targetSkills.length - 1, Math.max(0, storedIndex));

  const phaseProgressDays = Math.min(30, (daysElapsed % 30) + 1);
  const daysRemainingInPhase = Math.max(0, 30 - phaseProgressDays);

  // Upgrade is ready if days elapsed warrants advancing to next index
  const isPhaseUpgradeReady =
    !isFullCycleComplete &&
    ((daysElapsed >= 30 && storedIndex === 0) ||
      (daysElapsed >= 60 && storedIndex === 1));

  const nextSkillName =
    currentSkillIndex < targetSkills.length - 1
      ? targetSkills[currentSkillIndex + 1]
      : null;

  let phaseLabel = `Phase ${currentPhase} of 3 (Days ${phaseProgressDays}/30)`;
  if (isFullCycleComplete) {
    phaseLabel = '90-Day Mastery Cycle Concluded (Renewal Required)';
  }

  return {
    daysElapsed,
    totalCycleDays: 90,
    phaseLength: 30,
    currentPhase,
    phaseProgressDays,
    daysRemainingInPhase,
    currentSkillIndex,
    currentActiveSkill: targetSkills[currentSkillIndex] || targetSkills[0],
    targetSkills,
    isPhaseUpgradeReady,
    isFullCycleComplete,
    nextSkillName,
    phaseLabel,
  };
}
