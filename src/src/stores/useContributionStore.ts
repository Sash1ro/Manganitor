import { create } from "zustand";

interface ContributionState {
  /** Photo d'un manga non reconnu, à reprendre dans l'onglet Contribute. */
  draftUri: string | null;
  setDraftUri: (uri: string | null) => void;
}

export const useContributionStore = create<ContributionState>((set) => ({
  draftUri: null,
  setDraftUri: (draftUri) => set({ draftUri }),
}));
