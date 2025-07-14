'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterXIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import { useDebounce } from '@/hooks/use-debounce';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import SearchIcon from '@/components/icons/search-icon';

const RolesFilter = () => {
  const tCommon = useTranslations('common');
  const t = useTranslations('roles');
  const searchParams = useSearchParams();
  const router = useRouter();

  const form = useForm({
    defaultValues: {
      name: searchParams.get('name') || ''
    }
  });

  const { control, register, reset } = form;
  const name = useWatch({ control, name: 'name' });
  const debouncedName = useDebounce(name, 300);

  const updateQuery = (key: string, value?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    if (value && value !== '') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.replace(`/roles?${params.toString()}`);
  };

  useEffect(() => {
    if (debouncedName && debouncedName.length >= 2) {
      updateQuery('name', debouncedName);
    } else if (!debouncedName) {
      updateQuery('name', '');
    }
  }, [debouncedName]);

  const handleReset = () => {
    reset({ name: '' });
    router.replace('/roles');
  };

  return (
    <FormProvider {...form}>
      <div className="grid grid-cols-[1fr,auto] gap-x-6 items-end">
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          <Input
            leftIcon={<SearchIcon />}
            placeholder={tCommon('placeholders.enter', {
              field: t('name')
            })}
            {...register('name')}
          />
        </div>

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

export default RolesFilter;
