import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';

export default getRequestConfig(async () => {
  const defaultLocale = 'tr';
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
