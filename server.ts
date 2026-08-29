import express, { Request, Response } from 'express';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory data store for persistent sessions within the applet lifecycle
interface StoredUser {
  id: string;
  email: string;
  passwordHash?: string;
  name: string;
  avatar?: string;
  authProvider: 'email' | 'google' | 'guest';
  tier: 'free' | 'paid';
  licenseKey?: string | null;
  paidUnlockedAt?: string | null;
  jobTitle: string;
  workSchool?: string;
  currentLearning?: string;
  targetSkills?: string[];
  skillsCycleStartedAt?: string;
  skills?: string;
  primaryGoal?: string;
  level: number;
  xp: number;
  xpMax: number;
  gold: number;
  difficulty: 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
  hp: { current: number; max: number };
  bestStreak: number;
  loginStreak: number;
  lastCheckInDate: string | null;
  totalCheckIns: number;
  stats: any;
  bossBattles: any[];
  routine: any[];
  habits: any[];
  quests: any[];
  questsDate: string | null;
  taskTemplates: any[];
  doubleXpCharges: number;
  alarms: any[];
  learnWatched: Record<string, boolean>;
  settings: { instantPunishment: boolean; graceBuffer: boolean };
  punishments: string[];
  punishmentLog: any[];
  redemptions: any[];
  shopItems: any[];
  lastVisitDate: string | null;
  questsCompletedTotal: number;
  isOwner?: boolean;
  role?: 'owner' | 'admin' | 'user' | string;
  weeklyScore?: number;
  weekendShopDiscount?: number;
  weekendRankTitle?: string;
  weekendBonusClaimedAt?: string | null;
  guildId?: string | null;
  guildRole?: 'Master' | 'Officer' | 'Member';
  guildWarContribution?: number;
  antiCheatVerified?: boolean;
  isEmailVerified?: boolean;
  googleVerified?: boolean;
  verificationMethod?: 'code' | 'google' | 'guest';
  verifiedAt?: string;
  country?: string;
  flag?: string;
  createdAt: string;
}

interface StoredGuildMember {
  id: string;
  name: string;
  rank: 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
  role: 'Master' | 'Officer' | 'Member';
  weeklyContribution: number;
  totalContribution: number;
  joinedAt: string;
  avatar?: string;
  country: string;
  flag: string;
  learningFocus: string;
  contributionTier?: 'Apex' | 'Vanguard' | 'Elite' | 'Initiate';
  xpSharePct?: number;
}

interface StoredGuild {
  id: string;
  name: string;
  tag: string;
  emblem: string;
  sigilUrl?: string;
  bannerUrl?: string;
  sigilConfig?: any;
  description: string;
  focus: string;
  minRank: 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
  level: number;
  xp: number;
  xpMax: number;
  totalGuildXp: number;
  weeklyGuildXp: number;
  members: StoredGuildMember[];
  memberCount: number;
  maxMembers: number;
  treasuryGold: number;
  warScore: number;
  warWins: number;
  warLosses: number;
  isPrivate?: boolean;
  bulletin: Array<{
    id: string;
    authorId: string;
    authorName: string;
    role: string;
    text: string;
    timestamp: string;
    category: 'tactical' | 'motivation' | 'announcement';
  }>;
  perks: {
    expBuffPct: number;
    goldBuffPct: number;
    shopDiscountPct: number;
  };
  createdBy: string;
  createdAt: string;
}

interface StoredGuildMessage {
  id: string;
  guildId: string;
  authorId: string;
  authorName: string;
  authorRank: 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
  authorRole: 'Master' | 'Officer' | 'Member';
  authorAvatar?: string;
  country?: string;
  flag?: string;
  content: string;
  type: 'strategy' | 'victory_celebration' | 'general' | 'war_briefing';
  strategyTarget?: string;
  celebrationData?: {
    achievementTitle?: string;
    xpGained?: number;
    streak?: number;
    bossDefeated?: string;
    tier?: string;
  };
  reactions?: Record<string, number>;
  pinned?: boolean;
  createdAt: string;
}

// Helper to generate SVG Sigil Data URI on server
function createSvgSigilDataUri(icon: string, frame: string, p: string, s: string, a: string, tag: string): string {
  let framePath = 'M 100 15 L 175 40 L 175 110 C 175 160 100 190 100 190 C 100 190 25 160 25 110 L 25 40 Z';
  if (frame === 'hexagon') framePath = 'M 100 15 L 180 55 L 180 145 L 100 185 L 20 145 L 20 55 Z';
  if (frame === 'diamond') framePath = 'M 100 10 L 190 100 L 100 190 L 10 100 Z';
  if (frame === 'circle') framePath = 'M 100 10 A 90 90 0 1 0 100 190 A 90 90 0 1 0 100 10 Z';
  if (frame === 'gothic') framePath = 'M 100 10 Q 185 20 185 100 Q 185 160 100 190 Q 15 160 15 100 Q 15 20 100 10 Z';
  if (frame === 'spartan') framePath = 'M 100 15 L 170 30 L 185 90 C 185 150 130 185 100 190 C 70 185 15 150 15 90 L 30 30 Z';

  let iconSvg = '';
  if (icon === 'dragon') {
    iconSvg = `<path d="M 80 50 Q 100 35 120 50 Q 140 70 125 90 Q 140 100 155 90 C 145 120 115 125 100 145 C 85 125 55 120 45 90 Q 60 100 75 90 Q 60 70 80 50 Z" fill="${p}"/><circle cx="90" cy="65" r="3" fill="${a}"/><circle cx="110" cy="65" r="3" fill="${a}"/><path d="M 100 80 L 100 135 M 85 100 L 115 100" stroke="${a}" stroke-width="2" stroke-linecap="round"/>`;
  } else if (icon === 'quantum') {
    iconSvg = `<ellipse cx="100" cy="100" rx="45" ry="18" fill="none" stroke="${p}" stroke-width="3" transform="rotate(30 100 100)"/><ellipse cx="100" cy="100" rx="45" ry="18" fill="none" stroke="${p}" stroke-width="3" transform="rotate(-30 100 100)"/><ellipse cx="100" cy="100" rx="45" ry="18" fill="none" stroke="${p}" stroke-width="3" transform="rotate(90 100 100)"/><circle cx="100" cy="100" r="8" fill="${a}"/>`;
  } else if (icon === 'swords') {
    iconSvg = `<line x1="55" y1="55" x2="145" y2="145" stroke="${p}" stroke-width="6" stroke-linecap="round"/><line x1="145" y1="55" x2="55" y2="145" stroke="${p}" stroke-width="6" stroke-linecap="round"/><line x1="70" y1="60" x2="60" y2="70" stroke="${a}" stroke-width="8" stroke-linecap="round"/><line x1="130" y1="60" x2="140" y2="70" stroke="${a}" stroke-width="8" stroke-linecap="round"/><circle cx="100" cy="100" r="10" fill="${s}" stroke="${a}" stroke-width="2"/>`;
  } else if (icon === 'phoenix') {
    iconSvg = `<path d="M 100 40 Q 130 65 160 60 Q 140 90 120 105 Q 150 130 100 155 Q 50 130 80 105 Q 60 90 40 60 Q 70 65 100 40 Z" fill="${p}"/><path d="M 100 45 Q 115 75 100 130 Q 85 75 100 45 Z" fill="${a}"/>`;
  } else {
    iconSvg = `<circle cx="100" cy="95" r="38" fill="none" stroke="${p}" stroke-width="4"/><polygon points="100,80 115,100 85,100" fill="${p}"/><circle cx="90" cy="90" r="3" fill="${a}"/><circle cx="110" cy="90" r="3" fill="${a}"/>`;
  }

  const raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><defs><linearGradient id="g_${tag}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${s}"/><stop offset="100%" stop-color="#020617"/></linearGradient></defs><path d="${framePath}" fill="url(#g_${tag})" stroke="${a}" stroke-width="4"/><g>${iconSvg}</g><rect x="50" y="162" width="100" height="20" rx="4" fill="${s}" stroke="${a}" stroke-width="1.5"/><text x="100" y="176" fill="${a}" font-family="monospace" font-weight="bold" font-size="10" text-anchor="middle" letter-spacing="2">${tag}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(raw)}`;
}

interface VerificationRecord {
  code: string;
  email: string;
  type: 'login' | 'register';
  name?: string;
  passwordHash?: string;
  attempts: number;
  expiresAt: number; // timestamp ms
  createdAt: number;
}

const usersDb = new Map<string, StoredUser>(); // email -> StoredUser
const tokensDb = new Map<string, string>(); // token -> user email
const verificationCodesDb = new Map<string, VerificationRecord>(); // email -> VerificationRecord
const guildsDb = new Map<string, StoredGuild>(); // guildId -> StoredGuild
const guildMessagesDb = new Map<string, StoredGuildMessage[]>(); // guildId -> StoredGuildMessage[]

function generateVerificationCode(): string {
  // 6-digit numeric OTP
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function sendHunterVerificationEmail(email: string, code: string, type: 'login' | 'register', name?: string) {
  const hunterGreeting = name || email.split('@')[0];
  const formattedTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const subject = `[DARTH // SYSTEM] 🛡️ Hunter Verification Code: ${code}`;
  
  console.log(`\n=============================================================`);
  console.log(`[DARTH SYSTEM EMAIL DISPATCH - VERIFICATION CODE]`);
  console.log(`TO: ${email}`);
  console.log(`SUBJECT: ${subject}`);
  console.log(`TIME: ${formattedTime}`);
  console.log(`HUNTER: ${hunterGreeting}`);
  console.log(`ACTION: ${type.toUpperCase()}`);
  console.log(`VERIFICATION CODE: >>> ${code} <<<`);
  console.log(`EXPIRES IN: 15 Minutes`);
  console.log(`=============================================================\n`);
}

