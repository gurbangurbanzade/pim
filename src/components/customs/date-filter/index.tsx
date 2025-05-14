'use client';

import * as React from 'react';
import { addDays, format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { DateRange } from 'react-day-picker';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';

interface DatePickerProps {
  initialStartDate?: string;
  initialEndDate?: string;
  onDateChange: (
    startDate: Date | undefined,
    endDate: Date | undefined
  ) => void;
}

export function DatePickerWithRange({
  initialStartDate,
  initialEndDate,
  onDateChange
}: DatePickerProps) {
  const [date, setDate] = React.useState<DateRange | undefined>(() => {
    if (initialStartDate && initialEndDate) {
      const from = addDays(new Date(initialStartDate), 0);
      const to = addDays(new Date(initialEndDate), 0);
      return { from, to };
    }
    return undefined;
  });

  const [isOpen, setIsOpen] = React.useState(false);
  const [tempSelection, setTempSelection] = React.useState<
    DateRange | undefined
  >(undefined);

  const handleOpenChange = (open: boolean) => {
    if (open) {
      setTempSelection(undefined);
    } else {
      if (tempSelection?.from && tempSelection?.to) {
        setDate(tempSelection);

        const from = tempSelection.from
          ? addDays(tempSelection.from, 0)
          : undefined;
        const to = tempSelection.to ? addDays(tempSelection.to, 0) : undefined;

        onDateChange(from, to);
      }
    }
    setIsOpen(open);
  };

  const handleSelect = (range: DateRange | undefined) => {
    setTempSelection(range);

    if (range?.from && range?.to) {
      setTimeout(() => {
        setIsOpen(false);
        setDate(range);

        const from = range.from ? addDays(range.from, 1) : undefined;
        const to = range.to ? addDays(range.to, 1) : undefined;

        onDateChange(from, to);
      }, 300); 
    }
  };

  const handleClearDates = () => {
    setDate(undefined);
    setTempSelection(undefined);
    onDateChange(undefined, undefined);
  };

  return (
    <div className="grid gap-2 relative">
      <Popover open={isOpen} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={'outline'}
            className={cn(
              'w-[300px] justify-start text-left font-normal',
              !date && 'text-muted-foreground'
            )}>
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, 'dd.MM.yyyy')} -{' '}
                  {format(date.to, 'dd.MM.yyyy')}
                </>
              ) : (
                format(date.from, 'dd.MM.yyyy')
              )
            ) : (
              <span>Tarih Aralığı Seçin</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="p-3 border-b border-border">
            <h3 className="text-sm font-medium">Tarih Aralığı Seçin</h3>
            <p className="text-xs text-muted-foreground">
              {tempSelection?.from
                ? tempSelection.to
                  ? 'Seçim tamamlandı'
                  : 'Bitiş tarihini seçin'
                : 'Başlangıç tarihini seçin'}
            </p>
          </div>
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={date?.from || new Date()}
            selected={tempSelection}
            onSelect={handleSelect}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>

      {date && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-1/2 -translate-y-1/2 h-5 w-5"
          onClick={e => {
            e.stopPropagation();
            handleClearDates();
          }}>
          <span className="sr-only">Clear dates</span>×
        </Button>
      )}
    </div>
  );
}
