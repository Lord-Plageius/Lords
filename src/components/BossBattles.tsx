import React, { useState } from 'react';
import { Swords, Lock, ShieldAlert, Sparkles, Plus, Trash2, Trophy, ArrowRight, Zap, Skull, Flame, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile, BossBattle, StatKey, TruthLogRecord, canAccessBossBattles, APP_CONTACT } from '../types';
import { ART_ASSETS } from '../data/artAssets';
import { sound } from '../utils/soundEffects';
import { TruthVerificationModal } from './TruthVerificationModal';
import { TruthLogModal } from './TruthLogModal';

interface BossBattlesProps {
  user: UserProfile | null;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
  onOpenUpgradeModal: (reason?: string) => void;
}

const STATS_MAP: Record<StatKey, { label: string; icon: string }> = {
  attack: { label: 'Attack', icon: '💪' },
  intelligence: { label: 'Intelligence', icon: '🧠' },
  willpower: { label: 'Willpower', icon: '🔥' },
  charisma: { label: 'Charisma', icon: '✨' },
  balance: { label: 'Balance', icon: '🌙' },
};

function getBossArtwork(boss: BossBattle): string {
  if (boss.image) return boss.image;
  const lower = boss.title.toLowerCase();
  if (lower.includes('dragon') || lower.includes('kamish') || lower.includes('fire') || lower.includes('wyrm')) {
    return ART_ASSETS.bosses.shadowDragon;
  }
  if (lower.includes('baran') || lower.includes('demon') || lower.includes('king') || lower.includes('lord')) {
    return ART_ASSETS.bosses.demonKing;
  }
  if (lower.includes('beru') || lower.includes('ant') || lower.includes('monarch') || lower.includes('beast')) {
    return ART_ASSETS.bosses.beru;
  }
  if (lower.includes('frost') || lower.includes('ice') || lower.includes('winter') || lower.includes('cold')) {
    return ART_ASSETS.bosses.frostMonarch;
  }
  return ART_ASSETS.bosses.igris;
}

const DEFAULT_BOSS_PRESETS: Partial<BossBattle>[] = [
  {
    id: 'boss_preset_igris',
    title: 'Red-Blood Commander: Igris',
    description: 'A 60-day trial of relentless focus and disciplined physical training.',
    stats: ['willpower', 'attack'],
    xp: 600,
    gold: 120,
    status: 'open',
    image: ART_ASSETS.bosses.igris,
    lore: 'Master of royal blade swordsmanship who guards the throne room of the System.',
  },
  {
    id: 'boss_preset_dragon',
    title: 'Shadow Wyrm Kamish: Calamity Raid',
    description: 'Complete and ship a major portfolio-grade full stack capstone project.',
    stats: ['intelligence', 'willpower', 'attack'],
    xp: 1200,
    gold: 240,
    status: 'open',
    image: ART_ASSETS.bosses.shadowDragon,
    lore: 'Humankinds greatest catastrophe, radiating draconic wrath across the dungeon skies.',
  },
];