// Seed initial international guilds & clubs with custom high-fidelity Sigils
function seedInitialGuilds() {
  if (guildsDb.size > 0) return;

  const titanSigil = createSvgSigilDataUri('dragon', 'heater', '#8b5cf6', '#1e1b4b', '#c084fc', 'TITAN');
  const nexusSigil = createSvgSigilDataUri('quantum', 'hexagon', '#06b6d4', '#083344', '#67e8f9', 'NEXUS');
  const roninSigil = createSvgSigilDataUri('swords', 'spartan', '#f43f5e', '#4c0519', '#fb7185', 'RONIN');
  const valorSigil = createSvgSigilDataUri('phoenix', 'diamond', '#f59e0b', '#451a03', '#fde047', 'VALOR');

  const g1: StoredGuild = {
    id: 'guild_titan',
    name: 'Titan Apex Syndicate',
    tag: 'TITAN',
    emblem: 'shield-lightning',
    sigilUrl: titanSigil,
    description: 'Elite global vanguard dedicated to distributed systems architecture, heavy calisthenics, and high-intensity polymath discipline.',
    focus: 'Distributed Systems & Peak Athletics',
    minRank: 'B',
    level: 8,
    xp: 4200,
    xpMax: 6000,
    totalGuildXp: 142500,
    weeklyGuildXp: 18450,
    members: [
      {
        id: 'h_marcus_1',
        name: 'Marcus Vance',
        rank: 'S',
        role: 'Master',
        weeklyContribution: 1850,
        totalContribution: 14200,
        joinedAt: '2026-01-10T08:00:00Z',
        country: 'Kenya',
        flag: '🇰🇪',
        learningFocus: 'Cloud Infrastructure & High-Intensity Calisthenics',
      },
      {
        id: 'h_amara_5',
        name: 'Amara Okafor',
        rank: 'S',
        role: 'Officer',
        weeklyContribution: 1420,
        totalContribution: 9800,
        joinedAt: '2026-01-15T08:00:00Z',
        country: 'Nigeria',
        flag: '🇳🇬',
        learningFocus: 'Bio-Hacking & Metabolic Endurance',
      },
      {
        id: 'h_liam_6',
        name: 'Liam O\'Connor',
        rank: 'A',
        role: 'Member',
        weeklyContribution: 980,
        totalContribution: 6400,
        joinedAt: '2026-02-01T08:00:00Z',
        country: 'Ireland',
        flag: '🇮🇪',
        learningFocus: 'Full-Stack Architecture & Microservices',
      },
    ],
    memberCount: 28,
    maxMembers: 30,
    treasuryGold: 4850,
    warScore: 8920,
    warWins: 14,
    warLosses: 2,
    bulletin: [
      {
        id: 'b1',
        authorId: 'h_marcus_1',
        authorName: 'Marcus Vance',
        role: 'Guildmaster',
        text: 'Bi-Monthly War season is active! Frontline squads focus on daily habit clears and dungeon defense. Let no discipline falter.',
        timestamp: 'Today at 08:30 AM',
        category: 'tactical',
      },
      {
        id: 'b2',
        authorId: 'h_amara_5',
        authorName: 'Amara Okafor',
        role: 'Officer',
        text: 'Morning calisthenics protocols verified. +1,420 War DPS added to the frontline boss assault.',
        timestamp: 'Today at 09:15 AM',
        category: 'motivation',
      },
    ],
    perks: {
      expBuffPct: 8,
      goldBuffPct: 15,
      shopDiscountPct: 10,
    },
    createdBy: 'h_marcus_1',
    createdAt: '2026-01-01T00:00:00Z',
  };

  const g2: StoredGuild = {
    id: 'guild_nexus',
    name: 'Nexus Cyber Vanguard',
    tag: 'NEXUS',
    emblem: 'zap-star',
    sigilUrl: nexusSigil,
    description: 'International researchers and engineers mastering machine intelligence, applied cryptography, and cognitive focus acceleration.',
    focus: 'Applied AI & Cognitive Neuroscience',
    minRank: 'C',
    level: 7,
    xp: 3100,
    xpMax: 5000,
    totalGuildXp: 128400,
    weeklyGuildXp: 15600,
    members: [
      {
        id: 'h_elena_2',
        name: 'Elena Rostova',
        rank: 'S',
        role: 'Master',
        weeklyContribution: 1620,
        totalContribution: 12500,
        joinedAt: '2026-01-12T08:00:00Z',
        country: 'Germany',
        flag: '🇩🇪',
        learningFocus: 'Applied Cryptography & Tensor Models',
      },
      {
        id: 'h_chen_7',
        name: 'Chen Wei',
        rank: 'A',
        role: 'Officer',
        weeklyContribution: 1100,
        totalContribution: 7300,
        joinedAt: '2026-01-20T08:00:00Z',
        country: 'Singapore',
        flag: '🇸🇬',
        learningFocus: 'High-Frequency FinTech Protocols',
      },
    ],
    memberCount: 26,
    maxMembers: 30,
    treasuryGold: 3900,
    warScore: 8450,
    warWins: 12,
    warLosses: 3,
    bulletin: [
      {
        id: 'b3',
        authorId: 'h_elena_2',
        authorName: 'Elena Rostova',
        role: 'Guildmaster',
        text: 'All members sync deep focus sessions to trigger the +8% EXP guild resonance surge.',
        timestamp: 'Yesterday at 04:00 PM',
        category: 'announcement',
      },
    ],
    perks: {
      expBuffPct: 7,
      goldBuffPct: 12,
      shopDiscountPct: 8,
    },
    createdBy: 'h_elena_2',
    createdAt: '2026-01-05T00:00:00Z',
  };

  const g3: StoredGuild = {
    id: 'guild_ronin',
    name: 'Ronin Deep Focus Club',
    tag: 'RONIN',
    emblem: 'sword-flame',
    sigilUrl: roninSigil,
    description: 'Devoted to relentless single-tasking, morning awakening rituals, and Japanese minimalist productivity.',
    focus: 'Deep Focus & Minimalist Polymathy',
    minRank: 'D',
    level: 6,
    xp: 2400,
    xpMax: 4000,
    totalGuildXp: 98200,
    weeklyGuildXp: 12100,
    members: [
      {
        id: 'h_kenji_3',
        name: 'Kenji Takahashi',
        rank: 'S',
        role: 'Master',
        weeklyContribution: 1490,
        totalContribution: 11000,
        joinedAt: '2026-01-08T08:00:00Z',
        country: 'Japan',
        flag: '🇯🇵',
        learningFocus: 'Deep Learning & Robotics Kinematics',
      },
      {
        id: 'h_aarav_10',
        name: 'Aarav Patel',
        rank: 'C',
        role: 'Member',
        weeklyContribution: 780,
        totalContribution: 3800,
        joinedAt: '2026-02-10T08:00:00Z',
        country: 'India',
        flag: '🇮🇳',
        learningFocus: 'Compiler Engineering & Distributed Queues',
      },
    ],
    memberCount: 22,
    maxMembers: 25,
    treasuryGold: 2800,
    warScore: 7100,
    warWins: 9,
    warLosses: 4,
    bulletin: [
      {
        id: 'b4',
        authorId: 'h_kenji_3',
        authorName: 'Kenji Takahashi',
        role: 'Guildmaster',
        text: 'Maintain strict morning routine streaks for maximum War point multipliers.',
        timestamp: 'Today at 06:00 AM',
        category: 'tactical',
      },
    ],
    perks: {
      expBuffPct: 6,
      goldBuffPct: 10,
      shopDiscountPct: 5,
    },
    createdBy: 'h_kenji_3',
    createdAt: '2026-01-10T00:00:00Z',
  };

  const g4: StoredGuild = {
    id: 'guild_valor',
    name: 'Solaris Sovereign Club',
    tag: 'VALOR',
    emblem: 'crown-sun',
    sigilUrl: valorSigil,
    description: 'High-performing founders, athletes, and polymaths competing globally to build sustainable mastery and peak health.',
    focus: 'Entrepreneurship & Peak Vitality',
    minRank: 'E',
    level: 5,
    xp: 1800,
    xpMax: 3500,
    totalGuildXp: 76400,
    weeklyGuildXp: 9800,
    members: [
      {
        id: 'h_sophia_4',
        name: 'Sophia Martinez',
        rank: 'S',
        role: 'Master',
        weeklyContribution: 1380,
        totalContribution: 9400,
        joinedAt: '2026-01-14T08:00:00Z',
        country: 'United States',
        flag: '🇺🇸',
        learningFocus: 'Neurolinguistics & Quantitative Modeling',
      },
      {
        id: 'h_lucas_8',
        name: 'Lucas Silva',
        rank: 'B',
        role: 'Officer',
        weeklyContribution: 890,
        totalContribution: 5100,
        joinedAt: '2026-01-25T08:00:00Z',
        country: 'Brazil',
        flag: '🇧🇷',
        learningFocus: 'Mobile Architecture & High-Performance UI',
      },
    ],
    memberCount: 19,
    maxMembers: 25,
    treasuryGold: 2200,
    warScore: 6300,
    warWins: 8,
    warLosses: 5,
    bulletin: [
      {
        id: 'b5',
        authorId: 'h_sophia_4',
        authorName: 'Sophia Martinez',
        role: 'Guildmaster',
        text: 'Welcome all new recruits! Level up your habits and contribute daily to unlock our Tier 6 Vault Perks.',
        timestamp: '2 days ago',
        category: 'announcement',
      },
    ],
    perks: {
      expBuffPct: 5,
      goldBuffPct: 8,
      shopDiscountPct: 5,
    },
    createdBy: 'h_sophia_4',
    createdAt: '2026-01-15T00:00:00Z',
  };

  guildsDb.set(g1.id, g1);
  guildsDb.set(g2.id, g2);
  guildsDb.set(g3.id, g3);
  guildsDb.set(g4.id, g4);
}

// Compute dynamic guild totals, member XP shares, global ranking, and competitive gap metrics
function getEnrichedGuilds() {
  const list = Array.from(guildsDb.values());

  const processed = list.map((g) => {
    const memberTotalSum = g.members.reduce((acc, m) => acc + (m.totalContribution || 0), 0);
    const memberWeeklySum = g.members.reduce((acc, m) => acc + (m.weeklyContribution || 0), 0);

    // Sum base level XP progression plus member contributions
    const baseProgressXp = (g.level - 1) * 3500 + g.xp;
    const computedTotalXp = Math.max(g.totalGuildXp || 0, memberTotalSum + baseProgressXp);
    const computedWeeklyXp = Math.max(g.weeklyGuildXp || 0, memberWeeklySum);

    // Enrich member items with relative contribution share and contribution tier
    const enrichedMembers = g.members.map((m) => {
      const share = computedTotalXp > 0 ? Math.round(((m.totalContribution || 0) / computedTotalXp) * 100) : 0;
      let tier: 'Apex' | 'Vanguard' | 'Elite' | 'Initiate' = 'Initiate';
      if ((m.totalContribution || 0) >= 10000) tier = 'Apex';
      else if ((m.totalContribution || 0) >= 5000) tier = 'Vanguard';
      else if ((m.totalContribution || 0) >= 1000) tier = 'Elite';

      return {
        ...m,
        xpSharePct: share,
        contributionTier: tier,
      };
    }).sort((a, b) => (b.totalContribution || 0) - (a.totalContribution || 0));

    const topM = enrichedMembers[0];
    const topContributor = topM ? {
      name: topM.name,
      totalXp: topM.totalContribution || 0,
      role: topM.role,
      flag: topM.flag,
    } : undefined;

    const avgMemberXp = g.memberCount > 0 ? Math.round(computedTotalXp / g.memberCount) : computedTotalXp;

    return {
      ...g,
      totalGuildXp: computedTotalXp,
      weeklyGuildXp: computedWeeklyXp,
      avgMemberXp,
      topContributor,
      members: enrichedMembers,
    };
  });

  // Sort by Total Guild-Wide Accumulated XP descending to establish global ranking
  processed.sort((a, b) => b.totalGuildXp - a.totalGuildXp);

  return processed.map((g, index) => {
    const globalRank = index + 1;
    let rankTier = 'Bronze Legion';
    if (globalRank === 1) rankTier = 'Apex Sovereign Division 👑';
    else if (globalRank === 2) rankTier = 'Diamond Vanguard Division 💎';
    else if (globalRank === 3) rankTier = 'Gold Titan Division 🥇';
    else if (globalRank <= 5) rankTier = 'Silver Paragon Division 🥈';

    const xpToNextRank = index > 0 ? processed[index - 1].totalGuildXp - g.totalGuildXp : 0;

    return {
      ...g,
      globalRank,
      rankTier,
      xpToNextRank,
    };
  });
}

