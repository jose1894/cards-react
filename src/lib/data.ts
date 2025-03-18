
import { Transaction } from '@/components/TransactionHistory';

export interface CreditCardData {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  balance: number;
}

// Mock credit card data (ahora como línea de crédito)
export const cardData: CreditCardData = {
  cardNumber: 'LC-2023-8475-9631',
  cardHolder: 'LAURA MARTÍNEZ',
  expiryDate: '05/27',
  balance: 3254.67,
};

// Mock transaction data
export const transactionData: Transaction[] = [
  {
    id: 't1',
    date: '12 Oct 2023',
    description: 'Depósito Nómina',
    amount: 1850.00,
    type: 'income',
    category: 'salario',
  },
  {
    id: 't2',
    date: '10 Oct 2023',
    description: 'Mercadona S.A.',
    amount: 78.35,
    type: 'expense',
    category: 'alimentación',
  },
  {
    id: 't3',
    date: '08 Oct 2023',
    description: 'Netflix',
    amount: 12.99,
    type: 'expense',
    category: 'entretenimiento',
  },
  {
    id: 't4',
    date: '07 Oct 2023',
    description: 'El Corte Inglés',
    amount: 156.78,
    type: 'expense',
    category: 'ropa',
  },
  {
    id: 't5',
    date: '05 Oct 2023',
    description: 'Transferencia recibida',
    amount: 250.00,
    type: 'income',
    category: 'transferencia',
  },
  {
    id: 't6',
    date: '03 Oct 2023',
    description: 'Spotify Premium',
    amount: 9.99,
    type: 'expense',
    category: 'entretenimiento',
  },
  {
    id: 't7',
    date: '01 Oct 2023',
    description: 'Repsol',
    amount: 65.43,
    type: 'expense',
    category: 'transporte',
  },
  {
    id: 't8',
    date: '28 Sept 2023',
    description: 'El Rincón de María',
    amount: 42.50,
    type: 'expense',
    category: 'restaurante',
  },
  {
    id: 't9',
    date: '25 Sept 2023',
    description: 'Iberdrola',
    amount: 84.67,
    type: 'expense',
    category: 'servicios',
  },
  {
    id: 't10',
    date: '22 Sept 2023',
    description: 'Devolución Hacienda',
    amount: 327.82,
    type: 'income',
    category: 'impuestos',
  },
];
