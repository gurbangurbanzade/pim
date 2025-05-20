'use client';

import { useTranslations } from 'next-intl';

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
