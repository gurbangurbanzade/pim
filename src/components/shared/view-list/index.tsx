import React from 'react';

type TProps = {
  data: {
    label: string;
    value?: string | number | boolean | null;
  }[];
};

export function ViewList({ data }: TProps) {
  return (
    <div className=" grid md:grid-cols-2 gap-x-8 gap-y-4">
      {data.map(({ value, label }, idx) => (
        <div
          key={`${label}-${idx}`}
          className="flex justify-between border-b pb-4 text-sm">
          <span className="text-muted-foreground ">{label}</span>
          <span
            dangerouslySetInnerHTML={{
              __html: value
                ? typeof value === 'string'
                  ? value
                  : String(value)
                : '-'
            }}
            className="text-right"
          />
        </div>
      ))}
    </div>
  );
}
