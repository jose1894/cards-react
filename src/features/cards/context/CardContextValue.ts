import { createContext } from 'react';
import { Card as CardType } from '@/types/Card';
import { Transaction } from '@/types/Transaction';

export interface CardContextType {
  activeCard: CardType | null;
  cards: CardType[];
  loading: boolean;
  error: string | null;
  refreshCards: () => Promise<void>;
}

export const CardContext = createContext<CardContextType>({
  activeCard: null,
  cards: [],
  loading: true,
  error: null,
  refreshCards: async () => {},
});
