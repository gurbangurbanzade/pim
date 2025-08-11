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

export const formatPrice = (
  price: string | number,
  decimalPlace: number = 2
) => {
  const priceNum = Number(price);

  if (priceNum == 0) return '0';
  else if (!price || isNaN(priceNum)) return '-';

  const isNegative = priceNum < 0;
  const priceStr = ((isNegative ? -1 : 1) * priceNum)
    .toFixed(12)
    .toString()
    .replace('.', ',');

  let integerPart = priceStr.split(',')[0];
  let decimalPart = priceStr.split(',')[1];
  let formattedPrice = '';
  while (integerPart.length > 3) {
    formattedPrice = `.${integerPart.slice(-3)}${formattedPrice}`;
    integerPart = integerPart.slice(0, -3);
  }
  integerPart = integerPart + formattedPrice;

  const howManyDecimalsWillBeAdded =
    integerPart.length > 3 ? Math.min(2, decimalPlace) : decimalPlace;
  decimalPart = decimalPart.slice(0, howManyDecimalsWillBeAdded);

  formattedPrice =
    (isNegative ? '-' : '') +
    integerPart +
    (decimalPart ? ',' + decimalPart : '');

  return formattedPrice;
};
export const formatPriceSafe = (value: number | string | undefined) => {
  if (value === undefined || value === null) return '';

  const stringValue =
    typeof value === 'number' ? value.toFixed(2) : String(value);

  return stringValue.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};