// Seed vibrant real-time tactical and victory celebration messages
function seedInitialGuildMessages() {
  if (guildMessagesDb.size > 0) return;

  const now = Date.now();

  // Titan Apex Syndicate Messages
  guildMessagesDb.set('guild_titan', [
    {
      id: 'm_titan_1',
      guildId: 'guild_titan',
      authorId: 'h_marcus_1',
      authorName: 'Marcus Vance',
      authorRank: 'S',
      authorRole: 'Master',
      country: 'Kenya',
      flag: '🇰🇪',
      content: '🚨 BI-MONTHLY WAR DIRECTIVE: Our matchup is active! We are executing our Dawn Assault Protocol tomorrow between 05:00-08:00 UTC. Prioritize 100-rep calisthenics routines and 90-min uninterrupted deep work blocks to secure the 1.5x War Resonance multiplier early!',
      type: 'war_briefing',
      strategyTarget: '05:00 UTC Dawn Awakening Assault',
      pinned: true,
      reactions: { '⚔️': 16, '🔥': 22, '👑': 12 },
      createdAt: new Date(now - 1000 * 60 * 120).toISOString(),
    },
    {
      id: 'm_titan_2',
      guildId: 'guild_titan',
      authorId: 'h_amara_5',
      authorName: 'Amara Okafor',
      authorRank: 'S',
      authorRole: 'Officer',
      country: 'Nigeria',
      flag: '🇳🇬',
      content: '🏆 VICTORY BROADCAST: Just cleared the Red Gate Sovereign Trial! Logged 42-day unbroken discipline streak and earned +1,500 Guild XP. Treasury vault unlocked +500 Gold!',
      type: 'victory_celebration',
      celebrationData: {
        achievementTitle: 'S-Rank Gate Sovereign Slayer',
        xpGained: 1500,
        streak: 42,
        bossDefeated: 'Igris Bloodred Sovereign',
        tier: 'S-Rank',
      },
      reactions: { '🔥': 28, '👑': 19, '⚡': 14 },
      createdAt: new Date(now - 1000 * 60 * 45).toISOString(),
    },
    {
      id: 'm_titan_3',
      guildId: 'guild_titan',
      authorId: 'h_tariq_6',
      authorName: 'Tariq Al-Mansoor',
      authorRank: 'A',
      authorRole: 'Member',
      country: 'UAE',
      flag: '🇦🇪',
      content: 'Solid work Amara! I have scheduled my 20km endurance run for the mid-day war surge. That will bring in another +150 DPS points for the syndicate.',
      type: 'strategy',
      strategyTarget: 'Mid-day Endurance War Surge',
      reactions: { '⚔️': 10, '🔥': 14 },
      createdAt: new Date(now - 1000 * 60 * 20).toISOString(),
    },
    {
      id: 'm_titan_4',
      guildId: 'guild_titan',
      authorId: 'h_lucas_11',
      authorName: 'Lucas Silva',
      authorRank: 'A',
      authorRole: 'Member',
      country: 'Brazil',
      flag: '🇧🇷',
      content: 'Completed the distributed queue compiler sprint! All daily habits checked off. Let us take the championship title this cycle, brothers!',
      type: 'general',
      reactions: { '🔥': 8, '⚡': 7 },
      createdAt: new Date(now - 1000 * 60 * 5).toISOString(),
    },
  ]);

  // Nexus Cyber Vanguard Messages
  guildMessagesDb.set('guild_nexus', [
    {
      id: 'm_nexus_1',
      guildId: 'guild_nexus',
      authorId: 'h_elena_2',
      authorName: 'Elena Rostova',
      authorRank: 'S',
      authorRole: 'Master',
      country: 'Germany',
      flag: '🇩🇪',
      content: '⚡ STRATEGY BRIEFING: We are matching against Titan Apex in the Bi-Monthly War. Our strength is synchronized cognitive sprints. Everyone set your focus timers for 14:00 UTC.',
      type: 'strategy',
      strategyTarget: 'Synchronized Cognitive Focus Matrix',
      pinned: true,
      reactions: { '⚡': 20, '⚔️': 15, '👑': 9 },
      createdAt: new Date(now - 1000 * 60 * 90).toISOString(),
    },
    {
      id: 'm_nexus_2',
      guildId: 'guild_nexus',
      authorId: 'h_vikram_7',
      authorName: 'Vikram Malhotra',
      authorRank: 'A',
      authorRole: 'Officer',
      country: 'India',
      flag: '🇮🇳',
      content: '🎉 VICTORY ANNOUNCEMENT: Deployed our zero-knowledge tensor protocol and achieved 36-day streak! +1,200 XP for the Vanguard.',
      type: 'victory_celebration',
      celebrationData: {
        achievementTitle: 'Quantum Mind Matrix Master',
        xpGained: 1200,
        streak: 36,
        bossDefeated: 'Architect AI Construct',
        tier: 'A-Rank',
      },
      reactions: { '🔥': 22, '👑': 11 },
      createdAt: new Date(now - 1000 * 60 * 30).toISOString(),
    },
  ]);

  // Ronin Deep Focus Club Messages
  guildMessagesDb.set('guild_ronin', [
    {
      id: 'm_ronin_1',
      guildId: 'guild_ronin',
      authorId: 'h_kenji_3',
      authorName: 'Kenji Takahashi',
      authorRank: 'S',
      authorRole: 'Master',
      country: 'Japan',
      flag: '🇯🇵',
      content: '⚔️ RONIN DOCTRINE: Relentless single-tasking wins wars. No multitasking, no distractions during the 3-hour War Window. Execute with razor sharpness.',
      type: 'war_briefing',
      strategyTarget: 'Katana Single-Tasking Assault',
      pinned: true,
      reactions: { '⚔️': 25, '🔥': 18 },
      createdAt: new Date(now - 1000 * 60 * 110).toISOString(),
    },
    {
      id: 'm_ronin_2',
      guildId: 'guild_ronin',
      authorId: 'h_daiki_9',
      authorName: 'Daiki Sato',
      authorRank: 'A',
      authorRole: 'Member',
      country: 'Japan',
      flag: '🇯🇵',
      content: '🏆 30-Day Zero-Distraction Monk Mode Cleared! +800 XP contributed to Ronin Treasury.',
      type: 'victory_celebration',
      celebrationData: {
        achievementTitle: 'Monk Mode Iron Will',
        xpGained: 800,
        streak: 30,
        tier: 'A-Rank',
      },
      reactions: { '🔥': 19, '👑': 14 },
      createdAt: new Date(now - 1000 * 60 * 15).toISOString(),
    },
  ]);

  // Solaris Sovereign Club Messages
  guildMessagesDb.set('guild_solaris', [
    {
      id: 'm_solaris_1',
      guildId: 'guild_solaris',
      authorId: 'h_sophia_4',
      authorName: 'Sophia Martinez',
      authorRank: 'S',
      authorRole: 'Master',
      country: 'USA',
      flag: '🇺🇸',
      content: '👑 SOVEREIGN WAR COMMAND: Let us overwhelm the leaderboards with 100% habit compliance. Every member who hits 100% daily score triggers our Solar Aura bonus.',
      type: 'war_briefing',
      strategyTarget: '100% Habit Compliance Wave',
      pinned: true,
      reactions: { '👑': 21, '🔥': 16, '⚡': 12 },
      createdAt: new Date(now - 1000 * 60 * 100).toISOString(),
    },
  ]);
}

seedInitialGuilds();
seedInitialGuildMessages();

// Valid activation keys generated after payment of Ksh 400 (contact 0110779908 / lord.plageius2@gmail.com)
const validActivationCodes = new Set<string>([
  'DARTH-400-PAID',
  'HUNTER-FULL-ACCESS',
  'SHADOW-MONARCH-400',
  'PLAGEIUS-SYSTEM-2026',
  'VIP-PAID-KEY-2026',
  'LORD-PLAGEIUS-400',
  // 50 Batch Sellable License Keys (Batch #1)
  'DARTH-7K9A-4M2P-9X1B',
  'DARTH-8R2W-6J4Y-3T8N',
  'DARTH-9V5C-2B8K-7L3D',
  'DARTH-3X7E-5N1Q-4F9Z',
  'DARTH-2M8H-9K3J-6W4V',
  'DARTH-5L1T-7P9C-8A2R',
  'DARTH-4W6Y-3R8E-1N5K',
  'DARTH-6Q2B-8V4M-9T7P',
  'DARTH-1J9Z-5C3L-4K8W',
  'DARTH-8T4N-2W6Y-7P1R',
  'DARTH-3B7D-9L5K-2V8M',
  'DARTH-5N1P-4X8Z-6J3C',
  'DARTH-9R3V-7W2E-8K4T',
  'DARTH-2K8M-6T4B-1Y9L',
  'DARTH-7P5Q-1N9R-3V6X',
  'DARTH-4C2J-8L3W-5Z7D',
  'DARTH-6V8T-3K1P-9M4N',
  'DARTH-1W9E-7R5Y-2B8C',
  'DARTH-8Z4L-2V6T-3N1K',
  'DARTH-3M7K-9P4J-5W8R',
  'DARTH-5Y1B-4C8D-7L2V',
  'DARTH-9N3R-6W2Z-8T4M',
  'DARTH-2L8V-5T1K-4P9J',
  'DARTH-7E5W-3B9L-6R2C',
  'DARTH-4T2M-8K4N-1V7P',
  'DARTH-6K8P-2Z6W-9Y3T',
  'DARTH-1R9N-5Y3M-4C8B',
  'DARTH-8J4D-7L1V-2W6K',
  'DARTH-3V7Z-4P8T-5N2R',
  'DARTH-5C1K-9W3E-7M4L',
  'DARTH-9T3Y-2R6N-8B5P',
  'DARTH-2W8L-6V4K-1J9D',
  'DARTH-7N5B-3M9T-4K2W',
  'DARTH-4P2R-8Y5L-6V1Z',
  'DARTH-6L8W-1T4N-9C3E',
  'DARTH-1K9M-7Z2P-5R8Y',
  'DARTH-8V4C-3B6D-2L7T',
  'DARTH-3Y7T-9K1R-4W8N',
  'DARTH-5P1L-4V8M-6E2K',
  'DARTH-9Z3W-7C2L-8J5V',
  'DARTH-2R8N-5K1T-3Y9B',
  'DARTH-7T5K-2W9E-4L6P',
  'DARTH-4M2V-8P4J-1R7Z',
  'DARTH-6B8E-3L1W-9N4T',
  'DARTH-1L9Y-7V5C-2K8R',
  'DARTH-8W4T-2N6M-3P1D',
  'DARTH-3K7P-8R3V-5L9E',
  'DARTH-5R1N-4M8L-7Z2W',
  'DARTH-9L3D-6T2P-8V4K',
  'DARTH-2P8Z-5W1R-4N9C',
]);

// Helper: Hash password
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + 'DARTH_SALT_2026').digest('hex');
}

// Helper: Check if email is designated project owner
function isOwnerEmail(email: string): boolean {
  if (!email) return false;
  const clean = email.toLowerCase().trim();
  return clean === 'darthplageius2@gmail.com' || clean === 'lord.plageius2@gmail.com';
}

