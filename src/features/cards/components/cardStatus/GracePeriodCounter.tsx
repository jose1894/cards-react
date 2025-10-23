import React from 'react';

interface GracePeriodCounterProps { endDate: string }

export const GracePeriodCounter: React.FC<GracePeriodCounterProps> = ({ endDate }) => {
  return <div className="text-sm">Grace ends: {endDate ? new Date(endDate).toLocaleDateString() : '-'}</div>;
};

export default GracePeriodCounter;
