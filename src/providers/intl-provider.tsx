'use client';

import { useEffect, useState } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { useLanguage } from '@/hooks/use-language';

export default function IntlProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const { locale } = useLanguage();
  const [messages, setMessages] = useState<any>(null);

  useEffect(() => {
    import(`@/messages/${locale}.json`)
      .then(mod => setMessages(mod))
      .catch(() => console.error(`No messages found for locale: ${locale}`));
  }, [locale]);

  if (!messages) return null;

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
