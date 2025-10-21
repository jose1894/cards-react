import React from 'react';

interface CardStatusBadgeProps {
  status: 'current' | 'late_level_1' | 'late_level_2' | 'cancelled' | 'blocked';
}

export const CardStatusBadge: React.FC<CardStatusBadgeProps> = ({ status }) => {
  if (!status) return null;
  return (
    <div className="py-2 px-3 rounded-lg shadow-sm text-sm font-semibold">
      {status}
    </div>
  );
};

export default CardStatusBadge;
