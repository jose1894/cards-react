import { createContext } from 'react';
import { Card as CardType } from '@/types/Card';
import { Transaction } from '@/types/Transaction';
import { CardStatus } from './helpers';

export interface Card {
  id: string;
  card_number: string;
  balance: number;
  credit_limit: number;
  credit_limit_original?: number;
  debt: number;
  expiry_date: string;
  status: CardStatus;
  transactions: Transaction[];
  card_blocked: boolean;
  due_amount: number;
  grace_period_end: string;
}

export interface CardContextType {
  activeCard: Card | null;
  cards: Card[];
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
