'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form';

import { getOptions } from '@/constants/options';
import { PlaceType } from '@/types/enums/common';
import { TProductFamily } from '@/types/product.type';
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
import { getProductFamiliesWithNameAction } from '@/app/(protected)/(sidebar)/products/actions';

type Props = {
  productFamilies: TProductFamily[];
};

const FilterContainer = ({ productFamilies }: Props) => {
  const t = useTranslations('products');
  const tCommon = useTranslations('common');
  const { locale } = useLanguage(PlaceType.WEB);
  const [resetKey, setResetKey] = React.useState(0);
  const router = useRouter();
  const searchParams = useSearchParams();
  const STATUS_OPTIONS = getOptions(t, ['active', 'draft', 'archived']);
  const form = useForm({
    defaultValues: {
      q: searchParams.get('q') || '',
      status: searchParams.get('status') || '',
      familyId: searchParams.get('familyId') || ''
    }
  });

  const { reset, control } = form;

  const q = useWatch({ control, name: 'q' });
  const status = useWatch({ control, name: 'status' });
  const familyId = useWatch({ control, name: 'familyId' });

  const debouncedQ = useDebounce(q, 300);

  const updateURL = (key: string, value?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    if (value && value !== '') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.replace(`/products?${params.toString()}`);
  };

  useEffect(() => {
    if (debouncedQ && debouncedQ.length >= 2) {
      updateURL('q', debouncedQ);
    } else if (!debouncedQ) {
      updateURL('q', '');
    }
  }, [debouncedQ]);

  useEffect(() => {
    updateURL('status', status);
  }, [status]);

  useEffect(() => {
    updateURL('familyId', familyId);
  }, [familyId]);

  const handleReset = () => {
    reset({
      q: '',
      status: '',
      familyId: ''
    });
    setResetKey(prev => prev + 1);
    router.replace('/products');
  };

  const defaultProductFamilyOptions =
    productFamilies?.map(pf => ({
      value: pf.id || '',
      label: pf.name?.find(n => n.locale === locale)?.value || ''
    })) || [];

  const fetchProductFamilyOptions = async (query: string) => {
    const result = await getProductFamiliesWithNameAction(query);
    if (!result?.success || !result?.data?.items) return [];
    return result.data.items.map((item: any) => ({
      value: item.id,
      label: item.name?.find((n: any) => n.locale === locale)?.value || ''
    }));
  };

  return (
    <FormProvider {...form}>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
        <Controller
          name="q"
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

        <Select
          value={status}
          onValueChange={val => form.setValue('status', val)}>
          <SelectTrigger>
            <SelectValue
              className="radix-placeholder:text-red-400"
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

        {/* Product Family */}
        <AutocompleteSelect
          key={resetKey}
          name="familyId"
          defaultValue={
            productFamilies
              ?.find(f => String(f.id) === familyId)
              ?.name?.find(n => n.locale === locale)?.value
          }
          defaultOptions={defaultProductFamilyOptions}
          placeholder={tCommon('placeholders.search', {
            field: t('productFamily')
          })}
          fetchOptions={fetchProductFamilyOptions}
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
    </FormProvider>
  );
};

export default FilterContainer;
