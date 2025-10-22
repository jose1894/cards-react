import { useContext } from 'react';
import { CardContext } from './CardContextValue';

export const useCard = () => useContext(CardContext);