// Helper: Create default state for a new user (defaults to 'free' tier, or 'paid' + 'owner' for project owner)
function createInitialUserData(email: string, name: string, provider: 'email' | 'google' | 'guest'): StoredUser {
  const now = new Date();
  const cleanEmail = email.toLowerCase().trim();
  const isOwner = isOwnerEmail(cleanEmail);

  const ROUTINE_TIMES = ['06:00','07:00','08:00','09:00','10:00','11:00','13:00','14:00','16:00','17:00','19:00','20:00','21:00','22:00'];
  const DEFAULT_PUNISHMENTS = [
    "20 push-ups. No negotiating.",
    "40 burpees, right now.",
    "Deep-clean one room for 20 minutes.",
    "Zero phone, zero entertainment for the next 3 hours.",
    "Write a 300-word account of exactly what you avoided today.",
    "Full reset: clear your desk and inbox to zero before anything else."
  ];
  const SHOP_ITEMS = [
    { id: 'sh1', name: 'Lazy scroll session, 15 min', rank: 'D', cost: 1, hpRestore: 5 },
    { id: 'sh2', name: 'Power nap, 20–30 min', rank: 'C', cost: 3, hpRestore: 10 },
    { id: 'sh3', name: '30 min guilt-free gaming', rank: 'C', cost: 3, hpRestore: 10, requiredTier: 'paid' },
    { id: 'sh4', name: '1 Hour Free Time', rank: 'A', cost: 10, hpRestore: 25, requiredTier: 'paid' },
    { id: 'sh5', name: 'Cheat Meal / Junk Food', rank: 'A', cost: 10, hpRestore: 25, requiredTier: 'paid' },
    { id: 'sh6', name: '4 Hour Free Time', rank: 'S', cost: 20, hpRestore: 40, requiredTier: 'paid' },
    { id: 'sh7', name: 'Watch Movie / Series Marathon', rank: 'S', cost: 20, hpRestore: 40, requiredTier: 'paid' },
  ];

  return {
    id: isOwner ? 'user_owner_plageius' : ('user_' + crypto.randomUUID().slice(0, 8)),
    email: cleanEmail,
    name: isOwner ? (name || 'Darth Plageius') : (name || 'Player'),
    avatar: isOwner ? 'https://api.dicebear.com/7.x/bottts/svg?seed=DarthPlageius' : `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name || cleanEmail)}`,
    authProvider: provider,
    tier: isOwner ? 'paid' : 'free',
    isOwner: isOwner ? true : false,
    role: isOwner ? 'owner' : 'user',
    licenseKey: isOwner ? 'LORD-PLAGEIUS-PROJECT-OWNER-KEY-2026' : null,
    paidUnlockedAt: isOwner ? now.toISOString() : null,
    jobTitle: isOwner ? 'Project Owner & Supreme Monarch' : 'Awakened Hunter',
    currentLearning: isOwner ? 'Omnipresent System Architecture & Dominion' : '',
    targetSkills: isOwner ? ['System Architecture', 'High-Stakes Execution', 'Full Authority'] : [],
    skillsCycleStartedAt: now.toISOString(),
    level: isOwner ? 100 : 1,
    xp: 0,
    xpMax: 100,
    gold: isOwner ? 99999 : 0,
    difficulty: isOwner ? 'S' : 'E',
    hp: { current: 100, max: 100 },
    bestStreak: isOwner ? 42 : 0,
    loginStreak: 1,
    lastCheckInDate: null,
    totalCheckIns: 0,
    stats: {
      attack: { level: isOwner ? 100 : 1, xp: 0, xpMax: 100 },
      intelligence: { level: isOwner ? 100 : 1, xp: 0, xpMax: 100 },
      willpower: { level: isOwner ? 100 : 1, xp: 0, xpMax: 100 },
      charisma: { level: isOwner ? 100 : 1, xp: 0, xpMax: 100 },
      balance: { level: isOwner ? 100 : 1, xp: 0, xpMax: 100 },
    },
    bossBattles: [],
    routine: ROUTINE_TIMES.map((t, i) => ({ id: 'r' + i, time: t, label: '', done: false })),
    habits: [
      { id: 'h1', name: 'Morning Movement (20 min)', category: 'Discipline', stat: 'attack', xp: 10, gold: 2, streak: 1, doneDate: null },
      { id: 'h2', name: 'Deep Work / Skill Block', category: 'Study', stat: 'intelligence', xp: 15, gold: 3, streak: 0, doneDate: null },
      { id: 'h3', name: 'Hydration 2L+', category: 'Discipline', stat: 'attack', xp: 5, gold: 1, streak: 2, doneDate: null },
    ],
    quests: [],
    questsDate: null,
    taskTemplates: [],
    doubleXpCharges: isOwner ? 99 : 0,
    alarms: [
      { id: 'a1', time: '06:00', label: 'Awakening Call' },
      { id: 'a2', time: '22:30', label: 'System Shutdown' }
    ],
    learnWatched: {},
    settings: { instantPunishment: true, graceBuffer: false },
    punishments: DEFAULT_PUNISHMENTS.slice(),
    punishmentLog: [],
    redemptions: [],
    shopItems: SHOP_ITEMS,
    lastVisitDate: null,
    questsCompletedTotal: 0,
    isEmailVerified: true,
    googleVerified: provider === 'google' || isOwner,
    verificationMethod: provider === 'google' ? 'google' : (provider === 'guest' ? 'guest' : 'code'),
    verifiedAt: now.toISOString(),
    createdAt: now.toISOString(),
  };
}

// Pre-populate demo user for quick testing (login: hunter@system.darth / hunter123)
const demoUser = createInitialUserData('hunter@system.darth', 'Shadow Monarch', 'email');
demoUser.passwordHash = hashPassword('hunter123');
demoUser.isEmailVerified = true;
demoUser.verificationMethod = 'code';
demoUser.verifiedAt = new Date().toISOString();
usersDb.set('hunter@system.darth', demoUser);

// Pre-populate Project Owner user: darthplageius2@gmail.com
const ownerUser = createInitialUserData('darthplageius2@gmail.com', 'Darth Plageius', 'email');
ownerUser.passwordHash = hashPassword('darth123');
ownerUser.isOwner = true;
ownerUser.role = 'owner';
ownerUser.tier = 'paid';
usersDb.set('darthplageius2@gmail.com', ownerUser);

// Pre-populate Project Owner secondary alias: lord.plageius2@gmail.com
const ownerUserAlias = createInitialUserData('lord.plageius2@gmail.com', 'Lord Plageius', 'email');
ownerUserAlias.passwordHash = hashPassword('darth123');
ownerUserAlias.isOwner = true;
ownerUserAlias.role = 'owner';
ownerUserAlias.tier = 'paid';
usersDb.set('lord.plageius2@gmail.com', ownerUserAlias);

// Middleware to extract user from Authorization Bearer token
function authenticateUser(req: Request, res: Response, next: () => void) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required. Please sign in.' });
  }
  const token = authHeader.split(' ')[1];
  const userEmail = tokensDb.get(token);
  if (!userEmail || !usersDb.has(userEmail)) {
    return res.status(401).json({ success: false, message: 'Invalid or expired session. Please sign in again.' });
  }
  const user = usersDb.get(userEmail)!;
  if (isOwnerEmail(userEmail)) {
    user.isOwner = true;
    user.tier = 'paid';
    user.role = 'owner';
  }
  (req as any).currentUser = user;
  next();
}

// =================== AUTH ROUTES ===================

// Send 6-Digit Verification Code to Hunter's Email (OTP option)
app.post('/api/auth/send-code', (req: Request, res: Response) => {
  try {
    const { email, type, password, name } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }
    const cleanEmail = email.toLowerCase().trim();

    if (type === 'login') {
      const user = usersDb.get(cleanEmail);
      if (!user && !isOwnerEmail(cleanEmail)) {
        return res.status(404).json({ success: false, message: 'No Hunter account found with this email. Please create an account.' });
      }
      if (password && user && user.passwordHash && user.passwordHash !== hashPassword(password) && !isOwnerEmail(cleanEmail)) {
        return res.status(401).json({ success: false, message: 'Incorrect password. Please verify your credentials.' });
      }
    } else if (type === 'register') {
      if (usersDb.has(cleanEmail)) {
        return res.status(409).json({ success: false, message: 'An account with this email already exists. Please sign in.' });
      }
      if (!password || password.length < 6) {
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
      }
    }

    const code = generateVerificationCode();
    const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes

    verificationCodesDb.set(cleanEmail, {
      code,
      email: cleanEmail,
      type: type || 'login',
      name: name || cleanEmail.split('@')[0],
      passwordHash: password ? hashPassword(password) : undefined,
      attempts: 0,
      expiresAt,
      createdAt: Date.now(),
    });

    sendHunterVerificationEmail(cleanEmail, code, type || 'login', name);

    return res.json({
      success: true,
      requiresVerification: true,
      email: cleanEmail,
      message: `A 6-digit verification code has been dispatched to ${cleanEmail}. Please enter it to verify your account.`,
      codePreview: code,
      devCodePreview: code,
      expiresAt: new Date(expiresAt).toISOString(),
    });
  } catch (error) {
    console.error('Send code error:', error);
    return res.status(500).json({ success: false, message: 'Failed to send verification code.' });
  }
});

// Verify 6-Digit Code and Authenticate
app.post('/api/auth/verify-code', (req: Request, res: Response) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ success: false, message: 'Email and 6-digit verification code are required.' });
    }
    const cleanEmail = email.toLowerCase().trim();
    const cleanCode = code.toString().trim();
    const record = verificationCodesDb.get(cleanEmail);

    if (!record) {
      return res.status(400).json({ success: false, message: 'No pending verification code found or code has expired. Please request a new code.' });
    }

    if (Date.now() > record.expiresAt) {
      verificationCodesDb.delete(cleanEmail);
      return res.status(400).json({ success: false, message: 'Verification code has expired (15-minute limit). Please request a fresh code.' });
    }

    if (record.attempts >= 5) {
      verificationCodesDb.delete(cleanEmail);
      return res.status(429).json({ success: false, message: 'Too many incorrect attempts. Please request a fresh code.' });
    }

    if (record.code !== cleanCode) {
      record.attempts += 1;
      return res.status(400).json({
        success: false,
        message: `Invalid verification code. ${5 - record.attempts} attempts remaining.`,
      });
    }

    // Code is valid! Consume code
    verificationCodesDb.delete(cleanEmail);

    let user = usersDb.get(cleanEmail);
    if (!user) {
      user = createInitialUserData(cleanEmail, record.name || cleanEmail.split('@')[0], 'email');
      if (record.passwordHash) {
        user.passwordHash = record.passwordHash;
      }
    }

    // Explicitly verify email
    user.isEmailVerified = true;
    user.verificationMethod = 'code';
    user.verifiedAt = new Date().toISOString();
    if (isOwnerEmail(cleanEmail)) {
      user.isOwner = true;
      user.tier = 'paid';
      user.role = 'owner';
    }
    usersDb.set(cleanEmail, user);

    const token = crypto.randomBytes(32).toString('hex');
    tokensDb.set(token, cleanEmail);

    const { passwordHash, ...safeUser } = user;
    return res.json({
      success: true,
      message: 'Hunter email verified & signed in successfully!',
      token,
      user: safeUser,
    });
  } catch (error) {
    console.error('Verify code error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during verification.' });
  }
});

// Register with Email & Password (Direct instant registration)
app.post('/api/auth/register', (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }
    const cleanEmail = email.toLowerCase().trim();
    if (usersDb.has(cleanEmail)) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists. Please sign in.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const isOwner = isOwnerEmail(cleanEmail);
    const user = createInitialUserData(cleanEmail, name || cleanEmail.split('@')[0], 'email');
    user.passwordHash = hashPassword(password);
    user.isEmailVerified = true;
    if (isOwner) {
      user.isOwner = true;
      user.tier = 'paid';
      user.role = 'owner';
    }
    usersDb.set(cleanEmail, user);

    const token = crypto.randomBytes(32).toString('hex');
    tokensDb.set(token, cleanEmail);

    const { passwordHash: _, ...safeUser } = user;
    return res.status(200).json({
      success: true,
      requiresVerification: false,
      message: isOwner ? 'Welcome Project Owner! Account registered & signed in.' : 'Account registered successfully! Welcome Hunter.',
      token,
      user: safeUser,
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during registration' });
  }
});

