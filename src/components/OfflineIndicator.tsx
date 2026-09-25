import React, { useState, useEffect } from 'react';
import { syncService, SyncState } from '../services/syncService';
import { WifiOff, RefreshCw, CheckCircle2, ShieldAlert } from 'lucide-react';

interface OfflineIndicatorProps {
  onSyncTriggered?: () => void;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ onSyncTriggered }) => {
  const [syncState, setSyncState] = useState<SyncState>(syncService.getState());
  const [justReconnected, setJustReconnected] = useState(false);

  useEffect(() => {
    let wasOffline = !syncService.isOnline();

    const unsubscribe = syncService.subscribe((state) => {
      setSyncState(state);
      if (wasOffline && state.isOnline) {
        setJustReconnected(true);
        setTimeout(() => setJustReconnected(false), 4000);
      }
      wasOffline = !state.isOnline;
    });

    return () => unsubscribe();
  }, []);

  const handleManualSync = async () => {
    await syncService.syncPending();
    if (onSyncTriggered) onSyncTriggered();
  };

  // If online and nothing just happened, don't show the intrusive banner
  if (syncState.isOnline && !justReconnected) {
    return null;
  }

  // Reconnection banner
  if (syncState.isOnline && justReconnected) {
    return (
      <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 animate-in slide-in-from-bottom duration-300">
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-950/90 border border-emerald-500/50 shadow-2xl backdrop-blur-md text-white">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 animate-pulse" />
            <div>
              <p className="text-xs font-bold text-emerald-300 tracking-wide font-mono uppercase">
                Connection Restored
              </p>
              <p className="text-[11px] text-slate-300">
                {syncState.isSyncing
                  ? 'Synchronizing queued stats with Monarch Cloud...'
                  : 'Hunter database is fully synchronized!'}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Offline banner
  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 animate-in slide-in-from-bottom duration-300">
      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-900/95 border border-amber-500/60 shadow-2xl backdrop-blur-md text-white shadow-amber-950/40">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative shrink-0">
            <WifiOff className="w-5 h-5 text-amber-400" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold font-mono tracking-wider text-amber-400 uppercase">
                Shadow Mode (Offline)
              </span>
              {syncState.pendingCount > 0 && (
                <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  {syncState.pendingCount} queued
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-300 truncate">
              Hunting stats saved locally. Will sync upon reconnection.
            </p>
          </div>
        </div>

        <button
          onClick={handleManualSync}
          disabled={syncState.isSyncing}
          className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300 hover:text-amber-200 text-xs font-semibold transition-all disabled:opacity-50"
          title="Attempt to sync stats now"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncState.isSyncing ? 'animate-spin' : ''}`} />
          <span>{syncState.isSyncing ? 'Syncing...' : 'Sync'}</span>
        </button>
      </div>
    </div>
  );
};
