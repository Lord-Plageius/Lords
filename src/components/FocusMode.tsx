import React, { useState, useEffect, useRef } from 'react';
import { Clock, Play, Pause, RotateCcw, Volume2, Sparkles, CheckCircle2, ShieldCheck, Calendar } from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile, TruthLogRecord } from '../types';
import { sound } from '../utils/soundEffects';
import { TruthVerificationModal } from './TruthVerificationModal';
import { TruthLogModal } from './TruthLogModal';
import { calendarService } from '../services/workspace';
import { getGoogleAccessToken, signInWithGoogleWorkspace } from '../services/googleAuth';

interface FocusModeProps {
  user: UserProfile | null;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
}

export const FocusMode: React.FC<FocusModeProps> = ({ user, onUpdateUser }) => {
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [truthLogModalOpen, setTruthLogModalOpen] = useState(false);
  const [calNotice, setCalNotice] = useState<string | null>(null);
  const totalTime = mode === 'focus' ? 25 * 60 : 5 * 60;

  const handleScheduleCalBlock = async () => {
    try {
      let token = await getGoogleAccessToken();
      if (!token) {
        const res = await signInWithGoogleWorkspace();
        if (!res) return;
      }
      await calendarService.scheduleFocusSession(25, '25-Min Deep Focus Interval');
      sound.play('checkIn');
      setCalNotice('Focus block scheduled in your Google Calendar!');
      setTimeout(() => setCalNotice(null), 4000);
    } catch (err: any) {
      alert(`Calendar schedule failed: ${err.message}`);
    }
  };

  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning, mode]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    sound.play('pomodoroBell');
    confetti({
      particleCount: 70,
      spread: 70,
      origin: { y: 0.6 },
    });

    if (mode === 'focus') {
      // Trigger Truth Verification for completed 25m Focus Block
      setIsVerifying(true);
    } else {
      setMode('focus');
      setTimeLeft(25 * 60);
    }
  };

  const handleVerifiedFocus = (
    truthRecord: TruthLogRecord,
    finalRewards: { xp: number; gold: number }
  ) => {
    if (user) {
      const xpGain = finalRewards.xp;
      const goldGain = finalRewards.gold;

      const updatedStats = { ...user.stats };
      if (updatedStats.willpower) {
        const st = updatedStats.willpower;
        let newStatXp = st.xp + xpGain;
        let newStatLevel = st.level;
        while (newStatXp >= st.xpMax) {
          newStatXp -= st.xpMax;
          newStatLevel += 1;
        }
        updatedStats.willpower = { ...st, xp: newStatXp, level: newStatLevel };
      }

      let newXp = user.xp + xpGain;
      let newLevel = user.level;
      while (newXp >= user.xpMax) {
        newXp -= user.xpMax;
        newLevel += 1;
      }

      const updatedTruthLogs = [truthRecord, ...(user.truthLogs || [])];

      onUpdateUser({
        xp: newXp,
        level: newLevel,
        gold: user.gold + goldGain,
        stats: updatedStats,
        truthLogs: updatedTruthLogs,
        hp: { ...user.hp, current: Math.max(5, user.hp.current - 2) },
      });
    }

    setIsVerifying(false);
    setMode('break');
    setTimeLeft(5 * 60);
  };

  const handleStart = () => {
    sound.play('uiClick');
    setIsRunning(true);
  };
  const handlePause = () => {
    sound.play('uiClick');
    setIsRunning(false);
  };
  const handleReset = () => {
    sound.play('uiClick');
    setIsRunning(false);
    setTimeLeft(mode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progressPct = ((totalTime - timeLeft) / totalTime) * 360;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-purple-950/60 border border-purple-500/50 flex items-center justify-center text-purple-400 sigil-glow">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Focus & Deliberate Study Chamber</h2>
            <p className="text-xs text-[#9088ab]">
              25 minutes of deep focus, 5 minutes of rest. Completing an interval requires sealing your form of truth.
            </p>
          </div>
        </div>

        <button
          onClick={() => setTruthLogModalOpen(true)}
          className="py-2 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-indigo-300 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-all self-start sm:self-auto"
        >
          <ShieldCheck className="w-4 h-4 text-indigo-400" />
          <span>Truth Codex ({user?.truthLogs?.length || 0})</span>
        </button>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timer Panel */}
        <div className="system-panel p-8 text-center flex flex-col items-center justify-center">
          <div className="relative w-56 h-56 rounded-full flex items-center justify-center mb-6">
            {/* Conic Ring */}
            <div
              className="absolute inset-0 rounded-full transition-all duration-500"
              style={{
                background: `conic-gradient(#8b5cf6 ${progressPct}deg, #1a1433 0deg)`,
                boxShadow: '0 0 24px rgba(139, 92, 246, 0.25)',
              }}
            />
            {/* Inner Hollow */}
            <div className="absolute inset-3 rounded-full bg-[#140f26] border border-[#2c2352] flex flex-col items-center justify-center z-10">
              <span className="font-mono text-3xl sm:text-4xl font-bold text-white tracking-wider">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#f0b429] mt-1">
                {mode === 'focus' ? 'Focus Interval' : 'Short Break'}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {!isRunning ? (
              <button
                onClick={handleStart}
                className="py-2.5 px-6 rounded-xl bg-purple-600 hover:bg-purple-500 active:bg-purple-700 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-purple-950/60"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Start Focus</span>
              </button>
            ) : (
              <button
                onClick={handlePause}
                className="py-2.5 px-6 rounded-xl bg-yellow-500 hover:bg-yellow-400 text-gray-950 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg"
              >
                <Pause className="w-4 h-4 fill-gray-950" />
                <span>Pause</span>
              </button>
            )}

            <button
              onClick={handleScheduleCalBlock}
              className="py-2.5 px-4 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors"
              title="Schedule 25-min Focus Block in Google Calendar"
            >
              <Calendar className="w-4 h-4 text-indigo-400" />
              <span>Sync to Google Cal</span>
            </button>

            <button
              onClick={handleReset}
              className="p-2.5 rounded-xl bg-[#0d0a1a] border border-[#2c2352] text-[#9088ab] hover:text-white"
              title="Reset"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {calNotice && (
            <div className="p-2.5 rounded-lg bg-indigo-500/15 border border-indigo-500/40 text-indigo-200 text-xs font-mono text-center animate-fadein">
              {calNotice}
            </div>
          )}
        </div>

        {/* Ambient Embed */}
        <div className="system-panel p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-purple-400" />
            <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Ambient Focus Beats
            </h3>
          </div>
          <p className="text-xs text-[#9088ab]">
            Immersive background sound to keep mental distraction near zero.
          </p>

          <div className="rounded-lg overflow-hidden border border-[#2c2352] mt-2">
            <iframe
              height="352"
              src="https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator&theme=0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className="w-full border-0"
            />
          </div>
        </div>
      </div>

      {/* Form of Truth Verification Modal for Focus Interval */}
      {isVerifying && (
        <TruthVerificationModal
          isOpen={isVerifying}
          onClose={() => setIsVerifying(false)}
          user={user}
          target={{
            id: 'focus_' + Date.now(),
            type: 'study',
            title: `25-Min Deep Focus & Study Chamber`,
            category: 'Deep Work Protocol',
            stat: 'willpower',
            baseXp: 25,
            baseGold: 6,
            loreOrObjective: '25 minutes of deep focus interval completed. Provide form of truth verification to seal rewards.',
          }}
          onVerified={handleVerifiedFocus}
        />
      )}

      {/* Truth Codex Archive Modal */}
      <TruthLogModal
        isOpen={truthLogModalOpen}
        onClose={() => setTruthLogModalOpen(false)}
        user={user}
        onUpdateUser={onUpdateUser}
      />
    </div>
  );
};
