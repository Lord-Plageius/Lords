import React, { useState } from 'react';
import {
  ShoppingBag,
  Coins,
  Heart,
  Lock,
  Sparkles,
  CheckCircle2,
  History,
  Plus,
  AlertCircle,
  Percent,
  TrendingUp,
  TrendingDown,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  UserProfile,
  ShopItem,
  HunterRank,
  canAccessShopItem,
  isPaidUser,
  APP_CONTACT,
  getRankFromLevel,
} from '../types';
import { ART_ASSETS } from '../data/artAssets';
import { sound } from '../utils/soundEffects';
import { calculateShopItemPricing } from '../utils/shopPricing';

interface RestShopProps {
  user: UserProfile | null;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
  onOpenUpgradeModal: (reason?: string) => void;
}

const RANK_COSTS: Record<HunterRank, { cost: number; hp: number }> = {
  E: { cost: 2, hp: 4 },
  D: { cost: 4, hp: 8 },
  C: { cost: 8, hp: 16 },
  B: { cost: 15, hp: 28 },
  A: { cost: 30, hp: 50 },
  S: { cost: 60, hp: 100 },
};

function getItemArtwork(item: ShopItem): string {
  if (item.image) return item.image;
  const lower = item.name.toLowerCase();
  if (lower.includes('game') || lower.includes('anime') || lower.includes('movie') || lower.includes('stream') || lower.includes('youtube')) {
    return ART_ASSETS.shop.gaming;
  }
  if (lower.includes('spa') || lower.includes('massage') || lower.includes('sauna') || lower.includes('nap') || lower.includes('sleep') || lower.includes('rest')) {
    return ART_ASSETS.shop.spa;
  }
  if (lower.includes('feast') || lower.includes('meal') || lower.includes('dinner') || lower.includes('food') || lower.includes('snack') || lower.includes('coffee')) {
    return ART_ASSETS.shop.feast;
  }
  if (lower.includes('spring') || lower.includes('outdoor') || lower.includes('walk') || lower.includes('nature') || lower.includes('beach')) {
    return ART_ASSETS.shop.hotSprings;
  }
  if (lower.includes('monarch') || lower.includes('robe') || lower.includes('gear') || lower.includes('luxury') || lower.includes('cloak')) {
    return ART_ASSETS.shop.monarchRobe;
  }
  return ART_ASSETS.shop.sanctuary;
}

