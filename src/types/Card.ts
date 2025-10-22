import { Transaction } from './Transaction';

export interface Card {
  id: string | number;
  card_number: string;
  balance: number;
  credit_limit: number;
  credit_limit_original?: number;
  debt?: number;
  expiry_date?: string;
  is_active?: string | number;
  status?: string;
  transactions?: Transaction[];
  card_blocked?: boolean;
  due_amount?: number;
  grace_period_end?: string;
  [k: string]: unknown;
}

