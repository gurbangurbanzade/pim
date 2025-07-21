'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form';
import { toast } from 'react-toastify';

import { getOptions } from '@/constants/options';
import { useDebounce } from '@/hooks/use-debounce';
import { useLanguage } from '@/hooks/use-language';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import AutocompleteSelect from '@/components/customs/autocomplete-select';
import FilterClearIcon from '@/components/icons/filter-clear-icon';
import SearchIcon from '@/components/icons/search-icon';
import { getAttributeGroupsWithNameAction } from '@/app/(protected)/(sidebar)/attributes/actions';
import { PlaceType } from '@/types/enums/common';

const FilterContainer = () => {
  const tCommon = useTranslations('common');
  const t = useTranslations('attributes');
  const searchParams = useSearchParams();
  const { locale } = useLanguage(PlaceType.WEB);
  const router = useRouter();
  const STATUS_OPTIONS = getOptions(t, ['active', 'draft', 'archived']);
  const ATTRIBUTE_TYPE_OPTIONS = getOptions(
    t,
    ['text', 'number', 'boolean', 'image', 'file', 'date', 'select'],
    'ATTRIBUTE_TYPE'
  );

  const form = useForm({
    defaultValues: {
      name: searchParams.get('name') || '',
      status: searchParams.get('status') || '',
      attributeType: searchParams.get('attributeType') || '',
      attributeGroupId: searchParams.get('attributeGroupId') || ''
    }
  });

  const { control, reset, register, setValue } = form;

  const name = useWatch({ control, name: 'name' });
  const status = useWatch({ control, name: 'status' });
  const attributeType = useWatch({ control, name: 'attributeType' });
  const attributeGroupId = useWatch({ control, name: 'attributeGroupId' });

  const debouncedName = useDebounce(name, 300);

  const updateQuery = (key: string, value?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    if (value && value !== '') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.replace(`/attributes?${params.toString()}`);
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

  useEffect(() => {
    updateQuery('attributeType', attributeType);
  }, [attributeType]);

  useEffect(() => {
    updateQuery('attributeGroupId', attributeGroupId);
  }, [attributeGroupId]);

  const handleReset = () => {
    reset({
      name: '',
      status: '',
      attributeType: '',
      attributeGroupId: ''
    });
    router.replace('/attributes');
  };

  const fetchAttributeGroupOptions = async (query: string) => {
    const result = await getAttributeGroupsWithNameAction(query);
    if (!result?.success || !result?.data?.items) {
      toast.error(
        result?.message ||
          tCommon('messages.fetchError', {
            field: t('group')
          })
      );
      return [];
    }
    return result.data.items.map((item: any) => ({
      value: item.id,
      label: item.name?.find((n: any) => n.locale === locale)?.value || ''
    }));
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

        {/* Attribute Type */}
        <Select
          value={attributeType}
          onValueChange={val => setValue('attributeType', val)}>
          <SelectTrigger>
            <SelectValue
              placeholder={tCommon('placeholders.select', {
                field: t('type')
              })}
            />
          </SelectTrigger>
          <SelectContent>
            {ATTRIBUTE_TYPE_OPTIONS.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Attribute Group */}
        <AutocompleteSelect
          name="attributeGroupId"
          defaultValue={attributeGroupId}
          fetchOptions={fetchAttributeGroupOptions}
          placeholder={tCommon('placeholders.search', {
            field: t('group')
          })}
        />

        <Button
          type="button"
          disabled={searchParams.size < 1}
          variant="ghost"
          className="w-fit hover:bg-transparent p-0"
          onClick={handleReset}>
          <FilterClearIcon className="scale-[1.20]" />
        </Button>
      </div>

      {/* Reset Button */}
    </FormProvider>
  );
};

export default FilterContainer;
