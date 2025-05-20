// 'use client';

import { cookies } from 'next/headers';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { useLanguage } from '@/hooks/use-language';

const DashboardContainer = async () => {
  // const t = useTranslations('dashboard-page');

  const t = await getTranslations('dashboard-page');

  return (
    <>
      Dashboard
      <div> {t('title')}</div>
      <div>{t('description')}</div>
    </>
  );
};

export default DashboardContainer;
