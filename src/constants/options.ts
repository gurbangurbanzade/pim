export const STATUS_OPTIONS = [
  { value: 'active', labelKey: 'statusOptions.active' },
  { value: 'inactive', labelKey: 'statusOptions.inactive' },
  { value: 'suspended', labelKey: 'statusOptions.suspended' },
  { value: 'draft', labelKey: 'statusOptions.draft' },
  { value: 'archived', labelKey: 'statusOptions.archived' },
  { value: 'web', labelKey: 'placeOptions.web' },
  { value: 'panel', labelKey: 'placeOptions.panel' },
  { value: 'both', labelKey: 'placeOptions.both' }
];

export const ATTRIBUTE_TYPE_OPTIONS = [
  { value: 'text', labelKey: 'typeOptions.text' },
  { value: 'number', labelKey: 'typeOptions.number' },
  { value: 'boolean', labelKey: 'typeOptions.boolean' },
  { value: 'image', labelKey: 'typeOptions.image' },
  { value: 'file', labelKey: 'typeOptions.file' },
  { value: 'date', labelKey: 'typeOptions.date' },
  { value: 'select', labelKey: 'typeOptions.select' }
];

export const getOptions = (t: any, filterValues?: string[], type?: string) => {
  if (type === 'ATTRIBUTE_TYPE') {
    const filteredOptions = filterValues
      ? ATTRIBUTE_TYPE_OPTIONS.filter(opt => filterValues.includes(opt.value))
      : ATTRIBUTE_TYPE_OPTIONS;
    return filteredOptions.map(opt => ({
      value: opt.value,
      label: t(opt.labelKey)
    }));
  }
  const filteredOptions = filterValues
    ? STATUS_OPTIONS.filter(opt => filterValues.includes(opt.value))
    : STATUS_OPTIONS;
  return filteredOptions.map(opt => ({
    value: opt.value,
    label: t(opt.labelKey)
  }));
};
