export interface Transaction {
  id: number | string;
  transaction_date?: string;
  card_id?: number | string;
  description?: string | null;
  amount: number;
  type?: 'debit' | 'credit' | string;
  category?: string;
  balanceAfter?: number;
  status?: string;
  reference?: string | null;
  created_at?: string;
  updated_at?: string;
  [k: string]: unknown;
}

export default Transaction;
