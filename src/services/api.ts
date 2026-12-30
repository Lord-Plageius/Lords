import { UserProfile, AuthResponse, LicenseKeyRecord, LicenseSecurityLog } from '../types';

const TOKEN_KEY = 'darth_auth_token';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const apiUrl = (path: string) => `${API_BASE_URL}${path}`;

export const api = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  setToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token);
  },

  removeToken() {
    localStorage.removeItem(TOKEN_KEY);
  },

  getHeaders(): HeadersInit {
    const token = this.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  },

  async register(email: string, password: string, name?: string, termsAccepted: boolean = true): Promise<AuthResponse> {
    const res = await fetch(apiUrl('/api/auth/register'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name, termsAccepted }),
    });
    const data = await res.json();
    if (data.token) this.setToken(data.token);
    return data;
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await fetch(apiUrl('/api/auth/login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (data.token) this.setToken(data.token);
    return data;
  },

  async sendVerificationCode(email: string, type: 'login' | 'register', password?: string, name?: string): Promise<AuthResponse> {
    const res = await fetch(apiUrl('/api/auth/send-code'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, type, password, name }),
    });
    return res.json();
  },

  async verifyCode(email: string, code: string, type?: 'login' | 'register'): Promise<AuthResponse> {
    const res = await fetch(apiUrl('/api/auth/verify-code'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code, type }),
    });
    const data = await res.json();
    if (data.token) this.setToken(data.token);
    return data;
  },

  async googleAuth(email: string, name?: string, avatar?: string, verified: boolean = true, termsAccepted: boolean = true): Promise<AuthResponse> {
    const res = await fetch(apiUrl('/api/auth/google'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name, avatar, verified, termsAccepted }),
    });
    const data = await res.json();
    if (data.token) this.setToken(data.token);
    return data;
  },

  async guestLogin(): Promise<AuthResponse> {
    const res = await fetch(apiUrl('/api/auth/guest'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await res.json();
    if (data.token) this.setToken(data.token);
    return data;
  },

  async getMe(): Promise<{ success: boolean; user?: UserProfile; message?: string }> {
    const res = await fetch(apiUrl('/api/auth/me'), {
      headers: this.getHeaders(),
    });
    return res.json();
  },

  async logout(): Promise<void> {
    try {
      await fetch(apiUrl('/api/auth/logout'), {
        method: 'POST',
        headers: this.getHeaders(),
      });
    } catch (e) {
      console.error('Logout failed on server', e);
    } finally {
      this.removeToken();
    }
  },

  async syncUser(updates: Partial<UserProfile>): Promise<{ success: boolean; user?: UserProfile }> {
    const res = await fetch(apiUrl('/api/user/sync'), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(updates),
    });
    return res.json();
  },

  // Activate Paid License Key (Unlocked by contacting 0181267642 / lord.plageius2@gmail.com and paying Ksh 400)
  async activateLicense(activationCode: string): Promise<{
    success: boolean;
    message?: string;
    user?: UserProfile;
    licenseKey?: string;
    locked?: boolean;
    remainingAttempts?: number;
    retryAfterSeconds?: number;
  }> {
    const res = await fetch(apiUrl('/api/license/activate'), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ activationCode }),
    });
    return res.json();
  },

  async getLeaderboard(): Promise<{
    success: boolean;
    hunters: any[];
    userPlacement: number;
    userWeeklyScore: number;
    weekendResetMs: number;
    weekendResetIso: string;
    topBonuses: any[];
  }> {
    const res = await fetch(apiUrl('/api/leaderboard'), {
      headers: this.getHeaders(),
    });
    return res.json();
  },

  async claimWeekendBonus(): Promise<{
    success: boolean;
    message?: string;
    placement?: number;
    user?: UserProfile;
  }> {
    const res = await fetch(apiUrl('/api/leaderboard/claim-weekend-reward'), {
      method: 'POST',
      headers: this.getHeaders(),
    });
    return res.json();
  },

  // Guilds & Clubs
  async getGuilds(): Promise<{
    success: boolean;
    guilds: any[];
    userGuild?: any;
    userGuildRole?: string;
  }> {
    const res = await fetch(apiUrl('/api/guilds'), {
      headers: this.getHeaders(),
    });
    return res.json();
  },

  async createGuild(payload: {
    name: string;
    tag: string;
    emblem: string;
    sigilUrl?: string;
    bannerUrl?: string;
    sigilConfig?: any;
    description: string;
    focus: string;
    minRank: string;
    isPrivate?: boolean;
  }): Promise<{
    success: boolean;
    message?: string;
    guild?: any;
    user?: UserProfile;
  }> {
    const res = await fetch(apiUrl('/api/guilds/create'), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async joinGuild(guildId: string): Promise<{
    success: boolean;
    message?: string;
    guild?: any;
    user?: UserProfile;
  }> {
    const res = await fetch(apiUrl('/api/guilds/join'), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ guildId }),
    });
    return res.json();
  },

  async leaveGuild(): Promise<{
    success: boolean;
    message?: string;
    user?: UserProfile;
  }> {
    const res = await fetch(apiUrl('/api/guilds/leave'), {
      method: 'POST',
      headers: this.getHeaders(),
    });
    return res.json();
  },

  async postGuildBulletin(guildId: string, text: string, category: string): Promise<{
    success: boolean;
    message?: string;
    bulletin?: any[];
  }> {
    const res = await fetch(apiUrl('/api/guilds/bulletin'), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ guildId, text, category }),
    });
    return res.json();
  },

  async contributeGuildXp(amount: number, reason?: string): Promise<{
    success: boolean;
    message?: string;
    guild?: any;
    totalGuildXp?: number;
    userContribution?: number;
    user?: UserProfile;
  }> {
    const res = await fetch(apiUrl('/api/guilds/contribute-xp'), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ amount, reason }),
    });
    return res.json();
  },

  // Bi-Monthly Guild Wars
  async getGuildWar(): Promise<{
    success: boolean;
    war: any;
    userContribution: number;
  }> {
    const res = await fetch(apiUrl('/api/guilds/war'), {
      headers: this.getHeaders(),
    });
    return res.json();
  },

  async contributeGuildWar(amount: number, actionType: string): Promise<{
    success: boolean;
    message?: string;
    userContribution?: number;
    user?: UserProfile;
  }> {
    const res = await fetch(apiUrl('/api/guilds/war/contribute'), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ amount, actionType }),
    });
    return res.json();
  },

  async claimGuildWarReward(): Promise<{
    success: boolean;
    message?: string;
    user?: UserProfile;
  }> {
    const res = await fetch(apiUrl('/api/guilds/war/claim-reward'), {
      method: 'POST',
      headers: this.getHeaders(),
    });
    return res.json();
  },

  // Guild Sigil & Banner AI Generation
  async generateGuildSigil(data: {
    prompt?: string;
    guildName?: string;
    guildTag?: string;
    icon?: string;
    frame?: string;
    primaryColor?: string;
    secondaryColor?: string;
    accentColor?: string;
    texture?: string;
    motto?: string;
  }): Promise<{
    success: boolean;
    sigilUrl: string;
    bannerUrl: string;
    promptEnhanced?: string;
    message?: string;
  }> {
    const res = await fetch(apiUrl('/api/guilds/generate-sigil'), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Guild Real-Time Strategy & Victory Messaging System
  async getGuildMessages(guildId: string): Promise<{
    success: boolean;
    messages?: any[];
    message?: string;
  }> {
    const res = await fetch(apiUrl(`/api/guilds/${guildId}/messages`), {
      headers: this.getHeaders(),
    });
    return res.json();
  },

  async sendGuildMessage(
    guildId: string,
    payload: {
      content: string;
      type?: 'strategy' | 'victory_celebration' | 'general' | 'war_briefing';
      strategyTarget?: string;
      celebrationData?: {
        achievementTitle?: string;
        xpGained?: number;
        streak?: number;
        bossDefeated?: string;
        tier?: string;
      };
    }
  ): Promise<{
    success: boolean;
    message?: string;
    chatMessage?: any;
    messages?: any[];
  }> {
    const res = await fetch(apiUrl(`/api/guilds/${guildId}/messages`), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async reactToGuildMessage(
    guildId: string,
    messageId: string,
    emoji: string
  ): Promise<{
    success: boolean;
    reactions?: Record<string, number>;
    message?: string;
  }> {
    const res = await fetch(apiUrl(`/api/guilds/${guildId}/messages/${messageId}/react`), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ emoji }),
    });
    return res.json();
  },

  async togglePinGuildMessage(
    guildId: string,
    messageId: string
  ): Promise<{
    success: boolean;
    pinned?: boolean;
    message?: string;
  }> {
    const res = await fetch(apiUrl(`/api/guilds/${guildId}/messages/${messageId}/pin`), {
      method: 'POST',
      headers: this.getHeaders(),
    });
    return res.json();
  },

  // ================= ADMIN & OWNER COMMANDS =================
  async getAdminKeys(): Promise<{
    success: boolean;
    totalKeys: number;
    activeCount?: number;
    redeemedCount?: number;
    revokedCount?: number;
    keys: string[];
    allKeyRecords?: LicenseKeyRecord[];
    securityAuditLogs?: LicenseSecurityLog[];
    sellableBatchPriceKes: number;
    ownerEmail: string;
  }> {
    const res = await fetch(apiUrl('/api/admin/keys'), {
      headers: this.getHeaders(),
    });
    return res.json();
  },

  async generateAdminKey(customKey?: string, quantity = 1): Promise<{
    success: boolean;
    message: string;
    keys: string[];
  }> {
    const res = await fetch(apiUrl('/api/admin/generate-key'), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ customKey, quantity }),
    });
    return res.json();
  },

  async revokeKey(key: string, reason?: string): Promise<{
    success: boolean;
    message: string;
    record?: LicenseKeyRecord;
  }> {
    const res = await fetch(apiUrl('/api/admin/revoke-key'), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ key, reason }),
    });
    return res.json();
  },

  async clearLockout(target?: string): Promise<{
    success: boolean;
    message: string;
  }> {
    const res = await fetch(apiUrl('/api/admin/clear-lockout'), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ target }),
    });
    return res.json();
  },

  async activateGodMode(code?: string): Promise<{
    success: boolean;
    message: string;
    requiresPayment?: boolean;
    price?: number;
    currency?: string;
    phoneNumber?: string;
    user?: any;
  }> {
    const res = await fetch(apiUrl('/api/god-mode/activate'), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ code }),
    });
    return res.json();
  },

  async generateGodModeKeys(quantity = 5): Promise<{
    success: boolean;
    message: string;
    keys: string[];
  }> {
    const res = await fetch(apiUrl('/api/admin/generate-god-keys'), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ quantity }),
    });
    return res.json();
  },

  async grantVipToUser(targetEmail: string): Promise<{
    success: boolean;
    message: string;
    user?: any;
  }> {
    const res = await fetch(apiUrl('/api/admin/grant-vip'), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ targetEmail }),
    });
    return res.json();
  },

  async getAdminUsers(): Promise<{
    success: boolean;
    totalUsers: number;
    users: any[];
  }> {
    const res = await fetch(apiUrl('/api/admin/users'), {
      headers: this.getHeaders(),
    });
    return res.json();
  },

  async getGoogleVerificationStatus(): Promise<{
    success: boolean;
    data: any;
  }> {
    const res = await fetch(apiUrl('/api/google/verification-status'));
    return res.json();
  },

  async uploadGoogleCompliance(submissionNotes?: string): Promise<{
    success: boolean;
    message: string;
    referenceId: string;
    data: any;
  }> {
    const res = await fetch(apiUrl('/api/google/upload-compliance'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionNotes }),
    });
    return res.json();
  },
};



