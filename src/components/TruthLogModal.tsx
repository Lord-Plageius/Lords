import React, { useState } from 'react';
import {
  ShieldCheck,
  Award,
  Coins,
  X,
  Sparkles,
  Calendar,
  Flame,
  Link as LinkIcon,
  Activity,
  CheckCircle2,
  BookOpen,
  Swords,
  Search,
  Filter,
  Eye,
  Trash2,
} from 'lucide-react';
import { UserProfile, TruthLogRecord, VerificationType, StatKey } from '../types';

interface TruthLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
  onUpdateUser?: (updates: Partial<UserProfile>) => void;
}

const STATS_MAP: Record<StatKey, { label: string; icon: string }> = {
  attack: { label: 'Attack', icon: '💪' },
  intelligence: { label: 'Intelligence', icon: '🧠' },
  willpower: { label: 'Willpower', icon: '🔥' },
  charisma: { label: 'Charisma', icon: '✨' },
  balance: { label: 'Balance', icon: '🌙' },
};

export const TruthLogModal: React.FC<TruthLogModalProps> = ({
  isOpen,
  onClose,
  user,
  onUpdateUser,
}) => {
  const [filterType, setFilterType] = useState<VerificationType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  if (!isOpen) return null;

  const logs = user?.truthLogs || [];

  const filteredLogs = logs.filter((log) => {
    if (filterType !== 'all' && log.type !== filterType) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      log.targetTitle.toLowerCase().includes(q) ||
      log.proofSummary.toLowerCase().includes(q) ||
      (log.keyInsight && log.keyInsight.toLowerCase().includes(q)) ||
      (log.metricValue && log.metricValue.toLowerCase().includes(q))
    );
  });

  const totalVerified = logs.length;
  const questCount = logs.filter((l) => l.type === 'quest').length;
  const studyCount = logs.filter((l) => l.type === 'study').length;
  const bossCount = logs.filter((l) => l.type === 'boss').length;
  const totalXpEarned = logs.reduce((acc, l) => acc + (l.xpEarned || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-3xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border-2 border-indigo-500/40 rounded-2xl shadow-2xl shadow-indigo-950/60 overflow-hidden text-white flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 px-5 py-4 border-b border-indigo-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-indigo-400 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-500/30">
                  HUNTER ARCHIVE
                </span>
                <span className="text-[11px] font-mono text-amber-400 font-bold">
                  {totalVerified} Verified Feats
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-white tracking-wide">
                Truth Verification Codex & Evidence Log
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-slate-950 border-b border-slate-800/80 text-xs font-mono">
          <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between">
            <span className="text-slate-400">Quests</span>
            <span className="font-bold text-indigo-400">{questCount}</span>
          </div>
          <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between">
            <span className="text-slate-400">Study Sessions</span>
            <span className="font-bold text-emerald-400">{studyCount}</span>
          </div>
          <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between">
            <span className="text-slate-400">Boss Vanquished</span>
            <span className="font-bold text-rose-400">{bossCount}</span>
          </div>
          <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between">
            <span className="text-slate-400">Verified XP</span>
            <span className="font-bold text-amber-400">+{totalXpEarned}</span>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="p-4 bg-slate-900/40 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search verified proof records..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            {(['all', 'quest', 'study', 'boss'] as const).map((type) => {
              const isSelected = filterType === type;
              return (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold capitalize transition-all border ${
                    isSelected
                      ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {type === 'all' ? 'All Proofs' : type}
                </button>
              );
            })}
          </div>
        </div>

        {/* Log List */}
        <div className="p-5 space-y-3.5 overflow-y-auto flex-1 scrollbar-thin">
          {filteredLogs.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <ShieldCheck className="w-12 h-12 text-slate-600 mx-auto" />
              <div className="text-sm font-bold text-slate-400">No Verified Truth Records Found</div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Complete quests, study sessions, or boss battles and seal your form of truth to log verified real-world proof.
              </p>
            </div>
          ) : (
            filteredLogs.map((log) => {
              const dateStr = new Date(log.verifiedAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={log.id}
                  className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/90 hover:border-indigo-500/40 transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-900 pb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${
                          log.type === 'quest'
                            ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
                            : log.type === 'study'
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                            : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                        }`}
                      >
                        {log.type}
                      </span>
                      <h4 className="text-xs font-bold text-white truncate">{log.targetTitle}</h4>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400 shrink-0">
                      <span className="flex items-center gap-1 text-amber-400 font-bold">
                        <Award className="w-3 h-3 text-indigo-400" /> +{log.xpEarned} XP
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-amber-400">
                        <Coins className="w-3 h-3" /> +{log.goldEarned} G
                      </span>
                      <span>•</span>
                      <span className="text-slate-500">{dateStr}</span>
                    </div>
                  </div>

                  {/* Summary */}
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/60">
                    {log.proofSummary}
                  </p>

                  {/* Metrics & Insight */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {log.metricValue && (
                      <span className="px-2 py-1 rounded bg-slate-900 text-slate-300 font-mono flex items-center gap-1 border border-slate-800">
                        <Activity className="w-3 h-3 text-amber-400" /> {log.metricValue}
                      </span>
                    )}

                    {log.keyInsight && (
                      <span className="px-2 py-1 rounded bg-slate-900 text-indigo-300 flex items-center gap-1 border border-slate-800">
                        <Sparkles className="w-3 h-3 text-emerald-400" /> {log.keyInsight}
                      </span>
                    )}

                    {log.exertionRating && (
                      <span className="px-2 py-1 rounded bg-amber-950/40 text-amber-300 font-mono flex items-center gap-1 border border-amber-500/20">
                        <Flame className="w-3 h-3 text-rose-400" /> Exertion: {log.exertionRating}★
                      </span>
                    )}

                    {log.integrityScore && (
                      <span className="px-2 py-1 rounded bg-emerald-950/40 text-emerald-300 font-mono flex items-center gap-1 border border-emerald-500/20 ml-auto">
                        <ShieldCheck className="w-3 h-3 text-emerald-400" /> {log.integrityScore}% Integrity
                      </span>
                    )}
                  </div>

                  {/* Artifacts: Images & Links */}
                  {(log.proofImageUrl || log.deliverableUrl) && (
                    <div className="flex items-center gap-3 pt-1 border-t border-slate-900">
                      {log.proofImageUrl && (
                        <button
                          onClick={() => setPreviewImage(log.proofImageUrl || null)}
                          className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-mono"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Photo Proof</span>
                        </button>
                      )}

                      {log.deliverableUrl && (
                        <a
                          href={log.deliverableUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-mono truncate max-w-xs"
                        >
                          <LinkIcon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{log.deliverableUrl}</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>All verified entries are permanently sealed in the Hunter Database.</span>
          <button
            onClick={onClose}
            className="py-1.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-mono"
          >
            Close Codex
          </button>
        </div>

        {/* Full Image Preview Modal */}
        {previewImage && (
          <div
            onClick={() => setPreviewImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md"
          >
            <div className="relative max-w-2xl max-h-[85vh] bg-slate-900 rounded-xl overflow-hidden border border-slate-700">
              <button
                onClick={() => setPreviewImage(null)}
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-950/80 text-white hover:bg-slate-950"
              >
                <X className="w-5 h-5" />
              </button>
              <img src={previewImage} alt="Verified Proof Artifact" className="max-w-full max-h-[80vh] object-contain" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