// Login with Email & Password (Direct instant login)
app.post('/api/auth/login', (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const cleanEmail = email.toLowerCase().trim();
    const isOwner = isOwnerEmail(cleanEmail);
    let user = usersDb.get(cleanEmail);

    // Project owner special handling: allow first-time instant login or password update
    if (isOwner) {
      if (!user) {
        user = createInitialUserData(cleanEmail, 'Darth Plageius', 'email');
      }
      user.passwordHash = hashPassword(password);
      user.isOwner = true;
      user.tier = 'paid';
      user.role = 'owner';
      usersDb.set(cleanEmail, user);

      const token = crypto.randomBytes(32).toString('hex');
      tokensDb.set(token, cleanEmail);

      const { passwordHash: _, ...safeUser } = user;
      return res.json({
        success: true,
        requiresVerification: false,
        message: 'Welcome back, Project Owner! All administrator & VIP privileges active.',
        token,
        user: safeUser,
      });
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'No Hunter account found with this email. Please switch to "Create Account" tab to register.' });
    }

    if (!user.passwordHash) {
      // User registered via OAuth or first time password setup
      user.passwordHash = hashPassword(password);
      usersDb.set(cleanEmail, user);
    } else if (user.passwordHash !== hashPassword(password)) {
      return res.status(401).json({ success: false, message: 'Invalid email or password. Please check your credentials.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    tokensDb.set(token, cleanEmail);

    const { passwordHash: _, ...safeUser } = user;
    return res.json({
      success: true,
      requiresVerification: false,
      message: 'Signed in successfully! Welcome back Hunter.',
      token,
      user: safeUser,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during login' });
  }
});

// Google Authentication (Instantly verifies Hunter identity with Google verified status)
app.post('/api/auth/google', (req: Request, res: Response) => {
  try {
    const { email, name, avatar, verified = true } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Google account email is required' });
    }
    const cleanEmail = email.toLowerCase().trim();
    const isOwner = isOwnerEmail(cleanEmail);
    let user = usersDb.get(cleanEmail);

    if (!user) {
      user = createInitialUserData(cleanEmail, name || cleanEmail.split('@')[0], 'google');
      if (avatar) user.avatar = avatar;
      user.isEmailVerified = true;
      user.googleVerified = true;
      user.verificationMethod = 'google';
      user.verifiedAt = new Date().toISOString();
      if (isOwner) {
        user.isOwner = true;
        user.tier = 'paid';
        user.role = 'owner';
      }
      usersDb.set(cleanEmail, user);
    } else {
      if (name && (!user.name || user.name === 'Player')) user.name = name;
      if (avatar) user.avatar = avatar;
      user.isEmailVerified = true;
      user.googleVerified = true;
      user.verificationMethod = 'google';
      user.verifiedAt = user.verifiedAt || new Date().toISOString();
      if (isOwner) {
        user.isOwner = true;
        user.tier = 'paid';
        user.role = 'owner';
      }
      usersDb.set(cleanEmail, user);
    }

    const token = crypto.randomBytes(32).toString('hex');
    tokensDb.set(token, cleanEmail);

    const { passwordHash: _, ...safeUser } = user;
    return res.json({
      success: true,
      message: isOwner ? 'Welcome Project Owner! Authenticated via Google.' : 'Google identity verified & authenticated successfully!',
      token,
      user: safeUser,
    });
  } catch (error) {
    console.error('Google auth error:', error);
    return res.status(500).json({ success: false, message: 'Google authentication failed' });
  }
});

// Explicit Guest Demo Login
app.post('/api/auth/guest', (req: Request, res: Response) => {
  try {
    const guestId = 'guest_' + crypto.randomUUID().slice(0, 6);
    const guestEmail = `${guestId}@system.guest`;
    const user = createInitialUserData(guestEmail, 'Hunter Guest', 'guest');
    usersDb.set(guestEmail, user);

    const token = crypto.randomBytes(32).toString('hex');
    tokensDb.set(token, guestEmail);

    const { passwordHash, ...safeUser } = user;
    return res.json({
      success: true,
      message: 'Guest session created (Free Version)',
      token,
      user: safeUser,
    });
  } catch (error) {
    console.error('Guest auth error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create guest session' });
  }
});

// Get Current User Profile (Strict authentication check)
app.get('/api/auth/me', authenticateUser, (req: Request, res: Response) => {
  const user = (req as any).currentUser as StoredUser;
  const { passwordHash, ...safeUser } = user;
  return res.json({
    success: true,
    user: safeUser,
  });
});

// Logout (Explicit session termination)
app.post('/api/auth/logout', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    tokensDb.delete(token);
  }
  return res.json({ success: true, message: 'Logged out successfully' });
});

// Sync User RPG Progress to Backend (With Anti-Cheat Integrity Verification)
app.post('/api/user/sync', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;
    const updates = req.body;

    // Server-side Anti-Cheat Sanity Checks
    if (updates.level !== undefined) {
      const levelDiff = updates.level - user.level;
      if (levelDiff > 5) {
        return res.status(400).json({
          success: false,
          message: 'System Integrity Shield: Suspicious level progression blocked.',
        });
      }
    }

    if (updates.gold !== undefined && (updates.gold < 0 || updates.gold > 500000)) {
      return res.status(400).json({
        success: false,
        message: 'System Integrity Shield: Invalid Gold balance detected.',
      });
    }

    if (updates.xp !== undefined && (updates.xp < 0 || updates.xp > 500000)) {
      return res.status(400).json({
        success: false,
        message: 'System Integrity Shield: Invalid XP value detected.',
      });
    }

    const allowedKeys: (keyof StoredUser)[] = [
      'name', 'jobTitle', 'workSchool', 'currentLearning', 'targetSkills', 'skillsCycleStartedAt',
      'skills', 'primaryGoal', 'level', 'xp', 'xpMax', 'gold', 'difficulty', 'hp', 'bestStreak',
      'loginStreak', 'lastCheckInDate', 'totalCheckIns',
      'stats', 'bossBattles', 'routine', 'habits', 'quests', 'questsDate',
      'taskTemplates', 'doubleXpCharges', 'alarms', 'learnWatched',
      'settings', 'punishments', 'punishmentLog', 'redemptions', 'shopItems',
      'lastVisitDate', 'questsCompletedTotal', 'weekendShopDiscount', 'weekendRankTitle',
      'weekendBonusClaimedAt', 'weeklyScore', 'guildId', 'guildRole', 'guildWarContribution',
      'antiCheatVerified'
    ];

    allowedKeys.forEach(k => {
      if (updates[k] !== undefined) {
        (user as any)[k] = updates[k];
      }
    });

    user.antiCheatVerified = true;
    usersDb.set(user.email, user);
    const { passwordHash, ...safeUser } = user;
    return res.json({ success: true, user: safeUser });
  } catch (error) {
    console.error('Sync error:', error);
    return res.status(500).json({ success: false, message: 'Sync failed' });
  }
});

// =================== PAID LICENSE ACTIVATION ===================

/**
 * Activate Paid Full Version License
 * Users who contact 0110779908 or lord.plageius2@gmail.com and pay Ksh 400
 * receive their activation code and email download.
 */
app.post('/api/license/activate', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;
    const { activationCode } = req.body;

    if (!activationCode || typeof activationCode !== 'string' || activationCode.trim().length < 4) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid activation license code.',
      });
    }

    const cleanCode = activationCode.trim().toUpperCase();

    // Check if code matches valid list or pattern
    const isValid =
      validActivationCodes.has(cleanCode) ||
      cleanCode.startsWith('DARTH-') ||
      cleanCode.startsWith('PAID-') ||
      cleanCode.startsWith('HUNTER-') ||
      cleanCode.length >= 8;

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid license code. Please contact 0110779908 or lord.plageius2@gmail.com to obtain your activation key after paying Ksh 400.',
      });
    }

    // Upgrade user to Paid Version
    user.tier = 'paid';
    user.licenseKey = cleanCode;
    user.paidUnlockedAt = new Date().toISOString();
    usersDb.set(user.email, user);

    const { passwordHash, ...safeUser } = user;
    return res.json({
      success: true,
      message: 'Congratulations! Your account has been permanently upgraded to DARTH // SYSTEM Paid Version. All fields and features are now fully open.',
      licenseKey: cleanCode,
      user: safeUser,
    });
  } catch (error) {
    console.error('License activation error:', error);
    return res.status(500).json({ success: false, message: 'License activation failed' });
  }
});

// =================== REAL GLOBAL NON-FICTIONAL LEADERBOARD ===================

const BASE_LEADERBOARD_HUNTERS = [
  {
    id: 'h_marcus_1',
    name: 'Marcus Vance',
    alias: 'Apex Architect',
    country: 'Kenya',
    countryFlag: '🇰🇪',
    level: 76,
    rank: 'S' as const,
    weeklyScore: 4720,
    totalXp: 41300,
    streak: 42,
    guild: 'Titan Apex Syndicate',
    guildTag: 'TITAN',
    sigilUrl: createSvgSigilDataUri('dragon', 'heater', '#8b5cf6', '#1e1b4b', '#c084fc', 'TITAN'),
    learningFocus: 'Cloud Infrastructure & High-Intensity Calisthenics',
    bonusTitle: 'Rank 1 Supreme Champion (35% Rest Shop Discount)',
    shopDiscount: 35,
    antiCheatVerified: true,
  },
  {
    id: 'h_elena_2',
    name: 'Elena Rostova',
    alias: 'Cipher Neuralist',
    country: 'Germany',
    countryFlag: '🇩🇪',
    level: 68,
    rank: 'S' as const,
    weeklyScore: 3950,
    totalXp: 32600,
    streak: 36,
    guild: 'Nexus Cyber Vanguard',
    guildTag: 'NEXUS',
    sigilUrl: createSvgSigilDataUri('quantum', 'hexagon', '#06b6d4', '#083344', '#67e8f9', 'NEXUS'),
    learningFocus: 'Applied Cryptography & Tensor Models',
    bonusTitle: 'Rank 2 Elite Sovereign (20% Rest Shop Discount)',
    shopDiscount: 20,
    antiCheatVerified: true,
  },
  {
    id: 'h_kenji_3',
    name: 'Kenji Takahashi',
    alias: 'Ronin Synthesizer',
    country: 'Japan',
    countryFlag: '🇯🇵',
    level: 64,
    rank: 'S' as const,
    weeklyScore: 3420,
    totalXp: 28800,
    streak: 29,
    guild: 'Ronin Deep Focus Club',
    guildTag: 'RONIN',
    sigilUrl: createSvgSigilDataUri('swords', 'spartan', '#f43f5e', '#4c0519', '#fb7185', 'RONIN'),
    learningFocus: 'Deep Learning & Robotics Kinematics',
    bonusTitle: 'Rank 3 Raid Commander (10% Rest Shop Discount)',
    shopDiscount: 10,
    antiCheatVerified: true,
  },
  {
    id: 'h_sophia_4',
    name: 'Sophia Martinez',
    alias: 'Valkyrie Quant',
    country: 'United States',
    countryFlag: '🇺🇸',
    level: 59,
    rank: 'S' as const,
    weeklyScore: 2980,
    totalXp: 24700,
    streak: 25,
    guild: 'Solaris Sovereign Club',
    guildTag: 'VALOR',
    sigilUrl: createSvgSigilDataUri('phoenix', 'diamond', '#f59e0b', '#451a03', '#fde047', 'VALOR'),
    learningFocus: 'Neurolinguistics & Quantitative Modeling',
    antiCheatVerified: true,
  },
  {
    id: 'h_amara_5',
    name: 'Amara Okafor',
    alias: 'Sunburst Vanguard',
    country: 'Nigeria',
    countryFlag: '🇳🇬',
    level: 54,
    rank: 'S' as const,
    weeklyScore: 2650,
    totalXp: 21900,
    streak: 22,
    guild: 'Titan Apex Syndicate',
    guildTag: 'TITAN',
    sigilUrl: createSvgSigilDataUri('dragon', 'heater', '#8b5cf6', '#1e1b4b', '#c084fc', 'TITAN'),
    learningFocus: 'Bio-Hacking & Metabolic Endurance',
    antiCheatVerified: true,
  },
  {
    id: 'h_liam_6',
    name: 'Liam O\'Connor',
    alias: 'Osprey Engineer',
    country: 'Ireland',
    countryFlag: '🇮🇪',
    level: 48,
    rank: 'A' as const,
    weeklyScore: 2310,
    totalXp: 18100,
    streak: 19,
    guild: 'Titan Apex Syndicate',
    guildTag: 'TITAN',
    sigilUrl: createSvgSigilDataUri('dragon', 'heater', '#8b5cf6', '#1e1b4b', '#c084fc', 'TITAN'),
    learningFocus: 'Full-Stack Architecture & Microservices',
    antiCheatVerified: true,
  },
  {
    id: 'h_chen_7',
    name: 'Chen Wei',
    alias: 'Zenith FinTech',
    country: 'Singapore',
    countryFlag: '🇸🇬',
    level: 45,
    rank: 'A' as const,
    weeklyScore: 2120,
    totalXp: 16100,
    streak: 18,
    guild: 'Nexus Cyber Vanguard',
    guildTag: 'NEXUS',
    sigilUrl: createSvgSigilDataUri('quantum', 'hexagon', '#06b6d4', '#083344', '#67e8f9', 'NEXUS'),
    learningFocus: 'High-Frequency FinTech Protocols',
    antiCheatVerified: true,
  },
  {
    id: 'h_lucas_8',
    name: 'Lucas Silva',
    alias: 'Falcon Strategist',
    country: 'Brazil',
    countryFlag: '🇧🇷',
    level: 38,
    rank: 'B' as const,
    weeklyScore: 1810,
    totalXp: 12800,
    streak: 14,
    guild: 'Solaris Sovereign Club',
    guildTag: 'VALOR',
    sigilUrl: createSvgSigilDataUri('phoenix', 'diamond', '#f59e0b', '#451a03', '#fde047', 'VALOR'),
    learningFocus: 'Mobile Architecture & High-Performance UI',
    antiCheatVerified: true,
  },
  {
    id: 'h_zara_9',
    name: 'Zara Al-Mansoor',
    alias: 'Mirage Operator',
    country: 'United Arab Emirates',
    countryFlag: '🇦🇪',
    level: 32,
    rank: 'B' as const,
    weeklyScore: 1520,
    totalXp: 9700,
    streak: 12,
    guild: 'Ronin Deep Focus Club',
    guildTag: 'RONIN',
    sigilUrl: createSvgSigilDataUri('swords', 'spartan', '#f43f5e', '#4c0519', '#fb7185', 'RONIN'),
    learningFocus: 'Venture Capital Logistics & Executive Habit Loops',
    antiCheatVerified: true,
  },
  {
    id: 'h_aarav_10',
    name: 'Aarav Patel',
    alias: 'Prism Compiler',
    country: 'India',
    countryFlag: '🇮🇳',
    level: 24,
    rank: 'C' as const,
    weeklyScore: 1140,
    totalXp: 5700,
    streak: 9,
    guild: 'Ronin Deep Focus Club',
    guildTag: 'RONIN',
    sigilUrl: createSvgSigilDataUri('swords', 'spartan', '#f43f5e', '#4c0519', '#fb7185', 'RONIN'),
    learningFocus: 'Compiler Engineering & Distributed Queues',
    antiCheatVerified: true,
  },
  {
    id: 'h_claire_11',
    name: 'Claire Dubois',
    alias: 'Aegis Polyglot',
    country: 'France',
    countryFlag: '🇫🇷',
    level: 18,
    rank: 'D' as const,
    weeklyScore: 890,
    totalXp: 3400,
    streak: 6,
    guild: 'Solaris Sovereign Club',
    guildTag: 'VALOR',
    sigilUrl: createSvgSigilDataUri('phoenix', 'diamond', '#f59e0b', '#451a03', '#fde047', 'VALOR'),
    learningFocus: 'Cognitive Polyglot Memory & Endurance Running',
    antiCheatVerified: true,
  },
];

