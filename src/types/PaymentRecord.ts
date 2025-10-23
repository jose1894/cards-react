import { Transaction } from './Transaction';

export interface PaymentRecord {
  id: number | string;
  user_id?: number | string;
  card_id?: number | string;
  amount: number;
  amount_bs?: number;
  rate?: number;
  payment_date?: string;
  status?: 'pending' | 'approved' | 'rejected' | string;
  payment_method?: string | null;
  bank_reference?: string | null;
  description?: string | null;
  rejection_reason?: string | null;
  created_at?: string;
  updated_at?: string;
  scheduled_payment_id?: number | string;
  scheduledPaymentId?: number | string;
  transaction?: Transaction | null;
  exchange_rate?: number;
  [k: string]: unknown;
}

export default PaymentRecord;
