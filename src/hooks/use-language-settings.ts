'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

import { PlaceType } from '@/types/enums/common';
import { languageAction } from '@/app/action';

type LocaleItem = {
  id: number;
  name: string;
  code: string;
  flag: string;
  status: boolean;
  default: boolean;
};

export function useLanguageSettings(place: PlaceType) {
  const pathName = usePathname();
  const [settingsLocales, setSettingLocales] = useState<LocaleItem[]>([]);

  useEffect(() => {
    if (pathName.includes('auth')) return;
    const fetchLocales = async () => {
      const res = await languageAction(place);
      const items: LocaleItem[] = res?.data?.items || [];
      setSettingLocales(items);
    };

    fetchLocales();
  }, []);

  return {
    settingsLocales
  };
}
