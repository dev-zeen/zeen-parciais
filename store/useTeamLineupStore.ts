import { create } from 'zustand';

import { LineupPlayer, LineupPlayers } from '@/models/Formations';
import { FullPlayer } from '@/models/Stats';
import {
  getLuxuryReserve,
  onAddPlayerToLineup,
  onGetTeamPrice,
  onRemovePlayerFromLineup,
} from '@/utils/team';

/** Dado exibido na etiqueta de cada jogador do campinho (Raio-X). */
export type FieldStat = 'price' | 'average' | 'min' | 'match';

export type AddPlayerToLineupProps = {
  player: FullPlayer;
  index?: number;
  isReservePlayer?: boolean;
};

type TeamLineupStore = {
  lineup: LineupPlayers | undefined;
  captain: number;
  /** atleta_id do vice-capitão; 0 = nenhum (a API escolhe o titular mais caro) */
  viceCaptain: number;
  /** atleta_id do reserva de luxo; 0 = nenhum */
  luxuryReserve: number;
  price: number;
  formation: string;
  fieldStat: FieldStat;
  updateFieldStat: (fieldStat: FieldStat) => void;
  updateLineup: (lineup: LineupPlayers) => void;
  updateCaptain: (value: number) => void;
  updateViceCaptain: (value: number) => void;
  updateLuxuryReserve: (value: number) => void;
  updatePrice: (value: number) => void;
  updateFormation: (formation: string) => void;
  removePlayerFromLineup: (player: LineupPlayer | FullPlayer) => void;
  addPlayerToLineup: ({ player, index, isReservePlayer }: AddPlayerToLineupProps) => void;
  reset: () => void;
};

const initialState = {
  lineup: undefined,
  captain: 0,
  viceCaptain: 0,
  luxuryReserve: 0,
  price: 0,
  formation: '',
};

const useTeamLineupStore = create<TeamLineupStore>((set) => ({
  ...initialState,
  updateLineup: (lineup: LineupPlayers) => {
    set((_state) => ({
      lineup,
    }));
  },
  updateCaptain: (captain: number) => {
    set((state) => ({
      captain,
      viceCaptain: captain && state.viceCaptain === captain ? state.captain : state.viceCaptain,
    }));
  },
  updateViceCaptain: (viceCaptain: number) => {
    set((state) => ({
      viceCaptain,
      captain: viceCaptain && state.captain === viceCaptain ? state.viceCaptain : state.captain,
    }));
  },
  updateLuxuryReserve: (luxuryReserve: number) => {
    set((_state) => ({
      luxuryReserve,
    }));
  },
  updatePrice: (price: number) => {
    set((_state) => ({
      price,
    }));
  },
  // Preferência de exibição: fica fora do initialState para sobreviver ao reset()
  fieldStat: 'price',
  updateFieldStat: (fieldStat: FieldStat) => {
    set((_state) => ({
      fieldStat,
    }));
  },
  updateFormation: (formation: string) => {
    set((_state) => ({
      formation,
    }));
  },
  removePlayerFromLineup: (player: LineupPlayer | FullPlayer) => {
    set((state) => {
      const lineupUpdated: LineupPlayers = onRemovePlayerFromLineup(
        state.lineup as LineupPlayers,
        player
      );
      const priceUpdated = onGetTeamPrice(lineupUpdated.starting);

      return {
        lineup: lineupUpdated,
        captain: player.atleta_id === state.captain ? 0 : state.captain,
        viceCaptain: player.atleta_id === state.viceCaptain ? 0 : state.viceCaptain,
        // Vender o reserva (ou o titular, que esvazia o reserva da posição) desfaz o luxo
        luxuryReserve: getLuxuryReserve(lineupUpdated, state.luxuryReserve),
        price: priceUpdated,
      };
    });
  },
  addPlayerToLineup: ({ player, index, isReservePlayer }: AddPlayerToLineupProps) => {
    set((state) => {
      const lineup = onAddPlayerToLineup({
        lineup: state.lineup as LineupPlayers,
        player,
        index,
        isReservePlayer,
      });

      const priceUpdated = onGetTeamPrice(lineup.starting);

      return {
        lineup,
        price: priceUpdated,
      };
    });
  },
  reset: () => {
    set(initialState);
  },
}));

export default useTeamLineupStore;
