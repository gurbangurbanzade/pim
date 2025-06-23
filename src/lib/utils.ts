import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getCurrencySymbolByCode(
  code: string,
  defaultSymbol: string = '$'
): string {
  const currencySymbols: Record<string, string> = {
    TR: '₺',
    TRY: '₺',
    USD: '$',
    EUR: '€',
    GBP: '£',
    JPY: '¥',
    AUD: 'A$',
    CAD: 'C$',
    CHF: 'CHF',
    CNY: '¥',
    SEK: 'kr',
    NZD: 'NZ$'
  };

  return currencySymbols[code.toUpperCase()] || defaultSymbol;
}
