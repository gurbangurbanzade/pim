'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

import { DEFAULT_LOCALE } from '@/constants';
import { PlaceType } from '@/types/enums/common';
import { languageAction } from '@/app/action';

type LocaleItem = {
  name: string;
  code: string;
  place: number;
  default: boolean;
};

export function useLanguage(place: PlaceType) {
  const [locale, setLocale] = useState(DEFAULT_LOCALE);
  const pathName = usePathname();
  const [availableLocales, setAvailableLocales] = useState<LocaleItem[]>([]);

  useEffect(() => {
    setLocale(localStorage.getItem('locale') || DEFAULT_LOCALE);
    if (pathName.includes('auth')) return;
    const fetchLocales = async () => {
      const res = await languageAction(place);
      const items: LocaleItem[] = res?.data?.items || [];

      setAvailableLocales(items);

      const cookieLocale =
        document.cookie
          .split('; ')
          .find(row => row.startsWith('locale='))
          ?.split('=')[1] ||
        items.find(i => i.default)?.code ||
        DEFAULT_LOCALE;

      setLocale(cookieLocale);
    };

    fetchLocales();
  }, []);

  const changeLocale = (newLocale: string) => {
    document.cookie = `locale=${newLocale}; path=/; max-age=31536000`; // 1 il
    setLocale(newLocale);
    window.location.reload();
  };

  return {
    locale,
    availableLocales,
    changeLocale
  };
}
