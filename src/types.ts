export type HunterRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export type UserTier = 'free' | 'paid' | 'trial' | 'pro';

export const APP_CONTACT = {
  phone: '0181267642',
  phoneFormatted: '0181 267 642',
  phoneInternational: '+254181267642',
  paymentMethod: 'Pochi la Biashara',
  pochiNumber: '0181267642',
  pochiRecipient: 'Lord Plageius (0181267642)',
  email: 'lord.plageius2@gmail.com',
  priceKes: 400,
  godModePriceKes: 250,
};

export interface StatProgress {
  level: number;
  xp: number;
  xpMax: number;
}

export interface StatMap {
  attack: StatProgress;
  intelligence: StatProgress;
  willpower: StatProgress;
  charisma: StatProgress;
  balance: StatProgress;
}

export type StatKey = keyof StatMap;

export interface StatMeta {
  label: string;
  desc: string;
  icon: string;
  color: string;
}

export interface Quest {
  id: string;
  title: string;
  cat?: string;
  stat?: StatKey;
  diff?: 'Easy' | 'Medium' | 'Hard';
  xp: number;
  gold: number;
  type: 'daily' | 'emergency' | 'template';
  done: boolean;
}

export interface BossBattle {
  id: string;
  title: string;
  description?: string;
  stats: StatKey[];
  xp: number;
  gold: number;
  status: 'open' | 'done';
  createdAt?: string;
  image?: string;
  lore?: string;
  difficultyRank?: HunterRank;
}

export interface RoutineItem {
  id: string;
  time: string;
  label: string;
  done: boolean;
}

export interface Habit {
  id: string;
  name: string;
  category: string;
  stat: StatKey;
  rank?: HunterRank;
  xp: number;
  gold: number;
  streak: number;
  doneDate: string | null;
  image?: string;
}

export interface AlarmItem {
  id: string;
  time: string;
  label: string;
  enabled?: boolean;
}

export interface ShopItem {
  id: string;
  name: string;
  rank: HunterRank;
  cost: number;
  hpRestore: number;
  isCustom?: boolean;
  requiredTier?: UserTier;
  image?: string;
  description?: string;
}

export interface HealthPotion {
  id: string;
  name: string;
  rank: HunterRank;
  cost: number;
  hpRestore: number;
  description: string;
  flavorText: string;
  image: string;
  requiredTier?: UserTier;
}

export const HEALTH_POTIONS_CATALOG: HealthPotion[] = [
  {
    id: 'potion_minor',
    name: 'Lesser Healing Draught',
    rank: 'E',
    cost: 3,
    hpRestore: 25,
    description: 'Quickly mends minor battle wounds, restores stamina, and relieves acute battle fatigue.',
    flavorText: 'Standard dungeon-grade alchemical brew mass-produced for frontline hunters.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'potion_standard',
    name: 'Vitality Health Potion',
    rank: 'C',
    cost: 6,
    hpRestore: 50,
    description: 'Concentrated regenerative elixir that accelerates tissue repair and restores solid vitality.',
    flavorText: 'Distilled with luminescent dungeon herbs and crystallized mana droplets.',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'potion_greater',
    name: 'Greater Elixir of Rejuvenation',
    rank: 'A',
    cost: 12,
    hpRestore: 85,
    description: 'Deep cellular restoration potion engineered to withstand lethal dungeon trauma and boss attacks.',
    flavorText: 'Crafted by Master Alchemists of top guilds to preserve lives during Red Gate incursions.',
    image: 'https://images.unsplash.com/photo-1513553404607-988bf2703777?auto=format&fit=crop&w=800&q=80',
    requiredTier: 'paid',
  },
  {
    id: 'potion_monarch',
    name: 'Monarch Shadow Phial',
    rank: 'S',
    cost: 20,
    hpRestore: 150,
    description: 'Transcendental recovery tonic. Instantly regenerates vitality back to full maximum capacity.',
    flavorText: 'Infused with the undying regenerative resonance of sovereign monarch essence.',
    image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80',
    requiredTier: 'paid',
  },
];

export interface RedemptionRecord {
  id: string;
  name: string;
  cost: number;
  hpRestore: number;
  at: string;
}

export type VerificationType = 'quest' | 'study' | 'boss';

export interface TruthLogRecord {
  id: string;
  type: VerificationType;
  targetId?: string;
  targetTitle: string;
  targetCategory?: string;
  stat?: StatKey;
  rank?: HunterRank;
  verifiedAt: string; // ISO date string

