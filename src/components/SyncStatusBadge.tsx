import React, { useState, useEffect } from 'react';
import { syncService, SyncState } from '../services/syncService';
import { UserProfile } from '../types';
import { Cloud, CloudCheck, CloudOff, RefreshCw, X, ShieldCheck, Database, Check } from 'lucide-react';

interface SyncStatusBadgeProps {
  user: UserProfile | null;
  onUserRefreshed?: (user: UserProfile) => void;
  className?: string;
  variant?: 'badge' | 'button' | 'compact';
}

export const SyncStatusBadge: React.FC<SyncStatusBadgeProps> = ({
  user,
  onUserRefreshed,
  className = '',
  variant = 'badge',
}) => {
  const [state, setState] = useState<SyncState>(syncService.getState());
  const [modalOpen, setModalOpen] = useState(false);
  const [syncSuccessToast, setSyncSuccessToast] = useState(false);

  useEffect(() => {
    return syncService.subscribe((s) => setState(s));
  }, []);

  const handleManualSync = async () => {
    const result = await syncService.syncPending(user);
    if (result.success) {
      if (result.user && onUserRefreshed) {
        onUserRefreshed(result.user);
      }
      setSyncSuccessToast(true);
      setTimeout(() => setSyncSuccessToast(false), 2500);
    }
  };

  const formatLastSync = (iso: string | null) => {
    if (!iso) return 'Never synced';
    try {
      const date = new Date(iso);
      const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
      if (diffSec < 15) return 'Just now';
      if (diffSec < 60) return `${diffSec}s ago`;
      const diffMin = Math.floor(diffSec / 60);
      if (diffMin < 60) return `${diffMin}m ago`;
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Unknown';
    }
  };

  const getStatusText = () => {
    if (state.isSyncing) return 'Syncing...';
    if (!state.isOnline) return state.pendingCount > 0 ? `Offline (${state.pendingCount})` : 'Offline';
    if (state.pendingCount > 0) return `${state.pendingCount} Pending`;
    return 'Synced';
  };

  return (
    <>
      <button
        onClick={() => setModalOpen(true)}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium transition-all ${
          !state.isOnline
            ? 'bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
            : state.pendingCount > 0
            ? 'bg-indigo-500/15 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/25'
            : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
        } ${className}`}
        title="Hunter Cloud & Offline Storage Synchronization"
      >
        {state.isSyncing ? (
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
        ) : !state.isOnline ? (
          <CloudOff className="w-3.5 h-3.5 text-amber-400" />
        ) : state.pendingCount > 0 ? (
          <Cloud className="w-3.5 h-3.5 text-indigo-400" />
        ) : (
          <CloudCheck className="w-3.5 h-3.5 text-emerald-400" />
        )}
        <span className="hidden xs:inline">{getStatusText()}</span>
      </button>

      {/* Sync Status & Manual Control Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl text-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-indigo-400" />
                <h3 className="font-display font-bold text-white text-base tracking-wide">
                  Hunter Sync & Offline Matrix
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-md transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              {/* Connection Status Card */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-xs text-slate-400 font-mono uppercase">Network State</span>
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      state.isOnline ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]'
                    }`}
                  />
                  <span className={`text-xs font-mono font-bold ${state.isOnline ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {state.isOnline ? 'Online (Monarch Connected)' : 'Offline (Local Shadow Protocol)'}
                  </span>
                </div>
              </div>

              {/* Queue Status Card */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-xs text-slate-400 font-mono uppercase">Unsynced Local Actions</span>
                <span className="text-xs font-mono font-bold text-indigo-300">
                  {state.pendingCount} update{state.pendingCount === 1 ? '' : 's'} queued
                </span>
              </div>

              {/* Last Synced */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-xs text-slate-400 font-mono uppercase">Last Cloud Sync</span>
                <span className="text-xs font-mono text-slate-300">
                  {formatLastSync(state.lastSyncedAt)}
                </span>
              </div>

              {/* Offline Protection Explanation */}
              <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-slate-300 leading-relaxed space-y-1.5">
                <div className="flex items-center gap-1.5 text-indigo-300 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" />
                  Offline Hunting Protection Active
                </div>
                <p className="text-[11px] text-slate-400">
                  You can complete quests, track habits, finish routines, fight bosses, and level up without an internet connection. All stats persist securely in your browser/PWA and sync cleanly when reconnected.
                </p>
              </div>

              {state.lastError && (
                <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/30 text-xs text-rose-300">
                  Sync notice: {state.lastError}
                </div>
              )}

              {syncSuccessToast && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-300 animate-in fade-in">
                  <Check className="w-4 h-4 text-emerald-400" />
                  All hunter stats have been synced to Monarch Cloud!
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex gap-2">
                <button
                  onClick={handleManualSync}
                  disabled={state.isSyncing || !state.isOnline}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold text-xs transition-all shadow-lg shadow-indigo-600/30"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${state.isSyncing ? 'animate-spin' : ''}`} />
                  <span>{state.isSyncing ? 'Synchronizing...' : 'Sync Stats Now'}</span>
                </button>
                <button
                  onClick={() => setModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
