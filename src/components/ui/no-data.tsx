export function NoData() {
  return (
    <div className="grid place-items-center">
      <div className="z-10 h-24 w-48 overflow-hidden rounded-md border bg-background">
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
        No data
      </span>
    </div>
  );
}