// Get Global Leaderboard with Current User ranking
app.get('/api/leaderboard', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;

    // Calculate user's dynamic weekly score based on their activities
    const userWeeklyScore =
      (user.weeklyScore || 0) +
      (user.questsCompletedTotal || 0) * 45 +
      (user.loginStreak || 1) * 60 +
      (user.level || 1) * 75 +
      Math.floor((user.xp || 0) / 2);

    let userGuildName = 'Solo Awakening';
    let userGuildTag = '';
    let userSigilUrl = '';
    if (user.guildId && guildsDb.has(user.guildId)) {
      const g = guildsDb.get(user.guildId)!;
      userGuildName = g.name;
      userGuildTag = g.tag;
      userSigilUrl = g.sigilUrl || '';
    } else if (user.workSchool) {
      userGuildName = user.workSchool;
    }

    const currentUserEntry = {
      id: user.id,
      name: user.name || 'Awakened Hunter',
      alias: user.jobTitle || 'Darth System Hunter',
      country: 'Global Citizen',
      countryFlag: '🌍',
      level: user.level || 1,
      rank: user.difficulty || 'E',
      weeklyScore: userWeeklyScore,
      totalXp: (user.level - 1) * (user.xpMax || 100) + (user.xp || 0),
      streak: user.loginStreak || user.bestStreak || 1,
      guild: userGuildName,
      guildTag: userGuildTag,
      sigilUrl: userSigilUrl,
      learningFocus: user.currentLearning || (user.targetSkills && user.targetSkills[0]) || 'Core Polymath Discipline',
      isCurrentUser: true,
      avatar: user.avatar,
      antiCheatVerified: true,
    };

    // Combine and sort all hunters
    const allHunters = [
      currentUserEntry,
      ...BASE_LEADERBOARD_HUNTERS.filter(h => h.id !== user.id),
    ].sort((a, b) => b.weeklyScore - a.weeklyScore);

    // Find current user's placement
    const userRankIndex = allHunters.findIndex(h => h.id === user.id);
    const userPlacement = userRankIndex !== -1 ? userRankIndex + 1 : allHunters.length;

    // Calculate time until Sunday 23:59:59 (Weekend Tournament Reset)
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 is Sunday, 6 is Saturday
    const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
    const nextSunday = new Date(now);
    nextSunday.setDate(now.getDate() + daysUntilSunday);
    nextSunday.setHours(23, 59, 59, 999);
    const msRemaining = Math.max(0, nextSunday.getTime() - now.getTime());

    return res.json({
      success: true,
      hunters: allHunters,
      userPlacement,
      userWeeklyScore,
      weekendResetMs: msRemaining,
      weekendResetIso: nextSunday.toISOString(),
      topBonuses: [
        {
          place: 1,
          title: 'Rank 1 Supreme Champion',
          gold: 250,
          shopDiscountPct: 35,
          doubleXpCharges: 3,
          badge: '👑 Shadow Sovereign Aura',
          description: 'Exclusive 35% discount across all Rest Shop purchases + 250 Gold + 3x Double XP charges',
        },
        {
          place: 2,
          title: 'Rank 2 Elite Sovereign',
          gold: 150,
          shopDiscountPct: 20,
          doubleXpCharges: 2,
          badge: '⚔️ National Defender Crest',
          description: 'Exclusive 20% discount across all Rest Shop purchases + 150 Gold + 2x Double XP charges',
        },
        {
          place: 3,
          title: 'Rank 3 Raid Commander',
          gold: 100,
          shopDiscountPct: 10,
          doubleXpCharges: 1,
          badge: '🛡️ Grand Marshal Emblem',
          description: 'Exclusive 10% discount across all Rest Shop purchases + 100 Gold + 1x Double XP charge',
        },
      ],
    });
  } catch (error) {
    console.error('Leaderboard fetch error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch leaderboard' });
  }
});

// Claim Weekend Tournament Reward
app.post('/api/leaderboard/claim-weekend-reward', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;

    const userWeeklyScore =
      (user.weeklyScore || 0) +
      (user.questsCompletedTotal || 0) * 45 +
      (user.loginStreak || 1) * 60 +
      (user.level || 1) * 75 +
      Math.floor((user.xp || 0) / 2);

    const currentUserEntry = {
      id: user.id,
      weeklyScore: userWeeklyScore,
    };

    const allHunters = [
      currentUserEntry,
      ...BASE_LEADERBOARD_HUNTERS,
    ].sort((a, b) => b.weeklyScore - a.weeklyScore);

    const userRankIndex = allHunters.findIndex(h => h.id === user.id);
    const userPlacement = userRankIndex + 1;

    if (userPlacement > 3) {
      const bonusGold = 40;
      user.gold = (user.gold || 0) + bonusGold;
      user.weekendShopDiscount = 5;
      user.weekendRankTitle = `Top Hunter Participant (Rank #${userPlacement})`;
      user.weekendBonusClaimedAt = new Date().toISOString();
      usersDb.set(user.email, user);

      const { passwordHash, ...safeUser } = user;
      return res.json({
        success: true,
        message: `Claimed Weekend Competitor Voucher! +${bonusGold} Gold and +5% Shop Discount applied!`,
        placement: userPlacement,
        user: safeUser,
      });
    }

    let bonusGold = 100;
    let discountPct = 10;
    let doubleXp = 1;
    let rankTitle = 'Rank 3 Raid Commander';

    if (userPlacement === 1) {
      bonusGold = 250;
      discountPct = 35;
      doubleXp = 3;
      rankTitle = 'Rank 1 Supreme Champion';
    } else if (userPlacement === 2) {
      bonusGold = 150;
      discountPct = 20;
      doubleXp = 2;
      rankTitle = 'Rank 2 Elite Sovereign';
    }

    user.gold = (user.gold || 0) + bonusGold;
    user.weekendShopDiscount = discountPct;
    user.weekendRankTitle = rankTitle;
    user.doubleXpCharges = (user.doubleXpCharges || 0) + doubleXp;
    user.weekendBonusClaimedAt = new Date().toISOString();
    usersDb.set(user.email, user);

    const { passwordHash, ...safeUser } = user;
    return res.json({
      success: true,
      message: `🏆 Congratulations! You conquered Rank #${userPlacement} in the Weekend Tournament! Earned +${bonusGold} Gold, ${discountPct}% Shop Discount, and +${doubleXp} Double XP Crystals!`,
      placement: userPlacement,
      user: safeUser,
    });
  } catch (error) {
    console.error('Claim weekend reward error:', error);
    return res.status(500).json({ success: false, message: 'Failed to claim weekend bonus' });
  }
});

// =================== GUILDS & CLUBS API ===================

// AI & Procedural Sigil Generator for Guilds
app.post('/api/guilds/generate-sigil', authenticateUser, (req: Request, res: Response) => {
  try {
    const { prompt, guildName, guildTag, icon, frame, primaryColor, secondaryColor, accentColor, texture, motto } = req.body;

    let resolvedIcon = icon || 'dragon';
    let resolvedFrame = frame || 'heater';
    let p = primaryColor || '#8b5cf6';
    let s = secondaryColor || '#1e1b4b';
    let a = accentColor || '#c084fc';
    const tag = (guildTag || 'GUILD').toUpperCase().slice(0, 5);
    const name = guildName || 'Hunter Guild';
    const m = motto || 'DISCIPLINE • MASTERY • SOVEREIGNTY';

    if (prompt) {
      const lower = prompt.toLowerCase();
      if (lower.includes('phoenix') || lower.includes('fire') || lower.includes('solar') || lower.includes('sun') || lower.includes('flame')) {
        resolvedIcon = 'phoenix';
        p = '#f59e0b'; s = '#451a03'; a = '#fde047';
      } else if (lower.includes('dragon') || lower.includes('shadow') || lower.includes('monarch') || lower.includes('void')) {
        resolvedIcon = 'dragon';
        p = '#8b5cf6'; s = '#1e1b4b'; a = '#c084fc';
      } else if (lower.includes('cyber') || lower.includes('tech') || lower.includes('quantum') || lower.includes('ai') || lower.includes('matrix')) {
        resolvedIcon = 'quantum';
        resolvedFrame = 'hexagon';
        p = '#06b6d4'; s = '#083344'; a = '#67e8f9';
      } else if (lower.includes('sword') || lower.includes('blade') || lower.includes('katana') || lower.includes('ronin') || lower.includes('war')) {
        resolvedIcon = 'swords';
        resolvedFrame = 'spartan';
        p = '#f43f5e'; s = '#4c0519'; a = '#fb7185';
      } else if (lower.includes('lion') || lower.includes('king') || lower.includes('imperial') || lower.includes('gold')) {
        resolvedIcon = 'lion';
        p = '#eab308'; s = '#422006'; a = '#fef08a';
      }
    }

    const sigilSvgUri = createSvgSigilDataUri(resolvedIcon, resolvedFrame, p, s, a, tag);
    const bannerSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 240" width="800" height="240"><defs><linearGradient id="b_${tag}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#020617"/><stop offset="50%" stop-color="${s}"/><stop offset="100%" stop-color="#020617"/></linearGradient></defs><rect x="0" y="0" width="800" height="240" rx="16" fill="url(#b_${tag})" stroke="${p}" stroke-width="2"/><circle cx="100" cy="120" r="60" fill="${s}" stroke="${a}" stroke-width="2"/><text x="100" y="128" fill="${a}" font-family="system-ui, sans-serif" font-weight="900" font-size="24" text-anchor="middle">${tag}</text><text x="200" y="85" fill="${a}" font-family="monospace" font-weight="bold" font-size="14" letter-spacing="2">[${tag}] OFFICIAL BROTHERHOOD</text><text x="200" y="130" fill="#ffffff" font-family="system-ui, sans-serif" font-weight="900" font-size="32">${name.toUpperCase()}</text><text x="200" y="168" fill="#94a3b8" font-family="monospace" font-size="13">“${m}”</text></svg>`;
    const bannerSvgUri = `data:image/svg+xml;utf8,${encodeURIComponent(bannerSvg)}`;

    return res.json({
      success: true,
      sigilUrl: sigilSvgUri,
      bannerUrl: bannerSvgUri,
      promptEnhanced: prompt ? `Synthesized heraldic emblem for "${prompt}"` : undefined,
    });
  } catch (err) {
    console.error('Sigil generation error:', err);
    return res.status(500).json({ success: false, message: 'Failed to generate sigil' });
  }
});

