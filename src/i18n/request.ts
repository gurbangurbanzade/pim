import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';

import { DEFAULT_LOCALE } from '@/constants';

export default getRequestConfig(async () => {
  const defaultLocale = DEFAULT_LOCALE;
  const fallbackLocale = 'en';

  const cookieStore = await cookies();
  const locale = cookieStore.get('locale')?.value || defaultLocale;

  try {
    const messages = (await import(`../messages/${locale}.json`)).default;
    return {
      locale,
      messages
    };
  } catch (error) {
    const messages = (await import(`./../messages/${fallbackLocale}.json`))
      .default;
    return {
      locale: fallbackLocale,
      messages
    };
  }
});
