import { create } from 'zustand';

export type RoundTab = 'jogadores' | 'partidas' | 'tabela' | 'calendario';

type RoundTabState = {
  tab: RoundTab;
  setTab: (tab: RoundTab) => void;
};

/** Aba ativa da tela Rodada. Fica fora da tela para o tutorial poder trocá-la. */
const useRoundTabStore = create<RoundTabState>()((set) => ({
  tab: 'jogadores',
  setTab: (tab) => set({ tab }),
}));

export default useRoundTabStore;
