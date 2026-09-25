import { UserProfile } from '../types';
import { api } from './api';

const CACHED_USER_KEY = 'darth_cached_user';
const OFFLINE_QUEUE_KEY = 'darth_offline_sync_queue';
const LAST_SYNCED_KEY = 'darth_last_synced_at';

export interface SyncState {
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  lastSyncedAt: string | null;
  lastError: string | null;
}

type SyncListener = (state: SyncState) => void;

class SyncService {
  private listeners: Set<SyncListener> = new Set();
  private isSyncing = false;
  private lastError: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.notify();
        this.syncPending();
      });

      window.addEventListener('offline', () => {
        this.notify();
      });

      // Periodic check every 30 seconds if online and queue has items
      setInterval(() => {
        if (this.isOnline() && this.getPendingCount() > 0 && !this.isSyncing) {
          this.syncPending();
        }
      }, 30000);
    }
  }

  public isOnline(): boolean {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  public getState(): SyncState {
    return {
      isOnline: this.isOnline(),
      isSyncing: this.isSyncing,
      pendingCount: this.getPendingCount(),
      lastSyncedAt: this.getLastSyncedAt(),
      lastError: this.lastError,
    };
  }

  public subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const state = this.getState();
    this.listeners.forEach((l) => {
      try {
        l(state);
      } catch (err) {
        console.error('Sync listener error:', err);
      }
    });
  }

  // ================= CACHE MANAGEMENT =================
  public getCachedUser(): UserProfile | null {
    try {
      const data = localStorage.getItem(CACHED_USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  public setCachedUser(user: UserProfile): void {
    try {
      localStorage.setItem(CACHED_USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.warn('Failed to cache user profile locally', e);
    }
  }

  public clearCachedUser(): void {
    localStorage.removeItem(CACHED_USER_KEY);
    localStorage.removeItem(OFFLINE_QUEUE_KEY);
    localStorage.removeItem(LAST_SYNCED_KEY);
    this.notify();
  }

  public getLastSyncedAt(): string | null {
    return localStorage.getItem(LAST_SYNCED_KEY);
  }

  public setLastSyncedAt(timestamp: string = new Date().toISOString()): void {
    localStorage.setItem(LAST_SYNCED_KEY, timestamp);
    this.notify();
  }

  // ================= QUEUE MANAGEMENT =================
  public getPendingQueue(): Partial<UserProfile>[] {
    try {
      const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  public getPendingCount(): number {
    return this.getPendingQueue().length;
  }

  public enqueueUpdate(update: Partial<UserProfile>): void {
    try {
      const queue = this.getPendingQueue();
      queue.push(update);
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
      this.notify();
    } catch (e) {
      console.warn('Failed to enqueue offline update', e);
    }
  }

  public clearQueue(): void {
    localStorage.removeItem(OFFLINE_QUEUE_KEY);
    this.notify();
  }

  // Merges an array of partial updates into one consolidated payload
  public consolidateQueue(queue: Partial<UserProfile>[]): Partial<UserProfile> {
    const merged: Partial<UserProfile> = {};
    for (const item of queue) {
      Object.assign(merged, item);
    }
    return merged;
  }

  // ================= SYNC EXECUTION =================
  /**
   * Syncs pending offline updates to the server.
   * If currentUser is supplied, any unsynced fields in memory are also guaranteed synced.
   */
  public async syncPending(currentUser?: UserProfile | null): Promise<{
    success: boolean;
    syncedCount: number;
    user?: UserProfile;
    error?: string;
  }> {
    if (this.isSyncing) {
      return { success: false, syncedCount: 0, error: 'Sync already in progress' };
    }

    const token = api.getToken();
    if (!token) {
      // Guest or not logged in yet; changes remain safe in local cache
      return { success: true, syncedCount: 0 };
    }

    if (!this.isOnline()) {
      return { success: false, syncedCount: 0, error: 'Cannot sync while offline' };
    }

    this.isSyncing = true;
    this.lastError = null;
    this.notify();

    try {
      const queue = this.getPendingQueue();
      const cached = currentUser || this.getCachedUser();

      // Consolidate queue
      let payload: Partial<UserProfile> = this.consolidateQueue(queue);

      // If there are no queued items but user provided, verify with cloud
      if (queue.length === 0) {
        if (cached) {
          // Perform lightweight sync/health-check
          const res = await api.syncUser({
            xp: cached.xp,
            gold: cached.gold,
            level: cached.level,
            hp: cached.hp,
            loginStreak: cached.loginStreak,
            totalCheckIns: cached.totalCheckIns,
            lastVisitDate: cached.lastVisitDate,
          });

          if (res.success && res.user) {
            this.setCachedUser(res.user);
            this.setLastSyncedAt();
            this.isSyncing = false;
            this.notify();
            return { success: true, syncedCount: 0, user: res.user };
          }
        }

        this.isSyncing = false;
        this.notify();
        return { success: true, syncedCount: 0 };
      }

      // If we have pending changes, ensure vital progression keys from cached are included
      if (cached) {
        payload = {
          ...payload,
          level: payload.level ?? cached.level,
          xp: payload.xp ?? cached.xp,
          gold: payload.gold ?? cached.gold,
          hp: payload.hp ?? cached.hp,
          difficulty: payload.difficulty ?? cached.difficulty,
          stats: payload.stats ?? cached.stats,
          routine: payload.routine ?? cached.routine,
          habits: payload.habits ?? cached.habits,
          quests: payload.quests ?? cached.quests,
          bossBattles: payload.bossBattles ?? cached.bossBattles,
          consumables: payload.consumables ?? cached.consumables,
          shopItems: payload.shopItems ?? cached.shopItems,
          loginStreak: payload.loginStreak ?? cached.loginStreak,
          bestStreak: payload.bestStreak ?? cached.bestStreak,
          totalCheckIns: payload.totalCheckIns ?? cached.totalCheckIns,
          lastCheckInDate: payload.lastCheckInDate ?? cached.lastCheckInDate,
          lastVisitDate: payload.lastVisitDate ?? cached.lastVisitDate,
        };
      }

      const res = await api.syncUser(payload);
      if (res.success && res.user) {
        const syncedCount = queue.length;
        this.clearQueue();
        this.setCachedUser(res.user);
        this.setLastSyncedAt();
        this.lastError = null;
        this.isSyncing = false;
        this.notify();
        return { success: true, syncedCount, user: res.user };
      } else {
        throw new Error((res as any).message || 'Server rejected sync payload');
      }
    } catch (err: any) {
      console.warn('Sync pending failed:', err);
      this.lastError = err?.message || 'Network request failed';
      this.isSyncing = false;
      this.notify();
      return { success: false, syncedCount: 0, error: this.lastError };
    }
  }

  /**
   * Helper to dispatch an update: updates local cache, pushes to queue if offline or network error.
   */
  public async dispatchUpdate(
    updates: Partial<UserProfile>,
    currentUser: UserProfile,
    onStateUpdated: (user: UserProfile) => void
  ): Promise<{ user: UserProfile; syncedNow: boolean }> {
    // 1. Calculate new user state locally immediately
    const updatedUser: UserProfile = {
      ...currentUser,
      ...updates,
    };

    // 2. Persist locally right away for zero latency and offline persistence
    this.setCachedUser(updatedUser);
    onStateUpdated(updatedUser);

    // 3. If offline, enqueue and return immediately
    if (!this.isOnline()) {
      this.enqueueUpdate(updates);
      return { user: updatedUser, syncedNow: false };
    }

    // 4. If online, attempt immediate sync
    try {
      const res = await api.syncUser(updates);
      if (res.success && res.user) {
        this.setCachedUser(res.user);
        this.setLastSyncedAt();
        onStateUpdated(res.user);
        return { user: res.user, syncedNow: true };
      } else {
        // Server returned failure; queue to retry
        this.enqueueUpdate(updates);
        return { user: updatedUser, syncedNow: false };
      }
    } catch (e) {
      // Network error occurred; gracefully enqueue
      this.enqueueUpdate(updates);
      return { user: updatedUser, syncedNow: false };
    }
  }
}

export const syncService = new SyncService();
