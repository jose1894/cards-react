// contexts/CardContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserService } from '@/services/User';
import { useAuth } from './AuthContext';
import { toast } from '@/hooks/use-toast';

type CardStatus = 'active' | 'inactive' | 'pending' | 'blocked';

function mapStatus(status: number): CardStatus {
  switch (status) {
    case 1: return 'active';
    case 2: return 'inactive';
    case 3: return 'pending';
    case 4: return 'blocked';
    default: return 'inactive';
  }
}

interface Card {
  id: string;
  card_number: string;
  balance: number;
  credit_limit: number;
  debt: number;
  expiry_date: string;
  status: CardStatus; // Cambiado a tipo string
  transactions: any[];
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
  const { getCards } = UserService();

  const fetchCards = async () => {
    try {
      setLoading(true);
      const cardsData = await getCards();
      
      if (cardsData && cardsData.length > 0) {
        // console.log('refresh')
        setCards(cardsData);
        // const firstActiveCard = cardsData.find(card => card.status === 'active') || null;
        const firstActiveCard = cardsData[0] || null;
        // const firstActiveCard = cardsData.find(card => card.is_active) || null;
        let activeCard;
        if (firstActiveCard){
          activeCard = {
            ...firstActiveCard,
            status: mapStatus(parseInt(firstActiveCard.is_active)),
          }
        }
        setActiveCard(activeCard);
      } else {
        setCards([]);
        setActiveCard(null);
      }
    } catch (err) {
      setError('Error al cargar las tarjetas');
      console.error('Error fetching cards:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCards();
    }
  }, [user]);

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

export const useCard = () => useContext(CardContext);