'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterXIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form';

import { getOptions } from '@/constants/options';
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
import FilterClearIcon from '@/components/icons/filter-clear-icon';
import SearchIcon from '@/components/icons/search-icon';

const FilterContainer = () => {
  const tCommon = useTranslations('common');
  const t = useTranslations('attributeGroups');
  const router = useRouter();
  const searchParams = useSearchParams();

  const STATUS_OPTIONS = getOptions(t, ['active', 'draft', 'archived']);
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
    if (debouncedName && debouncedName.length >= 2) {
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

  return (
    <FormProvider {...form}>
      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {/* Name */}
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <Input
              clearable
              type="text"
              leftIcon={<SearchIcon />}
              placeholder={tCommon('placeholders.searchInTable')}
              {...field}
            />
          )}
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
        <Button
          type="button"
          disabled={searchParams.size < 1}
          variant="ghost"
          className="w-fit hover:bg-transparent p-0"
          onClick={handleReset}>
          <FilterClearIcon className="scale-[1.20]" />
        </Button>
      </div>
    </FormProvider>
  );
};

export default FilterContainer;
