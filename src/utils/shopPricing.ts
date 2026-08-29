import { HunterRank, getRankIndex } from '../types';

export interface ShopPricingResult {
  baseCost: number;
  effectiveCost: number;
  adjustmentLabel: string;
  adjustmentType: 'surcharge' | 'fair' | 'discount';
  percentage: number;
  isUnderRanked: boolean;
  isEqualRank: boolean;
  isOverRanked: boolean;
  itemRank: HunterRank;
  hunterRank: HunterRank;
  weekendDiscountApplied: number;
}

/**
 * Calculates dynamic Rest Shop pricing based on Hunter Rank vs Item Rank:
 * - Lower rank hunters pay a higher price (Under-Rank Surcharge: +35% per rank tier difference).
 * - Equal rank hunters pay the standard fair baseline price.
 * - Higher rank hunters pay a lower price (Veteran Rank Discount: -15% to -50% based on rank advantage).
 * - Weekend Tournament discount stacks on top with minimum price of 1 Gold.
 */
export function calculateShopItemPricing(
  baseCost: number,
  itemRank: HunterRank,
  hunterRank: HunterRank = 'E',
  weekendDiscountPct: number = 0
): ShopPricingResult {
  const hunterIdx = getRankIndex(hunterRank);
  const itemIdx = getRankIndex(itemRank);
  const diff = itemIdx - hunterIdx;

  let rankAdjustedCost = baseCost;
  let adjustmentType: 'surcharge' | 'fair' | 'discount' = 'fair';
  let adjustmentLabel = 'Standard Fair Price';
  let percentage = 0;

  if (diff > 0) {
    // Hunter is LOWER rank than the item -> Higher price surcharge
    adjustmentType = 'surcharge';
    percentage = Math.round(diff * 35);
    const multiplier = 1 + percentage / 100;
    rankAdjustedCost = Math.ceil(baseCost * multiplier);
    adjustmentLabel = `+${percentage}% Under-Rank Surcharge (${hunterRank} vs ${itemRank})`;
  } else if (diff < 0) {
    // Hunter is HIGHER rank than the item -> Lower discounted price
    adjustmentType = 'discount';
    const advantage = Math.abs(diff);
    percentage = Math.min(50, Math.round(15 + (advantage - 1) * 10));
    const multiplier = 1 - percentage / 100;
    rankAdjustedCost = Math.max(1, Math.floor(baseCost * multiplier));
    adjustmentLabel = `-${percentage}% Veteran Discount (${hunterRank} vs ${itemRank})`;
  } else {
    adjustmentType = 'fair';
    percentage = 0;
    adjustmentLabel = `Rank ${itemRank} Match (Standard Fair Price)`;
  }

  // Apply weekend tournament discount if any
  let finalCost = rankAdjustedCost;
  if (weekendDiscountPct > 0) {
    finalCost = Math.max(1, Math.round(rankAdjustedCost * (1 - weekendDiscountPct / 100)));
  }

  return {
    baseCost,
    effectiveCost: Math.max(1, finalCost),
    adjustmentLabel,
    adjustmentType,
    percentage,
    isUnderRanked: diff > 0,
    isEqualRank: diff === 0,
    isOverRanked: diff < 0,
    itemRank,
    hunterRank,
    weekendDiscountApplied: weekendDiscountPct,
  };
}
