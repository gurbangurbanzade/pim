'use client';

import React, { useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterXIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form';

import { getOptions } from '@/constants/options';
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
import AutocompleteSelect from '@/components/customs/autocomplete-select';
import FilterClearIcon from '@/components/icons/filter-clear-icon';
import SearchIcon from '@/components/icons/search-icon';

type TProps = {
  priceLists: TPrice[];
};

const CatalogsFilter = ({ priceLists }: TProps) => {
  const tCommon = useTranslations('common');
  const t = useTranslations('catalogs');
  const searchParams = useSearchParams();
  const router = useRouter();
  const STATUS_OPTIONS = getOptions(t, ['active', 'inactive']);

  const rawPriceListIds = searchParams.get('priceListIds');
  const form = useForm({
    defaultValues: {
      name: searchParams.get('name') || '',
      status: searchParams.get('status') || '',
      priceListIds: rawPriceListIds ? rawPriceListIds.split(',') : []
    }
  });

  const { control, setValue, reset } = form;

  const name = useWatch({ control, name: 'name' });
  const status = useWatch({ control, name: 'status' });
  const priceListId = useWatch({ control, name: 'priceListIds' });

  const debouncedName = useDebounce(name, 300);

  const priceListsOptions = useMemo(
    () =>
      priceLists.map(pl => ({
        label: pl.name,
        value: String(pl.id) || ''
      })),
    [priceLists]
  );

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
    if (Array.isArray(priceListId) && priceListId.length > 0) {
      updateQuery('priceListIds', priceListId.join(','));
    } else {
      updateQuery('priceListIds', '');
    }
  }, [priceListId]);

  const handleReset = () => {
    reset({
      name: '',
      status: '',
      priceListIds: []
    });
    router.replace('/catalogs');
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

        <AutocompleteSelect
          multi
          name="priceListIds"
          className="col-span-2"
          onValueChange={value => {
            if (Array.isArray(value)) {
              setValue('priceListIds', value.map(String));
            } else {
              setValue('priceListIds', []);
            }
          }}
          fetchOptions={query =>
            Promise.resolve(
              priceListsOptions.filter(pl =>
                pl.label.toLowerCase().includes(query.toLowerCase())
              )
            )
          }
          defaultOptions={priceListsOptions}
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

export default CatalogsFilter;
