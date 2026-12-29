import { create } from "zustand";
import { DetectionResult } from "@/types";

export type { DetectionResult };

interface DetectionState {
  currentDetection: DetectionResult | null;
  setCurrentDetection: (detection: DetectionResult | null) => void;
  /** Résultat peu sûr, pas encore enregistré, en attente de confirmation. */
  pendingDetection: DetectionResult | null;
  setPendingDetection: (detection: DetectionResult | null) => void;
}

export const useDetectionStore = create<DetectionState>((set) => ({
  currentDetection: null,
  setCurrentDetection: (detection) => set({ currentDetection: detection }),
  pendingDetection: null,
  setPendingDetection: (detection) => set({ pendingDetection: detection }),
}));
