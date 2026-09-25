import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, Smartphone, X, Check } from 'lucide-react';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'full' | 'subtle';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'compact',
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [installing, setInstalling] = useState(false);

  // If already running as standalone PWA, do not show install CTA
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    setInstalling(true);
    try {
      await install();
    } finally {
      setInstalling(false);
    }
  };

  // Chromium / Android / Desktop flow
  if (isInstallable) {
    if (variant === 'subtle') {
      return (
        <button
          onClick={handleInstallClick}
          disabled={installing}
          className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-semibold rounded bg-indigo-950/60 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-900/60 hover:text-white transition-all shadow-sm shadow-indigo-950/50 ${className}`}
          title="Install DARTH SYSTEM as a native progressive web application"
        >
          <Download className="w-3.5 h-3.5 text-indigo-400" />
          <span>{installing ? 'Installing...' : 'Install App'}</span>
        </button>
      );
    }

    if (variant === 'full') {
      return (
        <button
          onClick={handleInstallClick}
          disabled={installing}
          className={`flex items-center justify-center gap-2 w-full px-4 py-3 text-sm font-semibold rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-purple-500 transition-all ${className}`}
        >
          <Download className="w-4 h-4" />
          <span>{installing ? 'Installing Application...' : 'Install DARTH // SYSTEM (Offline PWA)'}</span>
        </button>
      );
    }

    return (
      <button
        onClick={handleInstallClick}
        disabled={installing}
        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-indigo-600/20 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-600/40 hover:text-white transition-all ${className}`}
      >
        <Download className="w-3.5 h-3.5 text-indigo-400" />
        <span>{installing ? 'Installing...' : 'Install App'}</span>
      </button>
    );
  }

  // iOS Safari flow (WebKit beforeinstallprompt is not supported)
  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-semibold rounded bg-slate-800/80 border border-slate-700 text-slate-300 hover:bg-slate-700/80 hover:text-white transition ${className}`}
          title="Install on iOS Safari"
        >
          <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
          <span>Install PWA</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="w-full max-w-sm rounded-xl bg-slate-900 border border-indigo-500/40 p-5 shadow-2xl text-slate-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2 font-display font-bold text-white text-base">
                  <Smartphone className="w-5 h-5 text-indigo-400" />
                  Install on iPhone / iPad
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="text-slate-400 hover:text-white p-1 rounded-md"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-300">
                <div className="flex items-start gap-2.5 bg-slate-800/50 p-2.5 rounded-lg border border-slate-700/50">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-indigo-600/30 text-indigo-400 font-mono font-bold text-[10px] shrink-0 mt-0.5">
                    1
                  </span>
                  <div>
                    Tap the <strong>Share</strong> button (
                    <span className="text-indigo-400">square with up arrow</span>) in your Safari toolbar at the bottom.
                  </div>
                </div>

                <div className="flex items-start gap-2.5 bg-slate-800/50 p-2.5 rounded-lg border border-slate-700/50">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-indigo-600/30 text-indigo-400 font-mono font-bold text-[10px] shrink-0 mt-0.5">
                    2
                  </span>
                  <div>
                    Scroll down in the action sheet and tap <strong>"Add to Home Screen"</strong>.
                  </div>
                </div>

                <div className="flex items-start gap-2.5 bg-slate-800/50 p-2.5 rounded-lg border border-slate-700/50">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/30 text-emerald-400 font-mono font-bold text-[10px] shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </span>
                  <div>
                    Tap <strong>"Add"</strong> in the top right. DARTH SYSTEM is now ready for offline hunting!
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-lg bg-indigo-600 hover:bg-indigo-500 py-2.5 text-xs font-semibold text-white transition-all shadow-md shadow-indigo-600/30"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
