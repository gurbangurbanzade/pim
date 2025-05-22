import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterXIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import { useLanguage } from '@/hooks/use-language';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

const FilterContainer = () => {
  const tCommon = useTranslations('common');
  const t = useTranslations('attributes');
  const searchParams = useSearchParams();
  const router = useRouter();
  const form = useForm({
    defaultValues: {
      name: searchParams.get('name') || '',
      status: searchParams.get('status') || '',
      alias: searchParams.get('alias') || ''
    }
  });

  function onSubmit(data: any) {
    const params = new URLSearchParams();

    ['name', 'alias', 'status'].forEach(param => {
      if (data[param]) {
        params.append(param, data[param].trim());
      }
    });

    router.push(`/product-families?${params.toString()}`);
  }

  function handleReset() {
    form.reset();
    router.push('/product-families');
  }

  const STATUS_OPTIONS = [
    { value: 'active', label: t('statusOptions.active') },
    { value: 'draft', label: t('statusOptions.draft') },
    { value: 'archived', label: t('statusOptions.archived') }
  ];

  return (
    <div className="grid grid-cols-[1fr,164px] gap-x-6 items-end">
      <Form {...form}>
        <form
          id="filter-form"
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    placeholder={tCommon('placeholders.enter', {
                      field: t('name')
                    })}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="alias"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    placeholder={tCommon('placeholders.enter', {
                      field: t('alias')
                    })}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue
                        placeholder={tCommon('placeholders.select', {
                          field: t('status')
                        })}
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {STATUS_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
        </form>
      </Form>
      <div className="flex gap-2 items-center">
        <Button form="filter-form" type="submit" className="w-full">
          {tCommon('actions.filter')}
        </Button>
        <Button
          type="button"
          disabled={searchParams.size < 1}
          variant="outline"
          onClick={handleReset}>
          <FilterXIcon className="!w-5 !h-5" />
        </Button>
      </div>
    </div>
  );
};

export default FilterContainer;
