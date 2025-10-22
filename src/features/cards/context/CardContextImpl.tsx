import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import useUserService from '@/hooks/useUserService';
import { useAuth } from '@/contexts/useAuth';
import { toast } from '@/hooks/use-toast';
import { Card as CardType } from '@/types/Card';
import { Transaction } from '@/types/Transaction';
import { mapStatus, CardStatus } from './helpers';
import { CardContext } from './CardContextValue';

export const CardProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [activeCard, setActiveCard] = useState<CardType | null>(null);
  const [cards, setCards] = useState<CardType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getCards } = useUserService();

  const fetchCards = useCallback(async () => {
    try {
      setLoading(true);
      const cardsData = await getCards();

      if (cardsData && cardsData.length > 0) {
        type RawCard = {
          id: string;
          card_number: string;
          balance: number;
          credit_limit: number;
          credit_limit_original?: number;
          debt: number;
          expiry_date: string;
          is_active: string | number;
          transactions?: Transaction[];
          card_blocked?: boolean;
          due_amount?: number;
          grace_period_end?: string;
        };

  const mapped: CardType[] = (cardsData as RawCard[]).map((card: RawCard) => ({
          id: card.id,
          card_number: card.card_number,
          balance: card.balance,
          credit_limit: card.credit_limit,
          credit_limit_original: card.credit_limit_original,
          debt: card.debt,
          expiry_date: card.expiry_date,
          due_amount: card.due_amount || 0,
          grace_period_end: card.grace_period_end || '',
          status: mapStatus(typeof card.is_active === 'string' ? parseInt(card.is_active, 10) : Number(card.is_active)),
          transactions: (card.transactions || []) as Transaction[],
          card_blocked: !!card.card_blocked,
        }));

        setCards(mapped);

        const firstActiveCard = mapped.find((c) => c.status === 'active') || mapped[0];

        if (firstActiveCard) {
          setActiveCard(firstActiveCard);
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
        // Log only safe, serializable parts of the axios error
        console.error('Error fetching cards (axios):', {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message,
        });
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
