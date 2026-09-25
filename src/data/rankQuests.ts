import { HunterRank, StatKey, Quest } from '../types';

export interface RankQuestTemplate {
  title: string;
  cat: string;
  stat: StatKey;
  diff: 'Easy' | 'Medium' | 'Hard';
  rank: HunterRank;
  xp: number;
  gold: number;
  objectiveRequirement: string;
  lore: string;
}

export const RANKED_QUEST_POOLS: Record<HunterRank, RankQuestTemplate[]> = {
  E: [
    {
      title: 'Novice Focus: 15-Minute Deliberate Study Block',
      cat: 'Study',
      stat: 'intelligence',
      diff: 'Easy',
      rank: 'E',
      xp: 12,
      gold: 3,
      objectiveRequirement: 'Complete 15 minutes of uninterrupted reading or skill study.',
      lore: 'E-Rank hunters must establish foundational mental focus.',
    },
    {
      title: 'Hydration & Baseline Awakening (10 Pushups + 2L Water)',
      cat: 'Discipline',
      stat: 'attack',
      diff: 'Easy',
      rank: 'E',
      xp: 12,
      gold: 3,
      objectiveRequirement: 'Hydrate fully with 2L water and complete 10 form pushups.',
      lore: 'Physical discipline begins with basic biological readiness.',
    },
    {
      title: 'Communication Cleanse: Clear 2 Pending Messages',
      cat: 'Business',
      stat: 'charisma',
      diff: 'Easy',
      rank: 'E',
      xp: 10,
      gold: 2,
      objectiveRequirement: 'Respond to 2 overdue correspondence emails or direct messages.',
      lore: 'Administrative backlog drains hunter momentum.',
    },
    {
      title: 'Organize Battle Station & Daily Routine Checklist',
      cat: 'Discipline',
      stat: 'willpower',
      diff: 'Easy',
      rank: 'E',
      xp: 10,
      gold: 2,
      objectiveRequirement: 'Clean workspace to zero clutter and review today’s routine.',
      lore: 'An orderly environment sharpens tactical decision making.',
    },
    {
      title: 'Circadian Sync: Sleep Within 30 Minutes of Target Bedtime',
      cat: 'Discipline',
      stat: 'balance',
      diff: 'Easy',
      rank: 'E',
      xp: 12,
      gold: 3,
      objectiveRequirement: 'Power off entertainment screens and sleep on schedule.',
      lore: 'Cellular recovery restores the hunter mana core.',
    },
  ],

  D: [
    {
      title: 'Awakened Sprint: 30-Minute Intense Skill Drill',
      cat: 'Study',
      stat: 'intelligence',
      diff: 'Medium',
      rank: 'D',
      xp: 28,
      gold: 6,
      objectiveRequirement: 'Execute 30 minutes of deliberate, rigorous problem-solving.',
      lore: 'D-Rank hunters learn to withstand increased cognitive friction.',
    },
    {
      title: 'Physical Awakening: 50 Push-ups & Cold Shower',
      cat: 'Discipline',
      stat: 'attack',
      diff: 'Medium',
      rank: 'D',
      xp: 30,
      gold: 7,
      objectiveRequirement: 'Complete 50 strict pushups and a 3-minute cold shower recovery.',
      lore: 'Awakens muscle fibers and builds stress tolerance.',
    },
    {
      title: 'Project Deliverable: Draft & Commit Core Feature Module',
      cat: 'Business',
      stat: 'willpower',
      diff: 'Medium',
      rank: 'D',
      xp: 32,
      gold: 8,
      objectiveRequirement: 'Complete and commit 1 functional unit of your current project.',
      lore: 'Tangible deliverables anchor a hunter’s credibility.',
    },
    {
      title: 'Digital Fast: 2 Hours Zero Social Media & Entertainment',
      cat: 'Discipline',
      stat: 'willpower',
      diff: 'Medium',
      rank: 'D',
      xp: 28,
      gold: 6,
      objectiveRequirement: 'Keep phone in another room for 2 consecutive daytime hours.',
      lore: 'Dopamine regulation forges unbreakable attention spans.',
    },
    {
      title: 'Technical Codex Review: 20 Pages with Active Notes',
      cat: 'Study',
      stat: 'intelligence',
      diff: 'Medium',
      rank: 'D',
      xp: 30,
      gold: 7,
      objectiveRequirement: 'Read 20 pages of dense material and extract 5 key principles.',
      lore: 'Knowledge ingestion builds strategic depth.',
    },
  ],

  C: [
    {
      title: 'Veteran Flow: 45-Minute Deep Focus Mastery Block',
      cat: 'Study',
      stat: 'intelligence',
      diff: 'Medium',
      rank: 'C',
      xp: 55,
      gold: 12,
      objectiveRequirement: 'Complete 45 minutes of hyper-focused skill execution.',
      lore: 'C-Rank hunters operate effectively in intense intellectual battle.',
    },
    {
      title: 'Veteran Calisthenics: 100 Push-ups, 60 Squats & 3km Run',
      cat: 'Discipline',
      stat: 'attack',
      diff: 'Hard',
      rank: 'C',
      xp: 60,
      gold: 14,
      objectiveRequirement: 'Full body conditioning workout with running endurance.',
      lore: 'Forges endurance required for high-risk dungeon dives.',
    },
    {
      title: 'Architectural Triumph: Resolve 3 Complex Obstacles / Bugs',
      cat: 'Business',
      stat: 'willpower',
      diff: 'Hard',
      rank: 'C',
      xp: 65,
      gold: 15,
      objectiveRequirement: 'Diagnose, fix, and verify 3 hard problems in your work or study.',
      lore: 'Relentless problem-solving separates elites from novices.',
    },
    {
      title: 'Monk Protocol: 4 Consecutive Daytime Hours Clean Focus',
      cat: 'Discipline',
      stat: 'willpower',
      diff: 'Hard',
      rank: 'C',
      xp: 60,
      gold: 14,
      objectiveRequirement: 'Zero superficial distractions or leisure surfing for 4 solid hours.',
      lore: 'Shields the mind from attention decay.',
    },
    {
      title: 'Guild Contribution: Share 1 Tactical Guide or Peer Feedback',
      cat: 'Business',
      stat: 'charisma',
      diff: 'Medium',
      rank: 'C',
      xp: 50,
      gold: 11,
      objectiveRequirement: 'Provide detailed feedback or help another learner in your domain.',
      lore: 'High-ranking hunters elevate their fellow guild comrades.',
    },
  ],

  B: [
    {
      title: 'Raid Master Sprint: 60-Minute High-Intensity Deep Work',
      cat: 'Study',
      stat: 'intelligence',
      diff: 'Hard',
      rank: 'B',
      xp: 90,
      gold: 20,
      objectiveRequirement: '60 minutes of uninterrupted flow state without a single distraction.',
      lore: 'B-Rank raid masters maintain unyielding mental tempo.',
    },
    {
      title: 'Raid Endurance: 5km Road Run + 120 Pushups + Core Gauntlet',
      cat: 'Discipline',
      stat: 'attack',
      diff: 'Hard',
      rank: 'B',
      xp: 95,
      gold: 22,
      objectiveRequirement: 'High-intensity cardiovascular and bodyweight resistance training.',
      lore: 'Conditioning tested in multi-boss dungeon campaigns.',
    },
    {
      title: 'System Delivery: Ship End-to-End Production Submodule',
      cat: 'Business',
      stat: 'willpower',
      diff: 'Hard',
      rank: 'B',
      xp: 105,
      gold: 25,
      objectiveRequirement: 'Deliver a complete, tested, and polished feature or chapter deliverable.',
      lore: 'B-Rank hunters produce verified end products.',
    },
    {
      title: 'Fasting Discipline: 16-Hour Clean Fast & Strict Nutrition',
      cat: 'Discipline',
      stat: 'balance',
      diff: 'Hard',
      rank: 'B',
      xp: 90,
      gold: 20,
      objectiveRequirement: 'Maintain 16:8 intermittent fasting with zero refined sugars.',
      lore: 'Sharpened insulin sensitivity amplifies cognitive power.',
    },
    {
      title: 'Comprehensive Review: Solve 5 Challenging Problem Sets',
      cat: 'Study',
      stat: 'intelligence',
      diff: 'Hard',
      rank: 'B',
      xp: 100,
      gold: 23,
      objectiveRequirement: 'Work through 5 advanced multi-step drills in your field of mastery.',
      lore: 'Deep deliberate practice solidifies top-tier intuition.',
    },
  ],

  A: [
    {
      title: 'National Defender: 90-Minute Sovereign Deep Work Block',
      cat: 'Study',
      stat: 'intelligence',
      diff: 'Hard',
      rank: 'A',
      xp: 140,
      gold: 32,
      objectiveRequirement: '90 minutes of supreme flow state on high-stakes intellectual mastery.',
      lore: 'National-grade hunters operate in deep solitary focus.',
    },
    {
      title: 'National Vanguard Gauntlet: 8km Run + 150 Pushups + 100 Squats',
      cat: 'Discipline',
      stat: 'attack',
      diff: 'Hard',
      rank: 'A',
      xp: 150,
      gold: 35,
      objectiveRequirement: 'Grueling endurance running and full-body strength volume.',
      lore: 'Elite physical capacity capable of repelling high-rank dungeon breaks.',
    },
    {
      title: 'Major Breakthrough: Deploy Complete Production Milestone',
      cat: 'Business',
      stat: 'willpower',
      diff: 'Hard',
      rank: 'A',
      xp: 165,
      gold: 40,
      objectiveRequirement: 'Ship a major architectural milestone or publish in-depth technical analysis.',
      lore: 'A-Rank actions transform organizations and projects.',
    },
    {
      title: 'Flawless Daily Execution: 100% Routine Completion by 8:00 PM',
      cat: 'Discipline',
      stat: 'willpower',
      diff: 'Hard',
      rank: 'A',
      xp: 155,
      gold: 36,
      objectiveRequirement: 'Complete every single scheduled routine item and habit without slip.',
      lore: 'Perfection in daily standards commands universal respect.',
    },
    {
      title: 'Deep Research Synthesis: Study Paper & Prototype Implementation',
      cat: 'Study',
      stat: 'intelligence',
      diff: 'Hard',
      rank: 'A',
      xp: 160,
      gold: 38,
      objectiveRequirement: 'Read a primary technical paper or book chapter and build a proof of concept.',
      lore: 'Transforms abstract knowledge into executable power.',
    },
  ],

  S: [
    {
      title: 'MONARCH TITAN SPRINT: Dual 60-Minute Sovereign Flow Blocks',
      cat: 'Study',
      stat: 'intelligence',
      diff: 'Hard',
      rank: 'S',
      xp: 220,
      gold: 50,
      objectiveRequirement: 'Two consecutive 60-minute monarch focus blocks with zero context switching.',
      lore: 'Supreme hunters command unbroken flow states that warp productivity limits.',
    },
    {
      title: 'MONARCH PHYSICAL TRIAL: 10km Run + 200 Pushups + Ice Recovery',
      cat: 'Discipline',
      stat: 'attack',
      diff: 'Hard',
      rank: 'S',
      xp: 240,
      gold: 55,
      objectiveRequirement: '10km high-pace run, 200 strict pushups, and 5-min cold plunge.',
      lore: 'Apex physical conditioning worthy of the Shadow Monarch.',
    },
    {
      title: 'SHADOW EXTRACTION: Master Entire Multi-Disciplinary Domain',
      cat: 'Business',
      stat: 'willpower',
      diff: 'Hard',
      rank: 'S',
      xp: 270,
      gold: 65,
      objectiveRequirement: 'Synthesize and execute a complete complex domain project end-to-end.',
      lore: 'Commands mastery across complex, ambiguous real-world domains.',
    },
    {
      title: 'ABSOLUTE WILLPOWER GAUNTLET: 24h Dopamine Cleanse & 3h Creative Focus',
      cat: 'Discipline',
      stat: 'willpower',
      diff: 'Hard',
      rank: 'S',
      xp: 260,
      gold: 60,
      objectiveRequirement: 'Zero superficial stimulation for 24 hours while logging 3h deep creative output.',
      lore: 'Pure stoic willpower that leaves ordinary distraction powerless.',
    },
    {
      title: 'SUPREME STRATEGIC TRIUMPH: Lead Guild Operation / Major Venture',
      cat: 'Business',
      stat: 'charisma',
      diff: 'Hard',
      rank: 'S',
      xp: 300,
      gold: 75,
      objectiveRequirement: 'Execute high-impact team leadership deliverable or launch new project initiative.',
      lore: 'S-Rank leadership awakens and elevates entire communities.',
    },
  ],
};

