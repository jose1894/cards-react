// contexts/CardContext.tsx (migrated to feature/cards)
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import useUserService from '@/hooks/useUserService';
import axios from 'axios';
import { useAuth } from '@/contexts/useAuth';
import { toast } from '@/hooks/use-toast';
import { Card as CardType } from '@/types/Card';
import { Transaction } from '@/types/Transaction';
import { mapStatus, CardStatus } from './helpers';

interface Card extends CardType {
  id: string;
  card_number: string;
  balance: number;
  credit_limit: number;
  debt: number;
  expiry_date: string;
  status: CardStatus; // Cambiado a tipo string
  transactions: Transaction[];
  card_blocked: boolean;
}

interface CardContextType {
  activeCard: Card | null;
  cards: Card[];
  loading: boolean;
  error: string | null;
  refreshCards: () => Promise<void>;
}

const CardContext = createContext<CardContextType>({
  activeCard: null,
  cards: [],
  loading: true,
  error: null,
  refreshCards: async () => {},
});

export const CardProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getCards } = useUserService();

  const fetchCards = useCallback(async () => {
    try {
      setLoading(true);
      const cardsData = await getCards();

      if (cardsData && cardsData.length > 0) {
        // Raw card shape returned by the API
        type RawCard = {
          id: string;
          card_number: string;
          balance: number;
          credit_limit: number;
          debt: number;
          expiry_date: string;
          is_active: string | number;
          transactions?: Transaction[];
          card_blocked?: boolean;
          due_amount?: number;
          grace_period_end?: string;
        };

        // normalize status to string and set cards
        const mapped: Card[] = (cardsData as RawCard[]).map((c) => ({
          id: c.id,
          card_number: c.card_number,
          balance: c.balance,
          credit_limit: c.credit_limit,
          debt: c.debt,
          expiry_date: c.expiry_date,
          due_amount: c.due_amount || 0,
          grace_period_end: c.grace_period_end || '',
          status: mapStatus(typeof c.is_active === 'string' ? parseInt(c.is_active, 10) : Number(c.is_active)),
          transactions: (c.transactions || []) as Transaction[],
          card_blocked: !!c.card_blocked,
        }));

        setCards(mapped);

        // prefer the first active card, fallback to first in list
        const firstActiveCard = mapped.find((c) => c.status === 'active') || mapped[0];

        if (firstActiveCard) {
          setActiveCard(firstActiveCard as Card);
        } else {
          setActiveCard(null);
        }
      } else {
        setCards([]);
        setActiveCard(null);
      }
    } catch (error: unknown) {
      setError('Error al cargar las tarjetas');
      if (axios.isAxiosError(error)) {
        console.error('Error fetching cards (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
      } else if (error instanceof Error) {
        console.error('Error fetching cards:', error.message);
      } else {
        console.error('Error fetching cards:', String(error));
      }
    } finally {
      setLoading(false);
    }
  }, [getCards]);

  useEffect(() => {
    if (user) {
      fetchCards();
    }
  }, [user, fetchCards]);

  return (
    <CardContext.Provider value={{
      activeCard,
      cards,
      loading,
      error,
      refreshCards: fetchCards,
    }}>
      {children}
    </CardContext.Provider>
  );
};

// useCard is exported from feature index/useCardHook to avoid fast-refresh issues