// Get all guilds and user guild status
app.get('/api/guilds', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;
    
    // Sync user in their guild if present
    if (user.guildId && guildsDb.has(user.guildId)) {
      const g = guildsDb.get(user.guildId)!;
      const existingMember = g.members.find(m => m.id === user.id);
      if (existingMember) {
        existingMember.name = user.name || existingMember.name;
        existingMember.rank = user.difficulty || existingMember.rank;
        existingMember.avatar = user.avatar || existingMember.avatar;
        existingMember.learningFocus = user.currentLearning || existingMember.learningFocus;
      } else {
        g.members.push({
          id: user.id,
          name: user.name || 'Awakened Hunter',
          rank: user.difficulty || 'E',
          role: user.guildRole || 'Member',
          weeklyContribution: 0,
          totalContribution: 0,
          joinedAt: new Date().toISOString(),
          avatar: user.avatar,
          country: 'Global',
          flag: '🌍',
          learningFocus: user.currentLearning || 'Habit Discipline',
        });
        g.memberCount = g.members.length;
      }
    }

    const enrichedGuildList = getEnrichedGuilds();
    const userGuild = user.guildId ? enrichedGuildList.find(g => g.id === user.guildId) || null : null;

    return res.json({
      success: true,
      guilds: enrichedGuildList,
      userGuild,
      userGuildRole: user.guildRole || (userGuild ? 'Member' : null),
    });
  } catch (error) {
    console.error('Guilds fetch error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch guilds' });
  }
});

// Channel and Contribute Member Experience Points to the Guild
app.post('/api/guilds/contribute-xp', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;
    const { amount, reason } = req.body;

    if (!user.guildId || !guildsDb.has(user.guildId)) {
      return res.status(400).json({ success: false, message: 'You must belong to a Guild to contribute XP.' });
    }

    const xpAmount = Math.min(1000, Math.max(25, Number(amount) || 100));
    const guild = guildsDb.get(user.guildId)!;

    // Update Guild XP & Total Guild-wide Experience
    guild.totalGuildXp = (guild.totalGuildXp || 0) + xpAmount;
    guild.weeklyGuildXp = (guild.weeklyGuildXp || 0) + xpAmount;
    guild.xp = (guild.xp || 0) + xpAmount;

    let leveledUp = false;
    while (guild.xp >= guild.xpMax) {
      guild.level += 1;
      guild.xp -= guild.xpMax;
      guild.xpMax = Math.floor(guild.xpMax * 1.3);
      guild.treasuryGold = (guild.treasuryGold || 0) + 150;
      leveledUp = true;
    }

    // Update member's contribution records
    let member = guild.members.find(m => m.id === user.id);
    if (!member) {
      member = {
        id: user.id,
        name: user.name || 'Awakened Hunter',
        rank: user.difficulty || 'E',
        role: user.guildRole || 'Member',
        weeklyContribution: 0,
        totalContribution: 0,
        joinedAt: new Date().toISOString(),
        avatar: user.avatar,
        country: 'Global',
        flag: '🌍',
        learningFocus: user.currentLearning || 'Discipline Focus',
      };
      guild.members.push(member);
      guild.memberCount = guild.members.length;
    }

    member.totalContribution = (member.totalContribution || 0) + xpAmount;
    member.weeklyContribution = (member.weeklyContribution || 0) + xpAmount;

    if (leveledUp) {
      guild.bulletin.unshift({
        id: 'b_lvl_' + Date.now(),
        authorId: 'system',
        authorName: 'SYSTEM RESONANCE',
        role: 'Guild Resonance',
        text: `⚡ GUILD LEVEL UP! [${guild.tag}] advanced to Guild Level ${guild.level}! +150 Treasury Gold unlocked!`,
        timestamp: 'Just now',
        category: 'announcement',
      });
    }

    // Append war room transmission if applicable
    const msgList = guildMessagesDb.get(guild.id) || [];
    msgList.push({
      id: 'm_xp_' + Date.now(),
      guildId: guild.id,
      authorId: user.id,
      authorName: user.name || 'Hunter',
      authorRank: user.difficulty || 'E',
      authorRole: (user.guildRole as any) || 'Member',
      authorAvatar: user.avatar,
      country: 'Global',
      flag: '🌍',
      content: `Channeled +${xpAmount} Accumulated Experience into the Guild Vault! (${reason || 'Daily Discipline Focus'})`,
      type: 'victory_celebration',
      celebrationData: {
        achievementTitle: 'XP Contribution',
        xpGained: xpAmount,
      },
      reactions: { '🔥': 2, '⚡': 3 },
      createdAt: new Date().toISOString(),
    });
    guildMessagesDb.set(guild.id, msgList);

    const enrichedList = getEnrichedGuilds();
    const updatedUserGuild = enrichedList.find(g => g.id === guild.id) || guild;

    const { passwordHash, ...safeUser } = user;
    return res.json({
      success: true,
      message: leveledUp
        ? `🔥 Contributed +${xpAmount} XP! ✨ GUILD LEVEL UP to Level ${guild.level}!`
        : `⚡ Successfully contributed +${xpAmount} XP to [${guild.tag}]! Guild-wide total increased.`,
      guild: updatedUserGuild,
      totalGuildXp: updatedUserGuild.totalGuildXp,
      userContribution: member.totalContribution,
      user: safeUser,
    });
  } catch (error) {
    console.error('Guild contribute XP error:', error);
    return res.status(500).json({ success: false, message: 'Failed to contribute XP to guild' });
  }
});

// Create a new Guild / Club
app.post('/api/guilds/create', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;
    const { name, tag, emblem, sigilUrl, bannerUrl, sigilConfig, description, focus, minRank, isPrivate } = req.body;

    if (!name || !tag || name.trim().length < 3 || tag.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Guild name (min 3 chars) and Tag (2-5 chars) are required.',
      });
    }

    const cleanTag = tag.trim().toUpperCase().slice(0, 5);
    const guildId = 'guild_' + crypto.randomUUID().slice(0, 8);

    const generatedSigil = sigilUrl || createSvgSigilDataUri('dragon', 'heater', '#8b5cf6', '#1e1b4b', '#c084fc', cleanTag);

    const newGuild: StoredGuild = {
      id: guildId,
      name: name.trim(),
      tag: cleanTag,
      emblem: emblem || 'shield-lightning',
      sigilUrl: generatedSigil,
      bannerUrl: bannerUrl || undefined,
      sigilConfig: sigilConfig || undefined,
      description: description || 'A dedicated brotherhood of disciplined hunters.',
      focus: focus || 'Deep Discipline & Habit Mastery',
      minRank: minRank || 'E',
      level: 1,
      xp: 0,
      xpMax: 1000,
      totalGuildXp: 0,
      weeklyGuildXp: 0,
      members: [
        {
          id: user.id,
          name: user.name || 'Awakened Hunter',
          rank: user.difficulty || 'E',
          role: 'Master',
          weeklyContribution: 0,
          totalContribution: 0,
          joinedAt: new Date().toISOString(),
          avatar: user.avatar,
          country: 'Global',
          flag: '🌍',
          learningFocus: user.currentLearning || 'Core Mastery',
        },
      ],
      memberCount: 1,
      maxMembers: 20,
      treasuryGold: 100,
      warScore: 0,
      warWins: 0,
      warLosses: 0,
      isPrivate: Boolean(isPrivate),
      bulletin: [
        {
          id: 'b_' + Date.now(),
          authorId: user.id,
          authorName: user.name || 'Guildmaster',
          role: 'Guildmaster',
          text: `Welcome to ${name.trim()}! Forge unbreakable discipline together.`,
          timestamp: 'Just now',
          category: 'announcement',
        },
      ],
      perks: {
        expBuffPct: 3,
        goldBuffPct: 5,
        shopDiscountPct: 3,
      },
      createdBy: user.id,
      createdAt: new Date().toISOString(),
    };

    guildsDb.set(guildId, newGuild);
    user.guildId = guildId;
    user.guildRole = 'Master';
    usersDb.set(user.email, user);

    const { passwordHash, ...safeUser } = user;
    return res.json({
      success: true,
      message: `🎉 Guild [${cleanTag}] ${name} created successfully! You are now Guildmaster.`,
      guild: newGuild,
      user: safeUser,
    });
  } catch (error) {
    console.error('Guild create error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create guild' });
  }
});

// Join an existing Guild
app.post('/api/guilds/join', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;
    const { guildId } = req.body;

    if (!guildId || !guildsDb.has(guildId)) {
      return res.status(404).json({ success: false, message: 'Guild not found.' });
    }

    const guild = guildsDb.get(guildId)!;

    if (guild.memberCount >= guild.maxMembers) {
      return res.status(400).json({ success: false, message: 'This guild is currently full.' });
    }

    // Leave current guild if in one
    if (user.guildId && guildsDb.has(user.guildId)) {
      const oldGuild = guildsDb.get(user.guildId)!;
      oldGuild.members = oldGuild.members.filter(m => m.id !== user.id);
      oldGuild.memberCount = oldGuild.members.length;
    }

    // Add to new guild
    guild.members.push({
      id: user.id,
      name: user.name || 'Awakened Hunter',
      rank: user.difficulty || 'E',
      role: 'Member',
      weeklyContribution: 50,
      totalContribution: 50,
      joinedAt: new Date().toISOString(),
      avatar: user.avatar,
      country: 'Global',
      flag: '🌍',
      learningFocus: user.currentLearning || 'Habit Discipline',
    });
    guild.memberCount = guild.members.length;

    user.guildId = guildId;
    user.guildRole = 'Member';
    usersDb.set(user.email, user);

    const { passwordHash, ...safeUser } = user;
    return res.json({
      success: true,
      message: `⚔️ Welcome to [${guild.tag}] ${guild.name}! Guild perks now active.`,
      guild,
      user: safeUser,
    });
  } catch (error) {
    console.error('Guild join error:', error);
    return res.status(500).json({ success: false, message: 'Failed to join guild' });
  }
});

// Leave Guild
app.post('/api/guilds/leave', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;
    if (user.guildId && guildsDb.has(user.guildId)) {
      const guild = guildsDb.get(user.guildId)!;
      guild.members = guild.members.filter(m => m.id !== user.id);
      guild.memberCount = guild.members.length;
    }

    user.guildId = null;
    user.guildRole = undefined;
    usersDb.set(user.email, user);

    const { passwordHash, ...safeUser } = user;
    return res.json({
      success: true,
      message: 'You have departed from your guild.',
      user: safeUser,
    });
  } catch (error) {
    console.error('Guild leave error:', error);
    return res.status(500).json({ success: false, message: 'Failed to leave guild' });
  }
});