export interface SkillQuestConfig {
  studyMins: number;
  pushups: number;
  deepWorkMins: number;
  baseXp: number;
  baseGold: number;
}

const RANK_QUEST_CONFIGS: Record<HunterRank, SkillQuestConfig> = {
  E: { studyMins: 20, pushups: 15, deepWorkMins: 30, baseXp: 15, baseGold: 4 },
  D: { studyMins: 35, pushups: 35, deepWorkMins: 45, baseXp: 30, baseGold: 8 },
  C: { studyMins: 50, pushups: 50, deepWorkMins: 60, baseXp: 55, baseGold: 14 },
  B: { studyMins: 75, pushups: 75, deepWorkMins: 90, baseXp: 90, baseGold: 22 },
  A: { studyMins: 90, pushups: 100, deepWorkMins: 120, baseXp: 140, baseGold: 35 },
  S: { studyMins: 120, pushups: 150, deepWorkMins: 180, baseXp: 220, baseGold: 55 },
};

/**
 * Generates daily quests systematically tailored to the hunter's rank and skills.
 * Quests alternate across three predictable, regularly rotating tracks (Track Alpha, Track Beta, Track Gamma).
 * They are consistent on matching track days so hunters master them through repetition, while rotating regularly.
 */
export function getAlternatingQuestsForHunter(
  rank: HunterRank = 'E',
  skills: string[] = [],
  date: Date = new Date(),
  count = 4
): Quest[] {
  const cfg = RANK_QUEST_CONFIGS[rank] || RANK_QUEST_CONFIGS.E;
  const primarySkill = (skills[0] && skills[0].trim()) || 'Core Technical Mastery';
  const secondarySkill = (skills[1] && skills[1].trim()) || 'Tactical Problem Solving';

  // Calculate day rotation (0, 1, 2)
  const dayNumber = Math.floor(date.getTime() / (1000 * 60 * 60 * 24));
  const trackIndex = Math.abs(dayNumber) % 3;
  const trackName = trackIndex === 0 ? 'Alpha' : trackIndex === 1 ? 'Beta' : 'Gamma';

  let questTemplates: Array<{
    title: string;
    cat: string;
    stat: StatKey;
    diff: 'Easy' | 'Medium' | 'Hard';
    xp: number;
    gold: number;
  }> = [];

  const diffLabel: 'Easy' | 'Medium' | 'Hard' =
    rank === 'E' ? 'Easy' : rank === 'D' || rank === 'C' ? 'Medium' : 'Hard';

  if (trackIndex === 0) {
    // Track Alpha: Direct Skill Deliberate Practice & Physical Foundation
    questTemplates = [
      {
        title: `[Rank ${rank}] ${primarySkill}: ${cfg.studyMins}m Focused Deliberate Practice`,
        cat: 'Skill',
        stat: 'intelligence',
        diff: diffLabel,
        xp: Math.round(cfg.baseXp * 1.1),
        gold: cfg.baseGold,
      },
      {
        title: `[Rank ${rank}] Physical Mastery: ${cfg.pushups} Push-ups & Form Discipline`,
        cat: 'Physical',
        stat: 'attack',
        diff: diffLabel,
        xp: cfg.baseXp,
        gold: cfg.baseGold,
      },
      {
        title: `[Rank ${rank}] Stoic Willpower: ${cfg.deepWorkMins}m Deep Work (Zero Distractions)`,
        cat: 'Discipline',
        stat: 'willpower',
        diff: diffLabel,
        xp: Math.round(cfg.baseXp * 1.2),
        gold: Math.round(cfg.baseGold * 1.2),
      },
      {
        title: `[Rank ${rank}] ${secondarySkill}: Deliver Practical Production Artifact`,
        cat: 'Output',
        stat: 'charisma',
        diff: diffLabel,
        xp: cfg.baseXp,
        gold: cfg.baseGold,
      },
    ];
  } else if (trackIndex === 1) {
    // Track Beta: High-Friction Problem Solving & Physical Endurance
    questTemplates = [
      {
        title: `[Rank ${rank}] ${primarySkill}: Debug, Refactor or Solve High-Friction Problem`,
        cat: 'Skill',
        stat: 'intelligence',
        diff: diffLabel,
        xp: Math.round(cfg.baseXp * 1.15),
        gold: Math.round(cfg.baseGold * 1.1),
      },
      {
        title: `[Rank ${rank}] Stamina Protocol: 20-Min Cardio / High-Tempo Bodyweight Circuit`,
        cat: 'Physical',
        stat: 'attack',
        diff: diffLabel,
        xp: cfg.baseXp,
        gold: cfg.baseGold,
      },
      {
        title: `[Rank ${rank}] Digital Sanctuary: 4 Hours Superfluous Screen Cleanse`,
        cat: 'Discipline',
        stat: 'willpower',
        diff: diffLabel,
        xp: cfg.baseXp,
        gold: cfg.baseGold,
      },
      {
        title: `[Rank ${rank}] Circadian Anchor: Full Night Recovery & Pre-Sleep Wind Down`,
        cat: 'Balance',
        stat: 'balance',
        diff: diffLabel,
        xp: Math.round(cfg.baseXp * 0.9),
        gold: cfg.baseGold,
      },
    ];
  } else {
    // Track Gamma: Applied Execution, Review & Mental Fortitude
    questTemplates = [
      {
        title: `[Rank ${rank}] ${primarySkill}: Rapid Implementation Sprint (${cfg.studyMins}m)`,
        cat: 'Skill',
        stat: 'intelligence',
        diff: diffLabel,
        xp: cfg.baseXp,
        gold: cfg.baseGold,
      },
      {
        title: `[Rank ${rank}] Core Fortitude: ${Math.round(cfg.pushups * 0.8)} Core Reps / 2m Plank`,
        cat: 'Physical',
        stat: 'attack',
        diff: diffLabel,
        xp: cfg.baseXp,
        gold: cfg.baseGold,
      },
      {
        title: `[Rank ${rank}] Communication Clarity: Professional Outreach or Code/Skill Review`,
        cat: 'Business',
        stat: 'charisma',
        diff: diffLabel,
        xp: cfg.baseXp,
        gold: cfg.baseGold,
      },
      {
        title: `[Rank ${rank}] Skill Codex: Document 3 Key Breakthroughs in ${secondarySkill}`,
        cat: 'Codex',
        stat: 'willpower',
        diff: diffLabel,
        xp: Math.round(cfg.baseXp * 1.05),
        gold: cfg.baseGold,
      },
    ];
  }

  const selected = questTemplates.slice(0, count);

  return selected.map((tpl, i) => ({
    id: `q_${dayNumber}_${trackName}_${rank}_${i}`,
    title: tpl.title,
    cat: tpl.cat,
    stat: tpl.stat,
    diff: tpl.diff,
    xp: tpl.xp,
    gold: tpl.gold,
    type: 'daily',
    done: false,
  }));
}

export function getQuestsForRank(
  rank: HunterRank,
  skillsOrCount: string[] | number = 4,
  optionalCount = 4
): Quest[] {
  if (Array.isArray(skillsOrCount)) {
    return getAlternatingQuestsForHunter(rank, skillsOrCount, new Date(), optionalCount);
  }
  return getAlternatingQuestsForHunter(rank, [], new Date(), skillsOrCount);
}
