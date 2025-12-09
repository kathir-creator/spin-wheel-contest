/**
 * Weighted Random Selection Service
 * Selects a prize based on weighted probability
 */

import type { Prize } from "./localStorageService";

/**
 * Performs weighted random selection from a list of prizes
 * Each prize has a probability (weight) between 0 and 1
 *
 * @param prizes - Array of prizes with probability weights
 * @returns The selected prize based on weighted random
 */
export function selectWeightedPrize(prizes: Prize[]): Prize {
  // Calculate total weight (sum of all probabilities)
  const totalWeight = prizes.reduce((sum, prize) => sum + prize.probability, 0);

  // Generate random number between 0 and totalWeight
  const random = Math.random() * totalWeight;

  // Select prize based on cumulative probability
  let cumulative = 0;
  for (const prize of prizes) {
    cumulative += prize.probability;
    if (random <= cumulative) {
      return prize;
    }
  }

  // Fallback to last prize (shouldn't happen in normal conditions)
  return prizes[prizes.length - 1];
}

/**
 * Normalizes probabilities to ensure they sum to 1
 * Useful for display purposes
 *
 * @param prizes - Array of prizes
 * @returns Prizes with normalized probabilities
 */
export function normalizeProbabilities(
  prizes: Prize[]
): (Prize & { normalizedProbability: number })[] {
  const totalWeight = prizes.reduce((sum, prize) => sum + prize.probability, 0);

  return prizes.map((prize) => ({
    ...prize,
    normalizedProbability:
      totalWeight > 0 ? prize.probability / totalWeight : 0,
  }));
}
