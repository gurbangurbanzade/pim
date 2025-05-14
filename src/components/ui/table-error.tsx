import { OctagonX } from 'lucide-react';

export function TableError({ error }: { error: string | null }) {
  return (
    <div className="grid place-items-center">
      <div className="relative z-10 h-24 w-48 overflow-hidden rounded-md border bg-background">
        <OctagonX className="absolute top-10 right-2 z-10 h-8 w-8 text-danger " />
        <div className="flex h-6 items-center gap-x-[2px] border-b px-2">
          <div className="h-3 w-3 rounded-full bg-muted" />
          <div className="h-3 w-3 rounded-full bg-muted" />
          <div className="h-3 w-3 rounded-full bg-muted" />
        </div>

        <div className="h-full space-y-1 p-2">
          <div className="h-[10px] w-1/2 rounded-md bg-muted" />
          <div className="h-[10px] w-3/4 rounded-md bg-muted" />
          <div className="h-[10px] w-2/5 rounded-md bg-muted" />
        </div>
      </div>
      <div className="clip-ellipse -mt-3 h-6 w-64 bg-muted" />
      <span className="mt-2 text-sm font-medium text-muted-foreground">
        {error || 'Unknown error'}
      </span>
    </div>
  );
}
