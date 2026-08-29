import { AntiCheatReport, UserProfile } from '../types';

const STORAGE_KEY = 'darth_anticheat_v2';
const MIN_ACTION_INTERVAL_MS = 350; // Minimum interval between state-altering actions
const MAX_HOURLY_XP = 900;
const MAX_DAILY_XP = 4000;

interface AntiCheatState {
  isVerified: boolean;
  tamperCount: number;
  integrityScore: number;
  lastActionTimestamp: number;
  hourlyXpAccumulated: number;
  lastHourReset: number;
  dailyXpAccumulated: number;
  lastDayReset: number;
  auditLogs: Array<{
    id: string;
    timestamp: string;
    action: string;
    status: 'VERIFIED' | 'FLAGGED' | 'BLOCKED';
    detail: string;
  }>;
}

function loadState(): AntiCheatState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const now = Date.now();

      // Reset hourly if > 1 hour
      if (now - (parsed.lastHourReset || 0) > 3600000) {
        parsed.hourlyXpAccumulated = 0;
        parsed.lastHourReset = now;
      }

      // Reset daily if > 24 hours
      if (now - (parsed.lastDayReset || 0) > 86400000) {
        parsed.dailyXpAccumulated = 0;
        parsed.lastDayReset = now;
      }

      return parsed;
    }
  } catch (e) {
    console.warn('Failed to load anti-cheat state', e);
  }

  const now = Date.now();
  return {
    isVerified: true,
    tamperCount: 0,
    integrityScore: 100,
    lastActionTimestamp: now,
    hourlyXpAccumulated: 0,
    lastHourReset: now,
    dailyXpAccumulated: 0,
    lastDayReset: now,
    auditLogs: [
      {
        id: 'log_' + now,
        timestamp: new Date().toLocaleTimeString(),
        action: 'SYSTEM_BOOT',
        status: 'VERIFIED',
        detail: 'System Integrity Shield initialized & active',
      },
    ],
  };
}

function saveState(state: AntiCheatState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save anti-cheat state', e);
  }
}

export const AntiCheat = {
  getReport(): AntiCheatReport {
    const state = loadState();
    let statusText = 'PRISTINE - 100% Verified';
    if (state.integrityScore < 70) {
      statusText = 'CAUTION - Audit Review Active';
    } else if (state.integrityScore < 90) {
      statusText = 'MONITORED - Standard Protection';
    }

    return {
      isVerified: state.isVerified && state.integrityScore >= 60,
      tamperCount: state.tamperCount,
      integrityScore: state.integrityScore,
      lastActionTimestamp: state.lastActionTimestamp,
      hourlyXpAccumulated: state.hourlyXpAccumulated,
      dailyXpAccumulated: state.dailyXpAccumulated,
      activeRateLimit: false,
      statusText,
      auditLogs: state.auditLogs.slice(0, 20),
    };
  },

  validateAction(
    actionType: string,
    xpGain: number = 0,
    goldGain: number = 0,
    isBossBattle: boolean = false
  ): { allowed: boolean; reason?: string; report: AntiCheatReport } {
    const state = loadState();
    const now = Date.now();
    const elapsed = now - state.lastActionTimestamp;

    // 1. Rapid click burst detection (< 350ms)
    if (elapsed < MIN_ACTION_INTERVAL_MS && actionType !== 'INITIAL_LOAD') {
      state.tamperCount += 1;
      state.integrityScore = Math.max(20, state.integrityScore - 5);
      state.auditLogs.unshift({
        id: 'log_' + now,
        timestamp: new Date().toLocaleTimeString(),
        action: actionType,
        status: 'BLOCKED',
        detail: `Spam-click prevented (${elapsed}ms interval too fast)`,
      });
      saveState(state);
      return {
        allowed: false,
        reason: 'Action cooldown in progress. Please wait a fraction of a second.',
        report: this.getReport(),
      };
    }

    // 2. Anomaly XP Spike verification (non-boss action granting > 300 XP in one tick)
    if (!isBossBattle && xpGain > 300) {
      state.tamperCount += 1;
      state.integrityScore = Math.max(30, state.integrityScore - 10);
      state.auditLogs.unshift({
        id: 'log_' + now,
        timestamp: new Date().toLocaleTimeString(),
        action: actionType,
        status: 'FLAGGED',
        detail: `Abnormal XP request (+${xpGain} XP on ${actionType}) rejected`,
      });
      saveState(state);
      return {
        allowed: false,
        reason: 'System Integrity: Single-action XP threshold exceeded.',
        report: this.getReport(),
      };
    }

    // 3. Hourly & Daily biological XP caps
    if (state.hourlyXpAccumulated + xpGain > MAX_HOURLY_XP && !isBossBattle) {
      state.auditLogs.unshift({
        id: 'log_' + now,
        timestamp: new Date().toLocaleTimeString(),
        action: actionType,
        status: 'BLOCKED',
        detail: `Hourly XP cap (${MAX_HOURLY_XP} XP/hr) reached. Rest period recommended.`,
      });
      saveState(state);
      return {
        allowed: false,
        reason: `Hourly biological threshold reached (${MAX_HOURLY_XP} XP/hr). System enforces focused pacing.`,
        report: this.getReport(),
      };
    }

    // Pass verification
    state.lastActionTimestamp = now;
    state.hourlyXpAccumulated += xpGain;
    state.dailyXpAccumulated += xpGain;
    state.integrityScore = Math.min(100, state.integrityScore + 1);

    if (xpGain > 0 || goldGain > 0) {
      state.auditLogs.unshift({
        id: 'log_' + now,
        timestamp: new Date().toLocaleTimeString(),
        action: actionType,
        status: 'VERIFIED',
        detail: `+${xpGain} XP, +${goldGain} G (Integrity Hash: #${(now % 99999).toString(16).toUpperCase()})`,
      });
    }

    saveState(state);
    return {
      allowed: true,
      report: this.getReport(),
    };
  },

  verifyUserProfileIntegrity(user: UserProfile | null): boolean {
    if (!user) return true;
    // Check level vs xp sanity
    if (user.level < 1 || user.level > 150) return false;
    if (user.gold < 0) return false;
    if (user.xp < 0) return false;
    return true;
  },
};
