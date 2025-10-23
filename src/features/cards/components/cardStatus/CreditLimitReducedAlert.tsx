import React from 'react';

interface Props { originalLimit: number; currentLimit: number }

export const CreditLimitReducedAlert: React.FC<Props> = ({ originalLimit, currentLimit }) => {
  return <div className="text-sm">Límite original: {originalLimit} - Actual: {currentLimit}</div>;
};

export default CreditLimitReducedAlert;