export const RestShop: React.FC<RestShopProps> = ({
  user,
  onUpdateUser,
  onOpenUpgradeModal,
}) => {
  const isPaid = isPaidUser(user);
  const currentRank = user?.difficulty || getRankFromLevel(user?.level || 1);
  const [customName, setCustomName] = useState('');
  const [customRank, setCustomRank] = useState<HunterRank>('B');
  const [customImageKey, setCustomImageKey] = useState<string>('sanctuary');

  // Weekend Discount from Leaderboard
  const discountPct = user?.weekendShopDiscount || 0;

  const handleRedeem = (item: ShopItem) => {
    if (!user) return;
    const canAccess = canAccessShopItem(user, item);
    if (!canAccess) {
      onOpenUpgradeModal(`The ${item.name} (${item.rank}-Rank) requires the Paid Version (Ksh ${APP_CONTACT.priceKes}).`);
      return;
    }

    const pricing = calculateShopItemPricing(item.cost, item.rank, currentRank, discountPct);
    const effectiveCost = pricing.effectiveCost;

    if (user.gold < effectiveCost) {
      sound.play('glitchBuzz');
      alert(
        `Insufficient gold! You need ${effectiveCost} gold (Current: ${user.gold}). ` +
          (pricing.isUnderRanked
            ? `Note: As an Under-Rank hunter (${currentRank} vs ${item.rank}), a surcharge was applied. Ascend to Rank ${item.rank} to reduce the price!`
            : `Complete quests or leaderboard goals to earn gold.`)
      );
      return;
    }

    sound.play('goldPurchase');

    confetti({
      particleCount: 60,
      spread: 65,
      origin: { y: 0.7 },
      colors: ['#f0b429', '#00d084', '#6366f1'],
    });

    const newRedemption = {
      id: 'red_' + Date.now(),
      name: item.name,
      cost: effectiveCost,
      hpRestore: item.hpRestore,
      at: new Date().toLocaleString(),
    };

    const newHp = Math.min(user.hp.max, user.hp.current + item.hpRestore);

    onUpdateUser({
      gold: user.gold - effectiveCost,
      hp: { ...user.hp, current: newHp },
      redemptions: [newRedemption, ...(user.redemptions || []).slice(0, 15)],
    });
  };

  const handleAddCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !customName.trim()) return;

    const rankInfo = RANK_COSTS[customRank] || { cost: 5, hp: 15 };
    const selectedArtwork = (ART_ASSETS.shop as any)[customImageKey] || ART_ASSETS.shop.sanctuary;

    const newItem: ShopItem = {
      id: 'sh_custom_' + Date.now(),
      name: customName.trim(),
      rank: customRank,
      cost: rankInfo.cost,
      hpRestore: rankInfo.hp,
      isCustom: true,
      image: selectedArtwork,
      requiredTier: customRank === 'D' || customRank === 'C' ? 'free' : 'paid',
    };

    onUpdateUser({
      shopItems: [...(user.shopItems || []), newItem],
    });
    setCustomName('');
  };

  const handleDeleteItem = (id: string) => {
    if (!user) return;
    onUpdateUser({
      shopItems: (user.shopItems || []).filter((it) => it.id !== id),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0 shadow-lg shadow-amber-400/10">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2.5 tracking-tight">
              Rest Sanctuary & Shop
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300">
                Rank {currentRank} Hunter
              </span>
              {!isPaid && (
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-400">
                  ⚠️ Free Version Catalog
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Gold buys legitimate, guilt-free relaxation and restores Hunter HP. Prices dynamically adjust to your Hunter Rank.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 px-4 py-2 rounded-xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center gap-1.5 font-mono text-sm">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="text-amber-400 font-bold">{user?.gold || 0}</span>
            <span className="text-xs text-slate-400 font-sans">Gold</span>
          </div>
          <div className="border-l border-slate-800 pl-3 flex items-center gap-1.5 font-mono text-sm">
            <Heart className="w-4 h-4 text-rose-400" />
            <span className="text-white font-bold">{user?.hp?.current || 100}</span>
            <span className="text-xs text-slate-400 font-sans">/ {user?.hp?.max || 100} HP</span>
          </div>
        </div>
      </div>

      {/* Dynamic Rank Pricing Protocol Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-slate-900 to-indigo-950/30 border border-indigo-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-bold shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display font-bold text-sm text-white flex items-center gap-2">
              <span>Dynamic Rank Pricing Law Active</span>
              <span className="text-[10px] font-mono uppercase bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full font-bold">
                Your Rank: {currentRank}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              • Lower-ranked hunters pay a <strong>higher price</strong> (Under-Rank Surcharge).
              <br />• Higher-ranked veteran hunters unlock <strong>deep price discounts</strong> (Up to -50% OFF).
            </p>
          </div>
        </div>
      </div>

      {/* Weekend Tournament Discount Banner */}
      {discountPct > 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-amber-950/40 border border-amber-500/40 flex items-center justify-between gap-3 shadow-lg shadow-amber-500/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 font-bold">
              <Percent className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-white flex items-center gap-2">
                <span>{user?.weekendRankTitle || 'Weekend Tournament Champion Perk'} Active</span>
                <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-bold">
                  {discountPct}% Stacking Discount
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                All Rest Sanctuary perks receive an additional {discountPct}% tournament champion reduction!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Free Version Limitation Notice */}
      {!isPaid && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/30 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5 text-slate-200">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong className="text-white">Free Version Notice:</strong> Only Rank D and C rest perks are unlocked in the
              free tier. Contact <strong className="text-white">{APP_CONTACT.phoneFormatted}</strong> or{' '}
              <strong className="text-white">{APP_CONTACT.email}</strong> to pay{' '}
              <strong className="text-amber-400">Ksh {APP_CONTACT.priceKes}</strong> to unlock all ranks (B, A, S) & receive app download.
            </span>
          </div>
          <button
            onClick={() => onOpenUpgradeModal('Unlock complete Rest Shop catalog (Ksh 400).')}
            className="py-2 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider shrink-0 transition-colors shadow-sm"
          >
            Unlock All (Ksh {APP_CONTACT.priceKes})
          </button>
        </div>
      )}

      {/* Shop Grid with Dynamic Pricing & Visual Pictures */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {user?.shopItems?.map((item) => {
          const isAccessible = canAccessShopItem(user, item);
          const pricing = calculateShopItemPricing(item.cost, item.rank, currentRank, discountPct);
          const effectiveCost = pricing.effectiveCost;
          const canAfford = (user?.gold || 0) >= effectiveCost;
          const artUrl = getItemArtwork(item);

          return (
            <div
              key={item.id}
              className={`system-panel overflow-hidden flex flex-col justify-between transition-all relative border ${
                !isAccessible ? 'border-slate-800/80 bg-slate-950/60 opacity-80' : 'hover:border-amber-400/40 bg-slate-900/90'
              }`}
            >
              {/* Visual Picture Card Top */}
              <div className="relative h-40 w-full overflow-hidden bg-slate-950">
                <img
                  src={artUrl}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                {/* Top Rank Badge */}
                <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-md font-bold backdrop-blur-md ${
                      item.rank === 'S'
                        ? 'bg-rose-500/80 text-white border border-rose-400'
                        : item.rank === 'A'
                        ? 'bg-amber-500/80 text-slate-950 border border-amber-300 font-black'
                        : item.rank === 'B'
                        ? 'bg-purple-600/80 text-white border border-purple-400'
                        : item.rank === 'C'
                        ? 'bg-cyan-600/80 text-white border border-cyan-400'
                        : 'bg-emerald-600/80 text-white border border-emerald-400'
                    }`}
                  >
                    {item.rank} Rank
                  </span>

                  {/* Pricing Badge */}
                  {pricing.isUnderRanked && (
                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-md bg-rose-500/90 text-white font-bold backdrop-blur-md flex items-center gap-0.5">
                      <TrendingUp className="w-2.5 h-2.5" />
                      +{pricing.percentage}% Surcharge
                    </span>
                  )}
                  {pricing.isOverRanked && (
                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-md bg-emerald-500/90 text-white font-bold backdrop-blur-md flex items-center gap-0.5">
                      <TrendingDown className="w-2.5 h-2.5" />
                      -{pricing.percentage}% Discount
                    </span>
                  )}
                  {pricing.isEqualRank && (
                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-md bg-slate-800/90 text-slate-300 font-bold backdrop-blur-md flex items-center gap-0.5">
                      <ShieldCheck className="w-2.5 h-2.5 text-indigo-400" />
                      Fair Price
                    </span>
                  )}
                </div>

                {!isAccessible ? (
                  <span className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-mono text-amber-300 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-md border border-amber-400/40 font-bold">
                    <Lock className="w-2.5 h-2.5" /> PAID ONLY
                  </span>
                ) : item.isCustom ? (
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="absolute top-3 right-3 w-6 h-6 rounded-full bg-slate-950/80 text-slate-400 hover:text-rose-400 flex items-center justify-center text-xs transition-colors border border-slate-700"
                  >
                    ✕
                  </button>
                ) : null}
              </div>

              {/* Card Body */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-sm text-white tracking-tight">{item.name}</h4>

                  {/* Pricing Formula Explanation */}
                  <div className="mt-2 text-[11px] font-mono text-slate-400 flex items-center justify-between">
                    <span>Rank Pricing:</span>
                    <span
                      className={
                        pricing.isUnderRanked
                          ? 'text-rose-400 font-bold'
                          : pricing.isOverRanked
                          ? 'text-emerald-400 font-bold'
                          : 'text-slate-300'
                      }
                    >
                      {pricing.isUnderRanked
                        ? `Under-Rank Penalty (+${pricing.percentage}%)`
                        : pricing.isOverRanked
                        ? `Veteran Discount (-${pricing.percentage}%)`
                        : `Rank Match (Standard)`}
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5 mt-3 pt-2.5 border-t border-slate-800 text-xs font-mono">
                    <div className="text-amber-400 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" />
                      {effectiveCost !== item.cost ? (
                        <div className="flex items-center gap-1.5">
                          <span className="line-through text-slate-500 text-[11px]">{item.cost}g</span>
                          <strong
                            className={`text-sm ${
                              pricing.isUnderRanked ? 'text-rose-400' : 'text-emerald-400'
                            }`}
                          >
                            {effectiveCost}
                          </strong>
                        </div>
                      ) : (
                        <strong>{item.cost}</strong>
                      )}
                      <span>Gold</span>
                    </div>

                    <span className="text-rose-400 flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5" />
                      +<strong>{item.hpRestore}</strong> HP
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  <button
                    onClick={() => handleRedeem(item)}
                    disabled={!isAccessible ? false : !canAfford}
                    className={`w-full py-2.5 px-3 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                      !isAccessible
                        ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20'
                        : canAfford
                        ? 'bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-slate-950 shadow-md shadow-amber-950/30 font-black'
                        : 'bg-slate-800/60 text-slate-500 cursor-not-allowed border border-slate-800'
                    }`}
                  >
                    {!isAccessible ? (
                      <>
                        <Lock className="w-3 h-3" />
                        <span>Unlock (Paid Version)</span>
                      </>
                    ) : canAfford ? (
                      <>
                        <ShoppingBag className="w-3 h-3" />
                        <span>Redeem for {effectiveCost} Gold</span>
                      </>
                    ) : (
                      <span>Needs {effectiveCost} Gold</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Custom Rest Perk Form */}
      <div className="system-panel p-5 sm:p-6 border-slate-800 bg-slate-900/70">
        <span className="system-tag text-xs">Custom Rest Reward</span>
        <p className="text-xs text-slate-400 mb-3.5 mt-1">
          Design your own personal rest rewards, select visual picture themes, and assign rank costs.
        </p>

        <form onSubmit={handleAddCustomItem} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="e.g. 2 Hours Cinematic Anime Marathon"
              className="w-full bg-slate-900/90 border border-slate-800 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
              required
            />
          </div>

          <div>
            <select
              value={customRank}
              onChange={(e) => setCustomRank(e.target.value as HunterRank)}
              className="w-full bg-slate-900/90 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 focus:border-amber-400 focus:outline-none font-mono"
            >
              <option value="D">D — 1 Gold (+5 HP)</option>
              <option value="C">C — 3 Gold (+10 HP)</option>
              <option value="B">B — 5 Gold (+15 HP)</option>
              <option value="A">A — 10 Gold (+25 HP)</option>
              <option value="S">S — 20 Gold (+40 HP)</option>
            </select>
          </div>

          <div>
            <select
              value={customImageKey}
              onChange={(e) => setCustomImageKey(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 focus:border-amber-400 focus:outline-none"
            >
              <option value="sanctuary">🖼️ Sanctuary Lounge</option>
              <option value="gaming">🎮 Gaming & Anime</option>
              <option value="feast">🍜 Gourmet Feast</option>
              <option value="spa">🧖 Spa & Sauna</option>
              <option value="hotSprings">♨️ Hot Springs</option>
              <option value="monarchRobe">👑 Monarch Gear</option>
            </select>
          </div>

          <div className="sm:col-span-4 flex justify-end">
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-xs font-bold uppercase shrink-0 flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Rest Perk</span>
            </button>
          </div>
        </form>
      </div>

      {/* Redemption History */}
      <div className="system-panel p-5 sm:p-6 border-slate-800">
        <div className="flex items-center gap-2 mb-3.5">
          <History className="w-4 h-4 text-slate-400" />
          <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider">
            Redemption History
          </h3>
        </div>

        {(!user?.redemptions || user.redemptions.length === 0) ? (
          <p className="text-xs text-slate-500 font-mono">No rest rewards redeemed yet.</p>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {user.redemptions.map((red) => (
              <div
                key={red.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-mono"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-white">{red.name}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-400">
                  <span className="text-amber-400 font-semibold">-{red.cost}g</span>
                  <span className="text-emerald-400 font-semibold">+{red.hpRestore}hp</span>
                  <span className="text-[10px] text-slate-500">{red.at}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
