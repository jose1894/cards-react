
import { Transaction } from '@/components/TransactionHistory';

export interface CreditCardData {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  balance: number;
  creditLimit: number;
  availableCredit: number;
  pendingDebt: number;
}

// Mock credit card data (línea de crédito)
export const cardData: CreditCardData = {
  cardNumber: 'CRED-4872',
  cardHolder: 'LAURA MARTÍNEZ',
  expiryDate: '05/27',
  balance: 3254.67,
  creditLimit: 5000.00,
  availableCredit: 1745.33,
  pendingDebt: 0.00,
};

// Mock transaction data
export const transactionData: Transaction[] = [];
// export const transactionData: Transaction[] = [
//   {
//     id: 't1',
//     date: '12 Oct 2023',
//     description: 'Depósito Nómina',
//     amount: 1850.00,
//     type: 'income',
//     category: 'salario',
//     balanceAfter: 3254.67
//   },
//   {
//     id: 't2',
//     date: '10 Oct 2023',
//     description: 'Mercadona S.A.',
//     amount: 78.35,
//     type: 'expense',
//     category: 'alimentación',
//     balanceAfter: 1404.67
//   },
//   {
//     id: 't3',
//     date: '08 Oct 2023',
//     description: 'Netflix',
//     amount: 12.99,
//     type: 'expense',
//     category: 'entretenimiento',
//     balanceAfter: 1483.02
//   },
//   {
//     id: 't4',
//     date: '07 Oct 2023',
//     description: 'El Corte Inglés',
//     amount: 156.78,
//     type: 'expense',
//     category: 'ropa',
//     balanceAfter: 1496.01
//   },
//   {
//     id: 't5',
//     date: '05 Oct 2023',
//     description: 'Transferencia recibida',
//     amount: 250.00,
//     type: 'income',
//     category: 'transferencia',
//     balanceAfter: 1652.79
//   },
//   {
//     id: 't6',
//     date: '03 Oct 2023',
//     description: 'Extensión de crédito',
//     amount: 500.00,
//     type: 'credit',
//     category: 'extensión',
//     balanceAfter: 1402.79
//   },
//   {
//     id: 't7',
//     date: '01 Oct 2023',
//     description: 'Repsol',
//     amount: 65.43,
//     type: 'expense',
//     category: 'transporte',
//     balanceAfter: 902.79
//   },
//   {
//     id: 't8',
//     date: '28 Sept 2023',
//     description: 'Pago de deuda',
//     amount: 350.00,
//     type: 'payment',
//     category: 'deuda',
//     balanceAfter: 968.22
//   },
//   {
//     id: 't9',
//     date: '25 Sept 2023',
//     description: 'Iberdrola',
//     amount: 84.67,
//     type: 'expense',
//     category: 'servicios',
//     balanceAfter: 1318.22
//   },
//   {
//     id: 't10',
//     date: '22 Sept 2023',
//     description: 'Devolución Hacienda',
//     amount: 327.82,
//     type: 'income',
//     category: 'impuestos',
//     balanceAfter: 1402.89
//   },
// ];

// Mock usuarios (para la autenticación)
export interface User {
  id: string;
  firstname: string;
  lastname: string;
  full_name: string;
  email: string;
  password: string;
}

export const users: User[] = [
  {
    id: 'user1',
    firstname: 'Laura',
    lastname: 'Martínez',
    full_name: 'Laura Martínez',
    email: 'laura@ejemplo.com',
    password: '123456',
  },
];
