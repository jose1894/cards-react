import { useMemo } from 'react';

interface CardData {
  payment_status: string;
  card_blocked: boolean;
  due_amount: number;
  grace_period_end: string;
  late_since: string;
  penalty_fee?: number; // Asumiendo que penalty_fee puede existir
}

export const useCardStatus = (cardData: CardData) => {
  const {
    payment_status,
    card_blocked,
    due_amount,
    grace_period_end,
    late_since,
    penalty_fee = 0,
  } = cardData;

  const isBlocked = card_blocked;
  const statusLevel = useMemo(() => {
    if (late_since) {
      const lateDate = new Date(late_since);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - lateDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      console.log('DiffDays: '+ diffDays + ', Diff time:' + diffTime + ', payment_status: ' + payment_status);
      if (diffDays > 6) {
        return 'late_level_2';
      }
    }
    return payment_status;
  }, [payment_status, late_since]);

  const daysRemaining = useMemo(() => {
    if (!grace_period_end) return 0;
    const difference = +new Date(grace_period_end) - +new Date();
    return difference > 0 ? Math.ceil(difference / (1000 * 60 * 60 * 24)) : 0;
  }, [grace_period_end]);

  const formattedDueAmount = useMemo(() => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD'
    }).format(Math.abs(due_amount));
  }, [due_amount]);

  return {
    isBlocked,
    statusLevel,
    daysRemaining,
    formattedDueAmount,
    penalty_fee,
    late_since,
  };
};
