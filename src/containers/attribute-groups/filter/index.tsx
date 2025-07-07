'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterXIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import { useDebounce } from '@/hooks/use-debounce';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import SearchIcon from '@/components/icons/search-icon';

const FilterContainer = () => {
  const tCommon = useTranslations('common');
  const t = useTranslations('attributeGroups');
  const router = useRouter();
  const searchParams = useSearchParams();

  const form = useForm({
    defaultValues: {
      name: searchParams.get('name') || '',
      status: searchParams.get('status') || ''
    }
  });

  const { control, reset, register, setValue } = form;

  const name = useWatch({ control, name: 'name' });
  const status = useWatch({ control, name: 'status' });
  const debouncedName = useDebounce(name, 300);

  const updateQuery = (key: string, value?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    if (value && value !== '') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.replace(`/attribute-groups?${params.toString()}`);
  };

  useEffect(() => {
    if (debouncedName && debouncedName.length >= 3) {
      updateQuery('name', debouncedName);
    } else if (!debouncedName) {
      updateQuery('name', '');
    }
  }, [debouncedName]);

  useEffect(() => {
    updateQuery('status', status);
  }, [status]);

  const handleReset = () => {
    reset({
      name: '',
      status: ''
    });
    router.replace('/attribute-groups');
  };

  const STATUS_OPTIONS = [
    { value: 'active', label: t('statusOptions.active') },
    { value: 'draft', label: t('statusOptions.draft') },
    { value: 'archived', label: t('statusOptions.archived') }
  ];

  return (
    <FormProvider {...form}>
      <div className="grid grid-cols-[1fr,auto] gap-x-6 items-end">
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {/* Name */}
          <Input
            leftIcon={<SearchIcon />}
            placeholder={tCommon('placeholders.searchInTable')}
            {...register('name')}
          />

          {/* Status */}
          <Select value={status} onValueChange={val => setValue('status', val)}>
            <SelectTrigger>
              <SelectValue
                placeholder={tCommon('placeholders.select', {
                  field: t('status')
                })}
              />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Reset Button */}
        <Button
          type="button"
          disabled={searchParams.size < 1}
          variant="outline"
          onClick={handleReset}>
          <FilterXIcon className="!w-5 !h-5" />
        </Button>
      </div>
    </FormProvider>
  );
};

export default FilterContainer;
