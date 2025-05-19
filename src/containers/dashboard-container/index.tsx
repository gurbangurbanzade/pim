'use client';

import { useTranslations } from 'next-intl';

import { useLanguage } from '@/hooks/use-language';

interface IProps {}
const DashboardContainer = ({}: IProps) => {
  const t = useTranslations('dashboard-page');

  return (
    <>
      Dashboard
      <div> {t('title')}</div>
      <div>{t('description')}</div>
    </>
  );
};

export default DashboardContainer;
