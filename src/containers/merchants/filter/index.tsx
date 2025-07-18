'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
import FilterClearIcon from '@/components/icons/filter-clear-icon';
import SearchIcon from '@/components/icons/search-icon';

const FilterContainer = () => {
  const tCommon = useTranslations('common');
  const t = useTranslations('merchants');
  const router = useRouter();
  const searchParams = useSearchParams();

  const MERCHANT_OPTIONS = [
    { value: 'supplier', name: t('supplier') },
    { value: 'producer', name: t('producer') }
  ];
  const INCLUDE_OPTIONS = [
    { value: 'true', name: tCommon('actions.true') },
    { value: 'false', name: tCommon('actions.false') }
  ];
  const form = useForm({
    defaultValues: {
      id: searchParams.get('id') || '',
      productId: searchParams.get('productId') || '',
      name: searchParams.get('name') || '',
      taxNumber: searchParams.get('taxNumber') || '',
      email: searchParams.get('email') || '',
      phoneNumber: searchParams.get('phoneNumber') || '',
      merchantType: searchParams.get('merchantType') || '',
      include: searchParams.get('include') || ''
    }
  });

  const { control, reset, register, setValue } = form;

  const id = useWatch({ control, name: 'id' });
  const productId = useWatch({ control, name: 'productId' });
  const name = useWatch({ control, name: 'name' });
  const taxNumber = useWatch({ control, name: 'taxNumber' });
  const email = useWatch({ control, name: 'email' });
  const phoneNumber = useWatch({ control, name: 'phoneNumber' });
  const merchantType = useWatch({ control, name: 'merchantType' });
  const include = useWatch({ control, name: 'include' });

  const debouncedId = useDebounce(id, 300);
  const debouncedProductId = useDebounce(productId, 300);
  const debouncedName = useDebounce(name, 300);
  const debouncedTaxNumber = useDebounce(taxNumber, 300);
  const debouncedEmail = useDebounce(email, 300);
  const debouncedPhoneNumber = useDebounce(phoneNumber, 300);

  const updateQuery = (key: string, value?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    if (value && value !== '') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.replace(`/merchants?${params.toString()}`);
  };

  useEffect(() => {
    updateQuery('id', debouncedId);
  }, [debouncedId]);

  useEffect(() => {
    updateQuery('productId', debouncedProductId);
  }, [debouncedProductId]);

  useEffect(() => {
    updateQuery('name', debouncedName);
  }, [debouncedName]);

  useEffect(() => {
    updateQuery('taxNumber', debouncedTaxNumber);
  }, [debouncedTaxNumber]);

  useEffect(() => {
    updateQuery('email', debouncedEmail);
  }, [debouncedEmail]);

  useEffect(() => {
    updateQuery('phoneNumber', debouncedPhoneNumber);
  }, [debouncedPhoneNumber]);

  useEffect(() => {
    updateQuery('mechantType', merchantType);
  }, [merchantType]);
  useEffect(() => {
    updateQuery('include', include);
  }, [include]);

  const handleReset = () => {
    reset({
      id: '',
      productId: '',
      name: '',
      taxNumber: '',
      email: '',
      phoneNumber: '',
      merchantType: '',
      include: ''
    });
    router.replace('/merchants');
  };

  return (
    <FormProvider {...form}>
      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {/* ID */}
        <Input
          type="number"
          leftIcon={<SearchIcon />}
          placeholder={t('id')}
          {...register('id')}
        />

        {/* Product ID */}
        <Input
          type="number"
          leftIcon={<SearchIcon />}
          placeholder={t('productId')}
          {...register('productId')}
        />

        {/* Name */}
        <Input
          leftIcon={<SearchIcon />}
          placeholder={t('name')}
          {...register('name')}
        />
        {/* Type */}
        <Select
          value={merchantType}
          onValueChange={val => setValue('merchantType', val)}>
          <SelectTrigger>
            <SelectValue
              placeholder={tCommon('placeholders.select', {
                field: t('merchantType')
              })}
            />
          </SelectTrigger>
          <SelectContent>
            {MERCHANT_OPTIONS.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Tax Number */}
        <Input
          type="number"
          leftIcon={<SearchIcon />}
          placeholder={t('taxNumber')}
          {...register('taxNumber')}
        />

        {/* Email */}
        <Input
          leftIcon={<SearchIcon />}
          placeholder={t('email')}
          {...register('email')}
        />

        {/* Phone Number */}
        <Input
          type="number"
          leftIcon={<SearchIcon />}
          placeholder={t('phoneNumber')}
          {...register('phoneNumber')}
        />
        {/* Include */}
        <Select value={include} onValueChange={val => setValue('include', val)}>
          <SelectTrigger>
            <SelectValue
              placeholder={tCommon('placeholders.select', {
                field: t('include')
              })}
            />
          </SelectTrigger>
          <SelectContent>
            {INCLUDE_OPTIONS.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Reset Butonu */}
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
