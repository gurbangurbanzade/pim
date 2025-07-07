'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterXIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import { TPrice } from '@/types/price.type';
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

type TProps = {
  priceLists: TPrice[];
};

const CatalogsFilter = ({ priceLists }: TProps) => {
  const tCommon = useTranslations('common');
  const t = useTranslations('catalogs');
  const searchParams = useSearchParams();
  const router = useRouter();

  const form = useForm({
    defaultValues: {
      name: searchParams.get('name') || '',
      status: searchParams.get('status') || '',
      priceListId: searchParams.get('priceListId') || ''
    }
  });

  const { control, register, setValue, reset } = form;

  const name = useWatch({ control, name: 'name' });
  const status = useWatch({ control, name: 'status' });
  const priceListId = useWatch({ control, name: 'priceListId' });

  const debouncedName = useDebounce(name, 300);

  const updateQuery = (key: string, value?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    if (value && value !== '') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.replace(`/catalogs?${params.toString()}`);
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
    updateQuery('priceListId', priceListId);
  }, [priceListId]);

  const handleReset = () => {
    reset({
      name: '',
      status: '',
      priceListId: ''
    });
    router.replace('/catalogs');
  };

  const STATUS_OPTIONS = [
    { value: 'active', label: t('statusOptions.active') },
    { value: 'inactive', label: t('statusOptions.inactive') }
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

          {/* Price List */}
          <Select
            value={priceListId}
            onValueChange={val => setValue('priceListId', val)}>
            <SelectTrigger>
              <SelectValue
                placeholder={tCommon('placeholders.select', {
                  field: t('priceList')
                })}
              />
            </SelectTrigger>
            <SelectContent>
              {priceLists.map(option => (
                <SelectItem key={option.id} value={`${option.id}`}>
                  {option.name}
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

export default CatalogsFilter;
