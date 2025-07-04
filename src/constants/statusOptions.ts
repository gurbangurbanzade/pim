import { getTranslations } from 'next-intl/server';

export const STATUS_OPTIONS = [
  { value: 'active', labelKey: 'statusOptions.active' },
  { value: 'inactive', labelKey: 'statusOptions.inactive' },
  { value: 'draft', labelKey: 'statusOptions.draft' },
  { value: 'archived', labelKey: 'statusOptions.archived' }
];

export const getStatusOptions = (t: any, filterValues?: string[]) => {
  const filteredOptions = filterValues
    ? STATUS_OPTIONS.filter(opt => filterValues.includes(opt.value))
    : STATUS_OPTIONS;

  return filteredOptions.map(opt => ({
    value: opt.value,
    label: t(opt.labelKey)
  }));
};