  // Truth form inputs
  proofSummary: string; // Detailed description of what was completed
  keyInsight?: string; // Key takeaway / concept learned / tactical revelation
  metricValue?: string; // e.g. "50 pushups", "35 minutes", "250 lines of code"
  deliverableUrl?: string; // GitHub, Docs, Figma, Loom link
  proofImageUrl?: string; // Base64 or URL screenshot/photo proof
  exertionRating: 1 | 2 | 3 | 4 | 5; // Perceived effort level (1: Light to 5: Limit Break)
  honestyOathAccepted: boolean;

  // System evaluation
  xpEarned: number;
  goldEarned: number;
  integrityScore: number; // e.g. 95-100%
  systemAppraisal?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  authProvider: 'email' | 'google' | 'guest';
  termsAccepted?: boolean;
  termsAcceptedAt?: string;
  tier: UserTier;
  isGodMode?: boolean;
  godModeUnlockedAt?: string | null;
  licenseKey?: string | null;
  paidUnlockedAt?: string | null;
  trialStartedAt?: string;
  trialExpiresAt?: string;
  jobTitle: string;
  workSchool?: string;
  currentLearning?: string;
  targetSkills?: string[];
  skillsCycleStartedAt?: string; // ISO date for 30-day skill cycle
  currentSkillIndex?: number; // 0, 1, 2 for 30-day phases
  completedSkillCycles?: Array<{ completedAt: string; skills: string[]; durationDays: number }>;
  skills?: string;
  primaryGoal?: string;
  level: number;
  xp: number;
  xpMax: number;
  gold: number;
  difficulty: HunterRank;
  hp: {
    current: number;
    max: number;
  };
  bestStreak: number;
  loginStreak: number;
  lastCheckInDate: string | null; // e.g. "Sun Aug 23 2026"
  totalCheckIns: number;
  stats: StatMap;
  bossBattles: BossBattle[];
  routine: RoutineItem[];
  habits: Habit[];
  quests: Quest[];
  questsDate: string | null;
  taskTemplates: Array<{
    id: string;
    title: string;
    stat: StatKey;
    diff: 'Easy' | 'Medium' | 'Hard';
    xp: number;
  }>;
  doubleXpCharges: number;
  alarms: AlarmItem[];
  learnWatched: Record<string, boolean>;
  settings: {
    instantPunishment: boolean;
    graceBuffer: boolean;
  };
  punishments: string[];
  punishmentLog: Array<{ date: string; text: string }>;
  redemptions: RedemptionRecord[];
  shopItems: ShopItem[];
  consumables?: Record<string, number>; // Potions stock, e.g. { potion_minor: 3, potion_standard: 1 }
  lastVisitDate: string | null;
  questsCompletedTotal: number;
  weekendShopDiscount?: number; // e.g. 35, 20, 10 percent discount for the shop
  weekendRankTitle?: string;
  weekendBonusClaimedAt?: string | null;
  weeklyScore?: number;
  guildId?: string | null;
  guildRole?: 'Master' | 'Officer' | 'Member';
  guildWarContribution?: number;
  antiCheatVerified?: boolean;
  isEmailVerified?: boolean;
  googleVerified?: boolean;
  verificationMethod?: 'code' | 'google' | 'guest';
  verifiedAt?: string;
  dailyMiniBossDefeatedDate?: string | null;
  totalMiniBossesDefeated?: number;
  lastMonthlyEvaluation?: string | null;
  monthlyDemotionHistory?: Array<{
    date: string;
    fromRank: HunterRank;
    toRank: HunterRank;
    penaltyApplied: boolean;
    reason: string;
  }>;
  truthLogs?: TruthLogRecord[];
  isOwner?: boolean;
  role?: 'owner' | 'admin' | 'user' | string;
  createdAt: string;
}

