/**
 * Local Storage Service
 * Handles data persistence using browser's localStorage
 */

// Data types
export interface Prize {
  id: number;
  name: string;
  probability: number;
  color: string;
  isActive: boolean;
  normalizedProbability?: number;
}

export interface SpinHistoryRecord {
  id: number;
  prizeId: number;
  prizeName: string;
  spinAt: string;
  prize: Prize;
}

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

// Constants for localStorage keys
const PRIZES_KEY = "spin_wheel_prizes";
const SPIN_HISTORY_KEY = "spin_wheel_history";

// Initialize default prizes if none exist
const DEFAULT_PRIZES: Prize[] = [
  {
    id: 1,
    name: "Small Gift",
    probability: 0.25,
    color: "#ef4444",
    isActive: true,
  },
  {
    id: 2,
    name: "Medium Gift",
    probability: 0.2,
    color: "#f97316",
    isActive: true,
  },
  {
    id: 3,
    name: "Large Gift",
    probability: 0.15,
    color: "#eab308",
    isActive: true,
  },
  { id: 4, name: "Coupon", probability: 0.2, color: "#8b5cf6", isActive: true },
  {
    id: 5,
    name: "Special Prize",
    probability: 0.1,
    color: "#ec4899",
    isActive: true,
  },
  {
    id: 6,
    name: "Jackpot",
    probability: 0.05,
    color: "#22c55e",
    isActive: true,
  },
  {
    id: 7,
    name: "Free Spin",
    probability: 0.05,
    color: "#0ea5e9",
    isActive: true,
  },
];

// Initialize with default data if storage is empty
function initializeStorage() {
  if (!localStorage.getItem(PRIZES_KEY)) {
    localStorage.setItem(PRIZES_KEY, JSON.stringify(DEFAULT_PRIZES));
  }

  if (!localStorage.getItem(SPIN_HISTORY_KEY)) {
    localStorage.setItem(SPIN_HISTORY_KEY, JSON.stringify([]));
  }
}

initializeStorage();

// Prize management functions
export function getAllPrizes(): Prize[] {
  const prizesStr = localStorage.getItem(PRIZES_KEY);
  if (!prizesStr) {
    return [];
  }

  try {
    return JSON.parse(prizesStr);
  } catch (error) {
    console.error("Error parsing prizes from localStorage:", error);
    return [];
  }
}

export function getActivePrizes(): Prize[] {
  const allPrizes = getAllPrizes();
  return allPrizes.filter((prize) => prize.isActive);
}

export function savePrizes(prizes: Prize[]): void {
  localStorage.setItem(PRIZES_KEY, JSON.stringify(prizes));
}

export function createPrize(prize: Omit<Prize, "id">): Prize {
  const allPrizes = getAllPrizes();
  const newId =
    allPrizes.length > 0 ? Math.max(...allPrizes.map((p) => p.id)) + 1 : 1;
  const newPrize: Prize = { ...prize, id: newId };

  const updatedPrizes = [...allPrizes, newPrize];
  savePrizes(updatedPrizes);
  return newPrize;
}

export function updatePrize(id: number, updates: Partial<Prize>): Prize | null {
  const allPrizes = getAllPrizes();
  const prizeIndex = allPrizes.findIndex((prize) => prize.id === id);

  if (prizeIndex === -1) return null;

  const updatedPrizes = [...allPrizes];
  updatedPrizes[prizeIndex] = { ...updatedPrizes[prizeIndex], ...updates };
  savePrizes(updatedPrizes);

  return updatedPrizes[prizeIndex];
}

export function deletePrize(id: number): boolean {
  const allPrizes = getAllPrizes();
  const updatedPrizes = allPrizes.filter((prize) => prize.id !== id);

  // Also remove related spin history
  deletePrizeHistory(id);

  savePrizes(updatedPrizes);
  return true;
}

// Spin history functions
export function getSpinHistory(): SpinHistoryRecord[] {
  const historyStr = localStorage.getItem(SPIN_HISTORY_KEY);
  if (!historyStr) {
    return [];
  }

  try {
    return JSON.parse(historyStr);
  } catch (error) {
    console.error("Error parsing spin history from localStorage:", error);
    return [];
  }
}

export function addSpinToHistory(
  spinRecord: Omit<SpinHistoryRecord, "id" | "spinAt">
): SpinHistoryRecord {
  const history = getSpinHistory();
  const newId =
    history.length > 0 ? Math.max(...history.map((h) => h.id)) + 1 : 1;

  const newRecord: SpinHistoryRecord = {
    ...spinRecord,
    id: newId,
    spinAt: new Date().toISOString(),
  };

  const updatedHistory = [newRecord, ...history]; // Add to beginning
  saveSpinHistory(updatedHistory);

  return newRecord;
}

export function saveSpinHistory(history: SpinHistoryRecord[]): void {
  localStorage.setItem(SPIN_HISTORY_KEY, JSON.stringify(history));
}

export function deletePrizeHistory(prizeId: number): void {
  const history = getSpinHistory();
  const updatedHistory = history.filter((record) => record.prizeId !== prizeId);
  saveSpinHistory(updatedHistory);
}

export function clearAllData(): void {
  localStorage.removeItem(PRIZES_KEY);
  localStorage.removeItem(SPIN_HISTORY_KEY);
  initializeStorage(); // Re-initialize with defaults
}
