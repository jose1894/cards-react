import React from 'react';

interface PenaltyFeeNoticeProps { penaltyFee: number }

export const PenaltyFeeNotice: React.FC<PenaltyFeeNoticeProps> = ({ penaltyFee }) => {
  return <div className="text-sm">Multa pendiente: <strong>{penaltyFee}</strong></div>;
};

export default PenaltyFeeNotice;