export interface GuildMember {
  id: string;
  name: string;
  rank: HunterRank;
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

export interface GuildBulletinPost {
  id: string;
  authorId: string;
  authorName: string;
  role: string;
  text: string;
  timestamp: string;
  category: 'tactical' | 'motivation' | 'announcement';
}

export interface GuildMessage {
  id: string;
  guildId: string;
  authorId: string;
  authorName: string;
  authorRank: HunterRank;
  authorRole: 'Master' | 'Officer' | 'Member';
  authorAvatar?: string;
  country?: string;
  flag?: string;
  content: string;
  type: 'strategy' | 'victory_celebration' | 'general' | 'war_briefing';
  strategyTarget?: string; // e.g. "Gate Raid", "5:00 AM Awakening Strike", "War Point Surge", "Daily Streak Defense"
  celebrationData?: {
    achievementTitle?: string;
    xpGained?: number;
    streak?: number;
    bossDefeated?: string;
    tier?: string;
  };
  reactions?: Record<string, number>; // e.g. { '🔥': 4, '⚔️': 6, '👑': 3, '⚡': 5 }
  pinned?: boolean;
  createdAt: string;
  formattedTime?: string;
}

export interface Guild {
  id: string;
  name: string;
  tag: string; // e.g. "NEXUS", "TITAN", "APEX", "VALOR"
  emblem: string;
  sigilUrl?: string;
  bannerUrl?: string;
  sigilConfig?: {
    prompt?: string;
    icon?: string;
    frame?: string;
    primaryColor?: string;
    secondaryColor?: string;
    motto?: string;
  };
  description: string;
  focus: string;
  minRank: HunterRank;
  level: number;
  xp: number;
  xpMax: number;
  totalGuildXp: number; // Total guild-wide accumulated experience points across all members
  weeklyGuildXp: number; // Experience points accumulated by members this week
  avgMemberXp?: number; // Average accumulated XP per member
  globalRank?: number; // Global rank on the XP leaderboard
  rankTier?: string; // e.g. "Apex Sovereign", "Diamond Vanguard", "Gold Legion"
  xpToNextRank?: number; // XP needed to overtake the next guild
  topContributor?: {
    name: string;
    totalXp: number;
    role: string;
    flag?: string;
  };
  members: GuildMember[];
  memberCount: number;
  maxMembers: number;
  treasuryGold: number;
  warScore: number;
  warWins: number;
  warLosses: number;
  isPrivate?: boolean;
  bulletin?: GuildBulletinPost[];
  perks: {
    expBuffPct: number;
    goldBuffPct: number;
    shopDiscountPct: number;
  };
  createdBy: string;
  createdAt: string;
}

export interface GuildWarMatchup {
  id: string;
  seasonName: string;
  cycle: 1 | 2; // 1 = Mid-Month (1st-15th), 2 = End-Month (16th-30th/31st)
  cycleLabel: string;
  status: 'active' | 'completed';
  startsAt: string;
  endsAt: string;
  daysRemaining: number;
  guild1: {
    id: string;
    name: string;
    tag: string;
    score: number;
    emblem: string;
    level: number;
    membersActive: number;
  };
  guild2: {
    id: string;
    name: string;
    tag: string;
    score: number;
    emblem: string;
    level: number;
    membersActive: number;
  };
  raidBoss: {
    name: string;
    title: string;
    hpMax: number;
    hpCurrent: number;
    image: string;
    weakness: string;
  };
  frontlines: {
    disciplineScore1: number;
    disciplineScore2: number;
    bossDamage1: number;
    bossDamage2: number;
    tacticalScore1: number;
    tacticalScore2: number;
  };
  rewards: {
    winnerGold: number;
    winnerDoubleXp: number;
    winnerDiscountPct: number;
    winnerGuildXp: number;
    participantGold: number;
  };
}

export interface AntiCheatReport {
  isVerified: boolean;
  tamperCount: number;
  integrityScore: number;
  lastActionTimestamp: number;
  hourlyXpAccumulated: number;
  dailyXpAccumulated: number;
  activeRateLimit: boolean;
  statusText: string;
  auditLogs: Array<{
    id: string;
    timestamp: string;
    action: string;
    status: 'VERIFIED' | 'FLAGGED' | 'BLOCKED';
    detail: string;
  }>;
}

export interface LeaderboardHunter {
  id: string;
  name: string;
  alias: string;
  country: string;
  countryFlag: string;
  level: number;
  rank: HunterRank;
  weeklyScore: number;
  totalXp: number;
  streak: number;
  guild: string;
  guildTag?: string;
  sigilUrl?: string;
  bannerUrl?: string;
  avatar?: string;
  learningFocus: string;
  bonusTitle?: string;
  shopDiscount?: number;
  antiCheatVerified?: boolean;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: UserProfile;
  requiresVerification?: boolean;
  email?: string;
  codePreview?: string;
  expiresAt?: string;
  devCodePreview?: string;
}

// Rank & Level Progression
export const RANK_ORDER: HunterRank[] = ['E', 'D', 'C', 'B', 'A', 'S'];

export function getRankIndex(rank: HunterRank): number {
  const idx = RANK_ORDER.indexOf(rank);
  return idx >= 0 ? idx : 0;
}

export function isRankUnlocked(userRank: HunterRank, requiredRank: HunterRank): boolean {
  return getRankIndex(userRank) >= getRankIndex(requiredRank);
}

export function getRankFloorLevel(rank: HunterRank): number {
  switch (rank) {
    case 'S':
      return 50;
    case 'A':
      return 40;
    case 'B':
      return 30;
    case 'C':
      return 20;
    case 'D':
      return 10;
    case 'E':
    default:
      return 1;
  }
}

export function getDemotedRank(currentRank: HunterRank): { newRank: HunterRank; isLowest: boolean } {
  const currentIndex = getRankIndex(currentRank);
  if (currentIndex <= 0) {
    return { newRank: 'E', isLowest: true };
  }
  return { newRank: RANK_ORDER[currentIndex - 1], isLowest: false };
}

export function getRankFromLevel(level: number): HunterRank {
  if (level >= 50) return 'S';
  if (level >= 40) return 'A';
  if (level >= 30) return 'B';
  if (level >= 20) return 'C';
  if (level >= 10) return 'D';
  return 'E';
}

export function getRankDetails(rank: HunterRank) {
  switch (rank) {
    case 'S':
      return {
        title: 'Shadow Monarch / Supreme Hunter',
        badgeColor: 'from-amber-400 via-orange-500 to-rose-600',
        textColor: 'text-amber-400',
        borderColor: 'border-amber-400',
        shadowColor: 'shadow-amber-500/50',
        minLevel: 50,
        perk: '+50% Gold Multiplier & Monarch Aura',
      };
    case 'A':
      return {
        title: 'National Defender Hunter',
        badgeColor: 'from-rose-500 via-purple-600 to-indigo-600',
        textColor: 'text-rose-400',
        borderColor: 'border-rose-500',
        shadowColor: 'shadow-rose-500/40',
        minLevel: 40,
        perk: '+35% Gold Multiplier & Elite Rank Quests',
      };
    case 'B':
      return {
        title: 'Raid Master Hunter',
        badgeColor: 'from-purple-500 to-indigo-600',
        textColor: 'text-purple-400',
        borderColor: 'border-purple-500',
        shadowColor: 'shadow-purple-500/40',
        minLevel: 30,
        perk: '+25% Gold Multiplier & Advanced Raid Access',
      };
    case 'C':
      return {
        title: 'Veteran Elite Hunter',
        badgeColor: 'from-blue-500 to-cyan-500',
        textColor: 'text-cyan-400',
        borderColor: 'border-cyan-500',
        shadowColor: 'shadow-cyan-500/40',
        minLevel: 20,
        perk: '+15% Gold Multiplier & Dungeon Key Master',
      };
    case 'D':
      return {
        title: 'Awakened Combatant',
        badgeColor: 'from-emerald-500 to-teal-600',
        textColor: 'text-emerald-400',
        borderColor: 'border-emerald-500',
        shadowColor: 'shadow-emerald-500/40',
        minLevel: 10,
        perk: '+10% Gold Multiplier & Enhanced Vitality',
      };
    case 'E':
    default:
      return {
        title: 'Novice Hunter',
        badgeColor: 'from-slate-600 to-slate-800',
        textColor: 'text-slate-300',
        borderColor: 'border-slate-700',
        shadowColor: 'shadow-slate-700/30',
        minLevel: 1,
        perk: 'Basic Hunter Gateway Access',
      };
  }
}

// Helpers
export function isPaidUser(user?: UserProfile | null): boolean {
  if (!user) return false;
  if (user.isOwner) return true;
  const userEmail = user.email ? user.email.toLowerCase().trim() : '';
  if (userEmail === 'darth.thechnologies2@gmail.com' || userEmail === 'lord.plageius2@gmail.com') return true;
  return user.tier === 'paid' || user.tier === 'pro';
}

export function isFreeUser(user?: UserProfile | null): boolean {
  return !isPaidUser(user);
}

// Backward compatibility alias
export const isUserTrial = isFreeUser;

export function canAccessBossBattles(user?: UserProfile | null): boolean {
  return isPaidUser(user);
}

export function canAccessLeaderboard(user?: UserProfile | null): boolean {
  return isPaidUser(user);
}

export function canAccessShopItem(user: UserProfile | null, item: ShopItem): boolean {
  if (!user) return false;
  if (isPaidUser(user)) return true;
  // Free version limits to Rank D and C items only
  return item.rank === 'D' || item.rank === 'C';
}

// License Key Integrity & Management Types
export interface LicenseKeyRecord {
  key: string;
  signature?: string;
  batchId: string;
  createdAt: string;
  createdBy: string;
  status: 'active' | 'redeemed' | 'revoked';
  redeemedBy?: string;
  redeemedAt?: string;
  revokedAt?: string;
  revokedReason?: string;
  notes?: string;
}

export interface LicenseSecurityLog {
  id: string;
  timestamp: string;
  ip: string;
  email: string;
  action: 'activation_attempt' | 'activation_success' | 'activation_blocked' | 'key_revoked' | 'tamper_detected';
  attemptedKey?: string;
  reason?: string;
  severity: 'info' | 'warning' | 'critical';
}
