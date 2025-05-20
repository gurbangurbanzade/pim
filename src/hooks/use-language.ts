'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

import { languageAction } from '@/app/action';

type LocaleItem = {
  name: string;
  code: string;
  place: number;
  default: boolean;
};

export function useLanguage() {
  const [locale, setLocale] = useState('tr');
  const pathName = usePathname();
  const [availableLocales, setAvailableLocales] = useState<LocaleItem[]>([]);

  useEffect(() => {
    setLocale(localStorage.getItem('locale') || 'tr');
    if (pathName.includes('auth')) return;
    const fetchLocales = async () => {
      const response = await languageAction();
      const items: LocaleItem[] = response?.data.items ?? [];

      const stored = localStorage.getItem('locale');
      const defaultLocale = stored || items.find(i => i.default)?.code || 'tr';

      setLocale(defaultLocale);
      setAvailableLocales(items);
    };

    fetchLocales();
  }, []);

  const changeLocale = (newLocale: string) => {
    setLocale(newLocale);
    localStorage.setItem('locale', newLocale);
    window.location.reload();
  };

  return {
    locale,
    availableLocales,
    changeLocale
  };
}
