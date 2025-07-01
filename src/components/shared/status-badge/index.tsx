'use client';

import React from 'react';

type StatusType =
  | 'active'
  | 'inactive'
  | 'draft'
  | 'archived'
  | 'true'
  | 'false';

const statusStyles: Record<StatusType, string> = {
  active: 'bg-[#DCFCE7] text-[#367C50]',
  inactive: 'bg-[#FFD0D0] text-[#EF4444]',
  draft: 'bg-[#FEF9C3] text-[#8A561A]',
  archived: 'bg-gray-100 text-gray-800',
  true: 'bg-green-100 text-green-800',
  false: 'bg-red-100 text-red-800'
};

type Props = {
  status: StatusType;
  label: string;
};

const StatusBadge: React.FC<Props> = ({ status, label }) => {
  return (
    <span
      className={`inline-flex items-center px-3 py-2 rounded text-xs font-medium ${statusStyles[status]}`}>
      {label}
    </span>
  );
};

export default StatusBadge;
