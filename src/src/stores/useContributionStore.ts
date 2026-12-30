import { create } from "zustand";

interface ContributionState {
  draftUri: string | null;
  setDraftUri: (uri: string | null) => void;
}

export const useContributionStore = create<ContributionState>((set) => ({
  draftUri: null,
  setDraftUri: (draftUri) => set({ draftUri }),
}));
