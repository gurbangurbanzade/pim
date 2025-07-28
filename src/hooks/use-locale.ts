import { useEffect, useMemo, useState } from 'react';

import { DEFAULT_LOCALE } from '@/constants';
import { PlaceType } from '@/types/enums/common';

import { useLanguageSettings } from './use-language-settings';

export function useLocale(placeType: PlaceType = PlaceType.WEB) {
  const { settingsLocales } = useLanguageSettings(placeType);

  const defaultLocale = useMemo(() => {
    if (!settingsLocales || !settingsLocales.length) return DEFAULT_LOCALE;
    return (
      settingsLocales.find(locale => locale.isDefault)?.code ||
      settingsLocales[0]?.code ||
      DEFAULT_LOCALE
    );
  }, [settingsLocales]);

  const [activeLocale, setActiveLocale] = useState(defaultLocale);

  useEffect(() => {
    setActiveLocale(defaultLocale);
  }, [defaultLocale]);

  return { settingsLocales, activeLocale, setActiveLocale };
}
