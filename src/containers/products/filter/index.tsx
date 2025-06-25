import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterXIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import { TProductFamily } from '@/types/product.type';
import { useLanguage } from '@/hooks/use-language';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import AutocompleteSelect from '@/components/customs/autocomplete-select';
import { getProductFamiliesWithNameAction } from '@/app/(protected)/(sidebar)/products/actions';

type Props = {
  productFamilies: TProductFamily[];
};

const FilterContainer = ({ productFamilies }: Props) => {
  const tCommon = useTranslations('common');
  const t = useTranslations('products');
  const searchParams = useSearchParams();
  const { locale } = useLanguage();
  const router = useRouter();
  const form = useForm({
    defaultValues: {
      name: searchParams.get('name') || '',
      status: searchParams.get('status') || '',
      sku: searchParams.get('sku') || '',
      familyId: '',
      catalogId: ''
    }
  });
  const defaultProductFamilyOptions =
    productFamilies?.map(pf => ({
      value: pf.id || '',
      label: pf.name?.find(n => n.locale === locale)?.value || ''
    })) || [];

  function onSubmit(data: any) {
    const params = new URLSearchParams();

    ['name', 'status', 'sku', 'familyId'].forEach(param => {
      if (data[param]) {
        params.append(param, String(data[param]).trim());
      }
    });

    router.push(`/products?${params.toString()}`);
  }

  function handleReset() {
    form.reset();
    router.push('/products');
  }

  async function fetchProductFamilyOptions(query: string) {
    const result = await getProductFamiliesWithNameAction(query);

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
  }

  const STATUS_OPTIONS = [
    { value: 'active', label: t('statusOptions.active') },
    { value: 'draft', label: t('statusOptions.draft') },
    { value: 'archived', label: t('statusOptions.archived') }
  ];

  return (
    <Card className="mb-4">
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="item-1">
          <AccordionTrigger className="px-6 !no-underline">
            {tCommon('filter')}
          </AccordionTrigger>
          <AccordionContent>
            <CardContent className="grid grid-cols-[1fr,164px] gap-x-6 items-end py-4">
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
                    name="sku"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            placeholder={tCommon('placeholders.enter', {
                              field: t('sku')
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
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}>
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
                              <SelectItem
                                key={option.value}
                                value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="familyId"
                    render={({ field }) => (
                      <FormItem>
                        <AutocompleteSelect
                          name={field.name}
                          defaultOptions={defaultProductFamilyOptions}
                          placeholder={tCommon('placeholders.search', {
                            field: t('productFamily')
                          })}
                          fetchOptions={fetchProductFamilyOptions}
                        />
                      </FormItem>
                    )}
                  />
                </form>
              </Form>
              <div className="flex gap-2 items-center">
                <Button
                  form="filter-form"
                  variant="indigo"
                  type="submit"
                  className="w-full">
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
            </CardContent>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
};

export default FilterContainer;
