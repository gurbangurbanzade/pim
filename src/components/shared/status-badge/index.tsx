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
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-red-100 text-red-800',
  draft: 'bg-yellow-100 text-yellow-800',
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
      className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium ${statusStyles[status]}`}>
      {label}
    </span>
  );
};

export default StatusBadge;
