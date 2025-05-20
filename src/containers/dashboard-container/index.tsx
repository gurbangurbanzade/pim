import { getTranslations } from 'next-intl/server';

const DashboardContainer = async () => {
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
