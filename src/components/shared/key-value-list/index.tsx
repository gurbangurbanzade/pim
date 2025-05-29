import React from 'react';

type TProps = {
  data: object;
};

export function KeyValueList({ data }: TProps) {
  return (
    <div className="space-y-4">
      {Object.entries(data).map(([key, value]) => (
        <div key={key} className="flex justify-between border-t pt-4 text-sm">
          <span className="text-muted-foreground ">
            {key.replace(/_/g, ' ')}
          </span>
          <span className="text-right">{value || '-'}</span>
        </div>
      ))}
    </div>
  );
}
