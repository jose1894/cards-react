export interface Transaction {
  id: string;
  transaction_date: string;
  description: string;
  amount: number | string;
  type: string;
  category: string;
  balanceAfter: number;
  status: string;
}