export const BossBattles: React.FC<BossBattlesProps> = ({
  user,
  onUpdateUser,
  onOpenUpgradeModal,
}) => {
  const isPro = canAccessBossBattles(user);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newXp, setNewXp] = useState('600');
  const [selectedStats, setSelectedStats] = useState<StatKey[]>(['willpower', 'intelligence']);
  const [artChoice, setArtChoice] = useState<string>('igris');
  const [verificationBoss, setVerificationBoss] = useState<BossBattle | null>(null);
  const [truthLogModalOpen, setTruthLogModalOpen] = useState(false);

  const toggleStat = (stat: StatKey) => {
    if (selectedStats.includes(stat)) {
      if (selectedStats.length > 1) {
        setSelectedStats(selectedStats.filter((s) => s !== stat));
      }
    } else {
      setSelectedStats([...selectedStats, stat]);
    }
  };

  const handleAddBoss = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTitle.trim()) return;
    const xpVal = parseInt(newXp) || 300;
    const goldVal = Math.max(1, Math.round(xpVal / 5));
    const selectedArt = (ART_ASSETS.bosses as any)[artChoice] || ART_ASSETS.bosses.igris;

    sound.play('bossSlash');

    const newBoss: BossBattle = {
      id: 'boss_' + Date.now(),
      title: newTitle.trim(),
      description: newDesc.trim() || undefined,
      stats: selectedStats,
      xp: xpVal,
      gold: goldVal,
      status: 'open',
      createdAt: new Date().toISOString(),
      image: selectedArt,
    };

    const updatedBosses = [...(user.bossBattles || []), newBoss];
    onUpdateUser({ bossBattles: updatedBosses });
    setNewTitle('');
    setNewDesc('');
    setNewXp('600');
  };

  // Open Form of Truth verification modal for Boss Raid Victory
  const handleDefeatBoss = (boss: BossBattle) => {
    if (!user) return;
    sound.play('uiClick');
    setVerificationBoss(boss);
  };

  const handleVerifiedBoss = (
    truthRecord: TruthLogRecord,
    finalRewards: { xp: number; gold: number }
  ) => {
    if (!user || !verificationBoss) return;
    const boss = verificationBoss;

    const updatedBosses = (user.bossBattles || []).map((b) =>
      b.id === boss.id ? { ...b, status: 'done' as const } : b
    );

    // Distribute XP across stats
    const updatedStats = { ...user.stats };
    boss.stats.forEach((st) => {
      const current = updatedStats[st] || { level: 1, xp: 0, xpMax: 100 };
      let newXp = current.xp + finalRewards.xp;
      let newLevel = current.level;
      while (newXp >= current.xpMax) {
        newXp -= current.xpMax;
        newLevel += 1;
      }
      updatedStats[st] = { ...current, xp: newXp, level: newLevel };
    });

    // Overall XP & Gold
    let newOverallXp = user.xp + finalRewards.xp;
    let newOverallLevel = user.level;
    while (newOverallXp >= user.xpMax) {
      newOverallXp -= user.xpMax;
      newOverallLevel += 1;
    }

    const updatedTruthLogs = [truthRecord, ...(user.truthLogs || [])];

    onUpdateUser({
      bossBattles: updatedBosses,
      xp: newOverallXp,
      level: newOverallLevel,
      gold: user.gold + finalRewards.gold,
      stats: updatedStats,
      truthLogs: updatedTruthLogs,
      hp: {
        ...user.hp,
        current: Math.max(10, user.hp.current - 15),
      },
    });

    setVerificationBoss(null);
  };

  const handleDeleteBoss = (id: string) => {
    if (!user) return;
    const updatedBosses = (user.bossBattles || []).filter((b) => b.id !== id);
    onUpdateUser({ bossBattles: updatedBosses });
  };

  const handleSeedPresets = () => {
    if (!user) return;
    const current = user.bossBattles || [];
    const presetsToAdd = DEFAULT_BOSS_PRESETS.map((p, i) => ({
      ...p,
      id: 'boss_preset_' + Date.now() + '_' + i,
      createdAt: new Date().toISOString(),
    })) as BossBattle[];

    onUpdateUser({ bossBattles: [...current, ...presetsToAdd] });
  };

  const bossList = user?.bossBattles || [];

  return (
    <div className="space-y-6">
      {/* Head */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0 shadow-lg shadow-rose-500/10">
            <Swords className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2.5 tracking-tight">
              Boss Battles & Calamity Raids
              {!isPro && (
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400">
                  🔒 Free Version (Paid Required)
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              The monumental, multi-month transformations — not daily grind. Multi-stat XP bounties ranging from 500 to 5000+ XP.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setTruthLogModalOpen(true)}
            className="text-xs font-mono py-2 px-3.5 rounded-xl bg-slate-900 border border-slate-800 text-rose-300 hover:text-white hover:border-rose-500/40 flex items-center gap-1.5 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-rose-400" />
            <span>Truth Codex ({user?.truthLogs?.length || 0})</span>
          </button>

          {bossList.length === 0 && (
            <button
              onClick={handleSeedPresets}
              className="text-xs font-mono py-2 px-3.5 rounded-xl bg-slate-900 border border-slate-800 text-rose-300 hover:text-white hover:border-rose-500/40 flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              <span>Load Preset Boss Encounters</span>
            </button>
          )}
        </div>
      </div>

      {/* Free Tier Lock Gate */}
      {!isPro && (
        <div className="system-panel p-6 sm:p-7 relative overflow-hidden border-rose-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/30">
          <div className="flex flex-col md:flex-row items-center justify-between gap-5">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-rose-400 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30">
                <Lock className="w-3.5 h-3.5" />
                Boss Battles Reserved for Paid Version
              </div>
              <h3 className="font-display text-xl font-bold text-white">
                Unlock High-Stakes Boss Battles & Claim Monumental XP
              </h3>
              <p className="text-xs text-slate-300 max-w-xl">
                The Free Version limits hunters from participating in monumental Boss Quests.
                Contact <strong className="text-white">{APP_CONTACT.phoneFormatted}</strong> or{' '}
                <strong className="text-white">{APP_CONTACT.email}</strong> to pay{' '}
                <strong className="text-amber-400">Ksh {APP_CONTACT.priceKes}</strong> and unlock the
                full version + get the app download sent to your email.
              </p>
            </div>

            <button
              onClick={() =>
                onOpenUpgradeModal('Unlock Paid Version (Ksh 400) to battle and defeat bosses.')
              }
              className="shrink-0 py-3 px-6 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-mono text-xs font-bold uppercase tracking-wider shadow-lg shadow-amber-950/80 flex items-center gap-2 transition-all hover:scale-105"
            >
              <Zap className="w-4 h-4 text-amber-200" />
              <span>Unlock Paid Version (Ksh {APP_CONTACT.priceKes})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Boss Battles Grid with Visual Pictures */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {bossList.length === 0 && (
          <div className="col-span-full system-panel p-10 text-center text-slate-400">
            <Trophy className="w-10 h-10 mx-auto text-slate-600 mb-3" />
            <p className="text-sm font-semibold text-white">No active boss battles yet.</p>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto mb-4">
              Summon a major milestone project or load high-rank presets below.
            </p>
            <button
              onClick={handleSeedPresets}
              className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono uppercase font-bold tracking-wider transition-colors inline-flex items-center gap-2 shadow-lg shadow-rose-950/50"
            >
              <Skull className="w-4 h-4" />
              <span>Spawn Dungeon Boss Presets</span>
            </button>
          </div>
        )}

        {bossList.map((boss) => {
          const isDefeated = boss.status === 'done';
          const artUrl = getBossArtwork(boss);

          return (
            <div
              key={boss.id}
              className={`system-panel overflow-hidden flex flex-col justify-between transition-all relative border ${
                isDefeated
                  ? 'opacity-60 border-slate-800 bg-slate-950/60'
                  : 'border-rose-500/30 hover:border-rose-500/60 bg-slate-900/90'
              }`}
            >
              {/* Boss Visual Picture Banner */}
              <div className="relative h-48 w-full overflow-hidden bg-slate-950">
                <img
                  src={artUrl}
                  alt={boss.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                {/* Top Status & Stat Badges */}
                <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 max-w-[80%]">
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-md font-bold backdrop-blur-md ${
                      isDefeated
                        ? 'bg-emerald-500/90 text-white border border-emerald-400'
                        : 'bg-rose-600/90 text-white border border-rose-400 shadow-md shadow-rose-950/50'
                    }`}
                  >
                    {isDefeated ? '✓ DEFEATED' : '⚔️ CALAMITY BOSS'}
                  </span>

                  {boss.stats?.map((st) => (
                    <span
                      key={st}
                      className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-950/80 text-slate-200 border border-slate-700 backdrop-blur-md"
                    >
                      {STATS_MAP[st]?.icon} {STATS_MAP[st]?.label}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => handleDeleteBoss(boss.id)}
                  className="absolute top-3 right-3 w-6 h-6 rounded-full bg-slate-950/80 text-slate-400 hover:text-rose-400 flex items-center justify-center text-xs transition-colors border border-slate-700"
                  title="Remove Boss"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Boss Content & Bounty */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-display font-bold text-base text-white tracking-tight leading-snug">
                    {boss.title}
                  </h4>

                  {boss.description && (
                    <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                      {boss.description}
                    </p>
                  )}

                  {boss.lore && (
                    <p className="text-[11px] text-slate-500 italic mt-1.5 border-l-2 border-rose-500/40 pl-2">
                      "{boss.lore}"
                    </p>
                  )}

                  <div className="flex items-center gap-4 mt-3.5 pt-2.5 border-t border-slate-800 text-xs font-mono">
                    <span className="text-indigo-400 font-semibold">
                      +<strong className="text-white text-sm">{boss.xp}</strong> XP Bounty
                    </span>
                    <span className="text-amber-400 font-semibold">
                      +<strong className="text-amber-300 text-sm">{boss.gold}</strong> Gold
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  {!isDefeated ? (
                    <button
                      disabled={!isPro}
                      onClick={() => {
                        if (!isPro) {
                          onOpenUpgradeModal('Unlock Paid Version (Ksh 400) to defeat Boss Battles.');
                        } else {
                          handleDefeatBoss(boss);
                        }
                      }}
                      className={`w-full py-2.5 px-3 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                        !isPro
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:border-rose-500/60'
                          : 'bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white shadow-md shadow-rose-950/60'
                      }`}
                    >
                      {!isPro ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Defeat Boss (Paid Version Required)</span>
                        </>
                      ) : (
                        <>
                          <Swords className="w-3.5 h-3.5" />
                          <span>Defeat Boss & Claim Reward</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <div className="text-center py-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 rounded-xl border border-emerald-500/30 font-bold">
                      ✓ Boss Slain & Monumental XP Claimed
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Boss Form */}
      <div className="system-panel p-5 sm:p-6 border-slate-800 bg-slate-900/70">
        <span className="system-tag text-xs">Summon Boss Milestone Quest</span>
        <p className="text-xs text-slate-400 mb-4 mt-1">
          Estimate XP honestly. 100 XP = 1 Level. A genuine 3-month project or transformation is worth 500–2500 XP.
        </p>

        <form onSubmit={handleAddBoss} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                Boss Objective / Milestone Title
              </label>
              <input
                type="text"
                required
                disabled={!isPro}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Master Full-Stack Web App, Launch SaaS, Run Marathon"
                className="w-full bg-slate-900/90 border border-slate-800 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none disabled:opacity-50 transition-colors"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                Target Objective Description
              </label>
              <input
                type="text"
                disabled={!isPro}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Key deliverables and victory criteria for completion"
                className="w-full bg-slate-900/90 border border-slate-800 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none disabled:opacity-50 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
              Stats Trained (Select One or More)
            </label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(STATS_MAP) as StatKey[]).map((key) => {
                const active = selectedStats.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!isPro}
                    onClick={() => toggleStat(key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono tracking-wider transition-all ${
                      active
                        ? 'bg-indigo-600 text-white font-bold shadow-sm'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                    } disabled:opacity-50`}
                  >
                    {STATS_MAP[key].icon} {STATS_MAP[key].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                XP Bounty Reward
              </label>
              <input
                type="number"
                min="50"
                max="10000"
                step="50"
                required
                disabled={!isPro}
                value={newXp}
                onChange={(e) => setNewXp(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-800 focus:border-rose-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none disabled:opacity-50 font-mono transition-colors"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                Boss Visual Avatar
              </label>
              <select
                value={artChoice}
                onChange={(e) => setArtChoice(e.target.value)}
                disabled={!isPro}
                className="w-full bg-slate-900/90 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 focus:border-rose-500 focus:outline-none disabled:opacity-50"
              >
                <option value="igris">⚔️ Commander Igris</option>
                <option value="shadowDragon">🐉 Shadow Dragon Kamish</option>
                <option value="demonKing">👑 Demon King Baran</option>
                <option value="beru">🐜 Shadow Monarch Ant Beru</option>
                <option value="frostMonarch">❄️ Frost Monarch</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={!isPro}
              className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-40 transition-all shadow-md shadow-rose-950/50"
            >
              <Plus className="w-4 h-4" />
              <span>Summon Boss Battle</span>
            </button>
          </div>
        </form>
      </div>

      {/* Form of Truth Verification Modal for Boss Defeat */}
      {verificationBoss && (
        <TruthVerificationModal
          isOpen={Boolean(verificationBoss)}
          onClose={() => setVerificationBoss(null)}
          user={user}
          target={{
            id: verificationBoss.id,
            type: 'boss',
            title: verificationBoss.title,
            category: 'Boss Raid',
            stat: verificationBoss.stats[0],
            baseXp: verificationBoss.xp,
            baseGold: verificationBoss.gold,
            loreOrObjective: verificationBoss.description || verificationBoss.lore || 'Monumental Hunter Boss Raid Conquest',
          }}
          onVerified={handleVerifiedBoss}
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
