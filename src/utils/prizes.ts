/**
 * Prize Types and Utilities
 * Note: Actual prize data is now fetched from the backend API
 * This file is kept for backward compatibility with the randomIndex function
 */

// Legacy export for components that still use it
export const prizes = ['Key Chain', 'Pen', 'Tip Pencil', 'Coupon', 'Try Again'];

/**
 * Generates a random index (used as fallback only)
 * Actual random selection is done server-side with weighted probabilities
 */
export function randomIndex(n: number): number {
  return Math.floor(Math.random() * n);
}
