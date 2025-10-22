import { useContext } from 'react';
import { CardContext } from '@/features/cards/context/CardContextValue';
import type { CardContextType } from '@/features/cards/context/CardContextValue';

export const useCard = (): CardContextType => useContext(CardContext) as CardContextType;
