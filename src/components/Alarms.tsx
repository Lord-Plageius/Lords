import React, { useState, useEffect } from 'react';
import { Bell, Plus, Trash2, Clock, Volume2, Play } from 'lucide-react';
import { UserProfile, AlarmItem } from '../types';
import { sound } from '../utils/soundEffects';

interface AlarmsProps {
  user: UserProfile | null;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
}

export const Alarms: React.FC<AlarmsProps> = ({ user, onUpdateUser }) => {
  const [time, setTime] = useState('06:00');
  const [label, setLabel] = useState('Morning Awakening');
  const [isTestingAudio, setIsTestingAudio] = useState(false);

  // Monitor active alarms to trigger audio alert when time matches
  useEffect(() => {
    const checkAlarms = () => {
      const now = new Date();
      const currentH = String(now.getHours()).padStart(2, '0');
      const currentM = String(now.getMinutes()).padStart(2, '0');
      const currentTimeStr = `${currentH}:${currentM}`;

      const matched = (user?.alarms || []).find((a) => a.time === currentTimeStr && a.enabled !== false);
      if (matched && now.getSeconds() < 10) {
        sound.play('alarmAlert');
      }
    };

    const interval = setInterval(checkAlarms, 10000);
    return () => clearInterval(interval);
  }, [user?.alarms]);

  const handleTestChime = () => {
    setIsTestingAudio(true);
    sound.play('alarmAlert');
    setTimeout(() => {
      setIsTestingAudio(false);
    }, 1200);
  };

  const handleAddAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !time) return;

    sound.play('uiClick');

    const newAlarm: AlarmItem = {
      id: 'alarm_' + Date.now(),
      time,
      label: label.trim() || 'Scheduled Reminder',
      enabled: true,
    };

    onUpdateUser({
      alarms: [...(user.alarms || []), newAlarm],
    });
    setLabel('');
  };

  const handleDeleteAlarm = (id: string) => {
    if (!user) return;
    onUpdateUser({
      alarms: (user.alarms || []).filter((a) => a.id !== id),
    });
  };

  // Find next alarm
  const alarms = user?.alarms || [];
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  let nextAlarm: AlarmItem | null = null;
  let minDiff = Infinity;

  alarms.forEach((a) => {
    const [h, m] = a.time.split(':').map(Number);
    let diff = h * 60 + m - currentMinutes;
    if (diff < 0) diff += 1440;
    if (diff < minDiff) {
      minDiff = diff;
      nextAlarm = a;
    }
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-yellow-950/60 border border-yellow-500/50 flex items-center justify-center text-yellow-400 sigil-glow">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-white">System Alarms</h2>
            <p className="text-xs text-[#9088ab]">
              Visual and in-app audio chimes keeping your daily hunter schedule sharp.
            </p>
          </div>
        </div>

        <button
          onClick={handleTestChime}
          className={`py-2 px-3.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 transition-all ${
            isTestingAudio
              ? 'bg-yellow-500/30 border-yellow-400 text-yellow-300 scale-95 shadow-md shadow-yellow-500/20'
              : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:text-white hover:border-yellow-500/40'
          }`}
        >
          <Volume2 className={`w-4 h-4 ${isTestingAudio ? 'text-yellow-400 animate-pulse' : 'text-yellow-500'}`} />
          <span>{isTestingAudio ? 'Sounding Alert...' : 'Test Alarm Sound'}</span>
        </button>
      </div>

      {/* Next Alarm Banner */}
      <div className="system-panel gold p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-yellow-400 uppercase tracking-widest block">
              UPCOMING SYSTEM ALERT
            </span>
            <div className="font-mono text-lg font-bold text-white mt-0.5">
              {nextAlarm ? `${nextAlarm.time} — ${nextAlarm.label}` : 'No alarms currently scheduled'}
            </div>
          </div>
        </div>
      </div>

      {/* Alarms Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {alarms.map((alarm) => (
          <div
            key={alarm.id}
            className="system-panel p-4 flex items-center justify-between transition-all hover:border-yellow-500/40"
          >
            <div>
              <span className="font-mono text-xl font-bold text-white tracking-wider">
                {alarm.time}
              </span>
              <p className="text-xs text-[#9088ab] mt-0.5">{alarm.label}</p>
            </div>

            <button
              onClick={() => handleDeleteAlarm(alarm.id)}
              className="p-2 text-[#655d84] hover:text-red-400 text-xs"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Add Alarm Form */}
      <div className="system-panel p-5">
        <span className="system-tag text-xs">Configure New Alarm</span>
        <form onSubmit={handleAddAlarm} className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2">
          <input
            type="time"
            required
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="bg-[#0d0a1a] border border-[#2c2352] focus:border-yellow-500 rounded px-3 py-2 text-xs text-white font-mono"
          />
          <input
            type="text"
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Alarm label (e.g. Focus block start)"
            className="bg-[#0d0a1a] border border-[#2c2352] focus:border-yellow-500 rounded px-3 py-2 text-xs text-white placeholder-[#655d84]"
          />
          <button
            type="submit"
            className="py-2 px-4 rounded bg-yellow-500 hover:bg-yellow-400 text-gray-950 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Set Alarm</span>
          </button>
        </form>
      </div>
    </div>
  );
};
