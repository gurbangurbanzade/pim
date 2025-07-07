'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterXIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { toast } from 'react-toastify';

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
import SearchIcon from '@/components/icons/search-icon';
import { getAttributeGroupsWithNameAction } from '@/app/(protected)/(sidebar)/attributes/actions';

const FilterContainer = () => {
  const tCommon = useTranslations('common');
  const t = useTranslations('attributes');
  const searchParams = useSearchParams();
  const { locale } = useLanguage();
  const router = useRouter();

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
    if (debouncedName && debouncedName.length >= 3) {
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

  const ATTRIBUTE_TYPE_OPTIONS = [
    { value: 'text', label: t('typeOptions.text') },
    { value: 'number', label: t('typeOptions.number') },
    { value: 'boolean', label: t('typeOptions.boolean') },
    { value: 'image', label: t('typeOptions.image') },
    { value: 'file', label: t('typeOptions.file') },
    { value: 'date', label: t('typeOptions.date') },
    { value: 'select', label: t('typeOptions.select') }
  ];

  const STATUS_OPTIONS = [
    { value: 'active', label: t('statusOptions.active') },
    { value: 'draft', label: t('statusOptions.draft') },
    { value: 'archived', label: t('statusOptions.archived') }
  ];

  return (
    <FormProvider {...form}>
      <div className="grid grid-cols-[1fr,auto] gap-x-4 items-end">
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {/* Name */}
          <Input
            leftIcon={<SearchIcon />}
            placeholder={tCommon('placeholders.enter', {
              field: t('name')
            })}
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
