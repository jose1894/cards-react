import React from 'react';

interface Props { status: 'active' | 'inactive' | 'pending' | 'blocked' }

export const CardStatusBadge: React.FC<Props> = ({ status }) => {
  const labelMap: Record<string, string> = {
    active: 'Activa',
    inactive: 'Inactiva',
    pending: 'Pendiente',
    blocked: 'Bloqueada'
  };

  const colorClass = status === 'active' ? 'bg-green-100 text-green-800' :
    status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
    status === 'blocked' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800';

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${colorClass}`}>
      {labelMap[status] || status}
    </span>
  );
};

export default CardStatusBadge;
