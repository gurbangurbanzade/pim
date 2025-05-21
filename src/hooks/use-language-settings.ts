'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

import { languageSettingsAction } from '@/app/action';

type LocaleItem = {
  id: number;
  name: string;
  code: string;
  flag: string;
  status: boolean;
  isDefault: boolean;
};

export function useLanguageSettings() {
  const pathName = usePathname();
  const [settingsLocales, setSettingLocales] = useState<LocaleItem[]>([]);

  useEffect(() => {
    if (pathName.includes('auth')) return;
    const fetchLocales = async () => {
      const res = await languageSettingsAction();
      const items: LocaleItem[] = res?.data?.items || [];
      setSettingLocales(items);
    };

    fetchLocales();
  }, []);

  return {
    settingsLocales
  };
}
