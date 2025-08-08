export interface Card {
  card_number: string;
  expiry_date: string;
  balance: number;
  credit_limit: number;
  credit_limit_original?: number;
  status: string;
  card_blocked: boolean;
  due_amount: number;
  grace_period_end: string;
}
