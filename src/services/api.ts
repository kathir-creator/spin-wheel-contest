/**
 * API Service
 * Handles all data operations using localStorage instead of backend
 */

import type { Prize, SpinHistoryRecord } from "./localStorageService";

// Re-export types so other modules can import them from this file
export type { Prize, SpinHistoryRecord };

// Define SpinResult type here to avoid circular reference
export type SpinResult =
  | {
      success: true;
      prize: {
        id: number;
        name: string;
        color: string;
      };
      prizeIndex: number;
    }
  | {
      success: false;
      prize: {
        id: 0;
        name: string;
        color: string;
      };
      prizeIndex: number;
    };
import {
  getActivePrizes,
  getAllPrizes,
  createPrize as createPrizeStorage,
  updatePrize as updatePrizeStorage,
  deletePrize as deletePrizeStorage,
  getSpinHistory,
  addSpinToHistory,
} from "./localStorageService";
import { selectWeightedPrize, normalizeProbabilities } from "./weightedRandom";
import { generateCSV } from "../utils/csvExport";

// ============ Public API Functions ============

/**
 * Fetches all active prizes from localStorage
 */
export async function fetchPrizes(): Promise<Prize[]> {
  const prizes = getActivePrizes();
  // Add normalized probabilities for display
  return normalizeProbabilities(prizes);
}

/**
 * Performs a spin and returns the result
 */
export async function performSpin(): Promise<SpinResult> {
  const prizes = getActivePrizes();

  if (prizes.length === 0) {
    return {
      success: false,
      prize: { id: 0, name: "", color: "" },
      prizeIndex: -1,
    };
  }

  // Select winner using weighted random
  const winner = selectWeightedPrize(prizes);

  // Record spin in history
  addSpinToHistory({
    prizeId: winner.id,
    prizeName: winner.name,
    prize: winner,
  });

  // Return winner details
  return {
    success: true as const,
    prize: {
      id: winner.id,
      name: winner.name,
      color: winner.color,
    },
    // Include index for wheel animation targeting
    prizeIndex: prizes.findIndex((p) => p.id === winner.id),
  };
}

// ============ Admin API Functions ============

/**
 * Admin login - No auth required in this version
 */
export async function adminLogin(
  username: string,
  _password: string
): Promise<{ token: string; admin: { id: number; username: string } }> {
  // For this frontend-only version, we'll simulate successful login
  const token = "frontend-token"; // Not actually used but kept for compatibility
  localStorage.setItem("admin_token", token);

  return {
    token,
    admin: { id: 1, username },
  };
}

/**
 * Fetches all prizes for admin (including inactive)
 */
export async function fetchAdminPrizes(): Promise<Prize[]> {
  return getAllPrizes();
}

/**
 * Creates a new prize
 */
export async function createPrize(prize: Partial<Prize>): Promise<Prize> {
  const newPrize = createPrizeStorage({
    name: prize.name || "",
    probability: prize.probability ?? 0.1,
    color: prize.color ?? "#6366f1",
    isActive: prize.isActive ?? true,
  });
  return newPrize;
}

/**
 * Updates an existing prize
 */
export async function updatePrize(
  id: number,
  prize: Partial<Prize>
): Promise<Prize> {
  const updatedPrize = updatePrizeStorage(id, prize);
  if (!updatedPrize) {
    throw new Error("Prize not found");
  }
  return updatedPrize;
}

/**
 * Deletes a prize
 */
export async function deletePrize(id: number): Promise<void> {
  const success = deletePrizeStorage(id);
  if (!success) {
    throw new Error("Prize not found");
  }
}

/**
 * Fetches spin history with pagination
 */
export async function fetchSpinHistory(
  page = 1,
  limit = 20
): Promise<{
  history: SpinHistoryRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}> {
  const history = getSpinHistory();
  const start = (page - 1) * limit;
  const end = start + limit;
  const paginatedHistory = history.slice(start, end);

  return {
    history: paginatedHistory,
    pagination: {
      page,
      limit,
      total: history.length,
      totalPages: Math.ceil(history.length / limit),
    },
  };
}

/**
 * Fetches admin dashboard stats
 */
export async function fetchAdminStats(): Promise<{
  totalSpins: number;
  totalPrizes: number;
  activePrizes: number;
  recentSpins: SpinHistoryRecord[];
}> {
  const allPrizes = getAllPrizes();
  const activePrizes = allPrizes.filter((p) => p.isActive);
  const history = getSpinHistory();
  const recentSpins = history.slice(0, 5); // Get last 5 spins

  return {
    totalSpins: history.length,
    totalPrizes: allPrizes.length,
    activePrizes: activePrizes.length,
    recentSpins,
  };
}

/**
 * Exports spin history as CSV (returns URL)
 */
export function getExportUrl(): string {
  // For frontend-only version, we'll generate CSV directly
  const history = getSpinHistory();
  const csv = generateCSV(history);

  // Create a blob URL for the CSV
  const blob = new Blob([csv], { type: "text/csv" });
  return URL.createObjectURL(blob);
}

export default {};