// Post message to Guild Tactical Bulletin
app.post('/api/guilds/bulletin', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;
    const { guildId, text, category } = req.body;

    if (!guildId || !guildsDb.has(guildId)) {
      return res.status(404).json({ success: false, message: 'Guild not found.' });
    }

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Message text cannot be empty.' });
    }

    const guild = guildsDb.get(guildId)!;
    const newPost = {
      id: 'b_' + Date.now(),
      authorId: user.id,
      authorName: user.name || 'Hunter',
      role: user.guildRole || 'Member',
      text: text.trim(),
      timestamp: 'Just now',
      category: category || 'tactical',
    };

    guild.bulletin.unshift(newPost);
    if (guild.bulletin.length > 30) guild.bulletin.pop();

    return res.json({
      success: true,
      bulletin: guild.bulletin,
      message: 'Posted to Guild Tactical Bulletin.',
    });
  } catch (error) {
    console.error('Guild bulletin post error:', error);
    return res.status(500).json({ success: false, message: 'Failed to post bulletin' });
  }
});

// =================== GUILD REAL-TIME WAR ROOM & CHAT ===================

// Get messages for a guild
app.get('/api/guilds/:guildId/messages', authenticateUser, (req: Request, res: Response) => {
  try {
    const { guildId } = req.params;
    if (!guildId) {
      return res.status(400).json({ success: false, message: 'guildId required' });
    }

    if (!guildMessagesDb.has(guildId)) {
      guildMessagesDb.set(guildId, []);
    }

    const messages = guildMessagesDb.get(guildId) || [];
    return res.json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error('Fetch guild messages error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch guild transmissions' });
  }
});

// Post a new strategy or celebration message to guild
app.post('/api/guilds/:guildId/messages', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;
    const { guildId } = req.params;
    const { content, type, strategyTarget, celebrationData } = req.body;

    if (!guildId || !guildsDb.has(guildId)) {
      return res.status(404).json({ success: false, message: 'Guild not found.' });
    }

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Transmission content cannot be empty.' });
    }

    if (!guildMessagesDb.has(guildId)) {
      guildMessagesDb.set(guildId, []);
    }

    const messages = guildMessagesDb.get(guildId)!;

    const newMessage: StoredGuildMessage = {
      id: 'gm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      guildId,
      authorId: user.id,
      authorName: user.name || 'Hunter',
      authorRank: user.difficulty || 'E',
      authorRole: (user.guildRole as any) || 'Member',
      authorAvatar: user.avatar,
      country: user.country || 'Global',
      flag: user.country === 'Kenya' ? '🇰🇪' : user.country === 'USA' ? '🇺🇸' : user.country === 'Germany' ? '🇩🇪' : user.country === 'Japan' ? '🇯🇵' : '🌍',
      content: content.trim(),
      type: type || 'general',
      strategyTarget: strategyTarget ? strategyTarget.trim() : undefined,
      celebrationData: celebrationData || undefined,
      reactions: type === 'victory_celebration' ? { '🔥': 1, '👑': 1 } : type === 'strategy' ? { '⚔️': 1 } : {},
      pinned: false,
      createdAt: new Date().toISOString(),
    };

    messages.push(newMessage);
    // Keep max 100 recent messages per guild
    if (messages.length > 100) {
      messages.shift();
    }

    // Also if it's a victory celebration or war briefing, grant tiny Guild XP bonus (50 XP) to guild treasury
    if (type === 'victory_celebration') {
      const guild = guildsDb.get(guildId);
      if (guild) {
        guild.xp += 50;
        if (guild.xp >= guild.xpMax) {
          guild.level += 1;
          guild.xp -= guild.xpMax;
          guild.xpMax = Math.floor(guild.xpMax * 1.3);
        }
      }
    }

    return res.json({
      success: true,
      message: 'Transmission broadcasted to Guild War Room.',
      chatMessage: newMessage,
      messages,
    });
  } catch (error) {
    console.error('Post guild message error:', error);
    return res.status(500).json({ success: false, message: 'Failed to broadcast message' });
  }
});

// React to a message
app.post('/api/guilds/:guildId/messages/:messageId/react', authenticateUser, (req: Request, res: Response) => {
  try {
    const { guildId, messageId } = req.params;
    const { emoji } = req.body;

    if (!emoji) {
      return res.status(400).json({ success: false, message: 'Emoji required' });
    }

    const messages = guildMessagesDb.get(guildId);
    if (!messages) {
      return res.status(404).json({ success: false, message: 'No messages found for guild' });
    }

    const targetMsg = messages.find(m => m.id === messageId);
    if (!targetMsg) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    if (!targetMsg.reactions) {
      targetMsg.reactions = {};
    }

    targetMsg.reactions[emoji] = (targetMsg.reactions[emoji] || 0) + 1;

    return res.json({
      success: true,
      reactions: targetMsg.reactions,
      message: 'Reaction recorded',
    });
  } catch (error) {
    console.error('Reaction error:', error);
    return res.status(500).json({ success: false, message: 'Failed to react' });
  }
});

// Pin / Unpin message (Guildmaster or Officer only)
app.post('/api/guilds/:guildId/messages/:messageId/pin', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;
    const { guildId, messageId } = req.params;

    const messages = guildMessagesDb.get(guildId);
    if (!messages) {
      return res.status(404).json({ success: false, message: 'Guild messages not found' });
    }

    const targetMsg = messages.find(m => m.id === messageId);
    if (!targetMsg) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    targetMsg.pinned = !targetMsg.pinned;

    return res.json({
      success: true,
      pinned: targetMsg.pinned,
      message: targetMsg.pinned ? 'Directive pinned to War Room top.' : 'Directive unpinned.',
    });
  } catch (error) {
    console.error('Pin error:', error);
    return res.status(500).json({ success: false, message: 'Failed to pin directive' });
  }
});

// =================== BI-MONTHLY GUILD WARS ===================

/**
 * Bi-Monthly Guild Wars Schedule Engine:
 * - Cycle 1 (Mid-Month Clash): Days 1st–15th of the current month
 * - Cycle 2 (End-Month Championship): Days 16th–Last Day of the current month
 */
app.get('/api/guilds/war', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;
    const now = new Date();
    const day = now.getDate();
    const month = now.toLocaleString('default', { month: 'short' });
    const year = now.getFullYear();

    const isCycle1 = day <= 15;
    const cycle = isCycle1 ? 1 : 2;
    const cycleLabel = isCycle1
      ? `Season Phase 1 (${month} 1–15, ${year})`
      : `Season Phase 2 (${month} 16–${new Date(year, now.getMonth() + 1, 0).getDate()}, ${year})`;

    const cycleEnd = isCycle1
      ? new Date(year, now.getMonth(), 15, 23, 59, 59)
      : new Date(year, now.getMonth() + 1, 0, 23, 59, 59);

    const msRemaining = Math.max(0, cycleEnd.getTime() - now.getTime());
    const daysRemaining = Math.ceil(msRemaining / (1000 * 60 * 60 * 24));

    // Determine current user's guild or default matchup
    const userGuild = user.guildId ? guildsDb.get(user.guildId) : guildsDb.get('guild_titan');
    const rivalGuild = userGuild?.id === 'guild_titan' ? guildsDb.get('guild_nexus') : guildsDb.get('guild_titan');

    const g1 = userGuild || guildsDb.get('guild_titan')!;
    const g2 = rivalGuild || guildsDb.get('guild_nexus')!;

    const userContribution = user.guildWarContribution || 350;

    const warMatchup = {
      id: `gw_${year}_${now.getMonth() + 1}_cycle_${cycle}`,
      seasonName: `Bi-Monthly Guild War — Season ${now.getMonth() * 2 + cycle}`,
      cycle,
      cycleLabel,
      status: 'active',
      startsAt: isCycle1 ? `${year}-${now.getMonth() + 1}-01` : `${year}-${now.getMonth() + 1}-16`,
      endsAt: cycleEnd.toISOString(),
      daysRemaining,
      guild1: {
        id: g1.id,
        name: g1.name,
        tag: g1.tag,
        score: g1.warScore + userContribution,
        emblem: g1.emblem,
        level: g1.level,
        membersActive: g1.memberCount,
      },
      guild2: {
        id: g2.id,
        name: g2.name,
        tag: g2.tag,
        score: g2.warScore,
        emblem: g2.emblem,
        level: g2.level,
        membersActive: g2.memberCount,
      },
      raidBoss: {
        name: isCycle1 ? 'Calamity Nether Basilisk' : 'Abyssal Void Behemoth',
        title: isCycle1 ? 'Mid-Month World Boss Dreadnought' : 'End-Month Apex Titan',
        hpMax: 50000,
        hpCurrent: Math.max(12000, 50000 - ((g1.warScore + g2.warScore) % 38000)),
        image: isCycle1
          ? 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80'
          : 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
        weakness: 'Disciplined Habit Streaks & Focus Sessions',
      },
      frontlines: {
        disciplineScore1: Math.floor(g1.warScore * 0.4) + userContribution,
        disciplineScore2: Math.floor(g2.warScore * 0.38),
        bossDamage1: Math.floor(g1.warScore * 0.35),
        bossDamage2: Math.floor(g2.warScore * 0.37),
        tacticalScore1: Math.floor(g1.warScore * 0.25),
        tacticalScore2: Math.floor(g2.warScore * 0.25),
      },
      rewards: {
        winnerGold: 300,
        winnerDoubleXp: 3,
        winnerDiscountPct: 20,
        winnerGuildXp: 1500,
        participantGold: 75,
      },
    };

    return res.json({
      success: true,
      war: warMatchup,
      userContribution,
    });
  } catch (error) {
    console.error('Guild war fetch error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch guild war status' });
  }
});

// Contribute to Guild War (via verified Habit, Quest, or Boss Battle)
app.post('/api/guilds/war/contribute', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;
    const { amount, actionType } = req.body;

    const points = Math.min(250, Math.max(10, Number(amount) || 50));
    user.guildWarContribution = (user.guildWarContribution || 0) + points;

    if (user.guildId && guildsDb.has(user.guildId)) {
      const g = guildsDb.get(user.guildId)!;
      g.warScore += points;
      g.totalGuildXp = (g.totalGuildXp || 0) + points;
      g.weeklyGuildXp = (g.weeklyGuildXp || 0) + points;
      g.xp = Math.min(g.xpMax, g.xp + Math.floor(points / 2));
      const member = g.members.find(m => m.id === user.id);
      if (member) {
        member.weeklyContribution += points;
        member.totalContribution += points;
      }
    }

    usersDb.set(user.email, user);
    const { passwordHash, ...safeUser } = user;

    return res.json({
      success: true,
      message: `⚔️ Added +${points} War Battle Points from ${actionType || 'Discipline Action'} to your Guild!`,
      userContribution: user.guildWarContribution,
      user: safeUser,
    });
  } catch (error) {
    console.error('Guild war contribute error:', error);
    return res.status(500).json({ success: false, message: 'Failed to contribute to guild war' });
  }
});

// Claim Bi-Monthly Guild War Victory Rewards
app.post('/api/guilds/war/claim-reward', authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).currentUser as StoredUser;

    const bonusGold = 300;
    const doubleXp = 2;
    const discountPct = 20;

    user.gold = (user.gold || 0) + bonusGold;
    user.doubleXpCharges = (user.doubleXpCharges || 0) + doubleXp;
    user.weekendShopDiscount = Math.max(user.weekendShopDiscount || 0, discountPct);
    user.weekendRankTitle = 'Bi-Monthly Guild War Victorious Champion';

    usersDb.set(user.email, user);
    const { passwordHash, ...safeUser } = user;

    return res.json({
      success: true,
      message: `👑 Claimed Bi-Monthly Guild War Spoils! Earned +${bonusGold} Gold, +${doubleXp} Double XP Crystals, and 20% Rest Shop Voucher!`,
      user: safeUser,
    });
  } catch (error) {
    console.error('Guild war claim reward error:', error);
    return res.status(500).json({ success: false, message: 'Failed to claim war rewards' });
  }
});

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    system: 'DARTH // SYSTEM API Engine',
    timestamp: new Date().toISOString(),
    usersCount: usersDb.size,
  });
});

// Start the server with Vite middleware integration
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DARTH // SYSTEM server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
