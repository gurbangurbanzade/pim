'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterXIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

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
import SearchIcon from '@/components/icons/search-icon';
import { getProductFamiliesWithNameAction } from '@/app/(protected)/(sidebar)/products/actions';

type Props = {
  productFamilies: TProductFamily[];
};

const FilterContainer = ({ productFamilies }: Props) => {
  const t = useTranslations('products');
  const tCommon = useTranslations('common');
  const { locale } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();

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
    if (value && value !== '') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.replace(`/products?${params.toString()}`);
  };

  useEffect(() => {
    if (debouncedQ && debouncedQ.length >= 3) {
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

  const STATUS_OPTIONS = [
    { value: 'active', label: t('statusOptions.active') },
    { value: 'draft', label: t('statusOptions.draft') },
    { value: 'archived', label: t('statusOptions.archived') }
  ];

  return (
    <FormProvider {...form}>
      <div className="grid grid-cols-[1fr,auto] gap-x-4 items-end">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3">
          {/* Genel Arama */}
          <Input
            leftIcon={<SearchIcon />}
            placeholder={tCommon('placeholders.searchInTable')}
            {...form.register('q')}
          />

          {/* Status */}
          {/* <Select
            value={status}
            onValueChange={val => form.setValue('status', val)}>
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
          </Select> */}
          <AutocompleteSelect
            name="status"
            defaultValue={status}
            defaultOptions={STATUS_OPTIONS}
            placeholder={tCommon('placeholders.search', {
              field: t('status')
            })}
            fetchOptions={fetchProductFamilyOptions}
          />

          {/* Product Family */}
          <AutocompleteSelect
            name="familyId"
            defaultValue={familyId}
            defaultOptions={defaultProductFamilyOptions}
            placeholder={tCommon('placeholders.search', {
              field: t('productFamily')
            })}
            fetchOptions={fetchProductFamilyOptions}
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
