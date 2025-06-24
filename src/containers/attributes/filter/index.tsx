import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterXIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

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
      alias: searchParams.get('alias') || '',
      attributeGroupId: ''
    }
  });

  function onSubmit(data: any) {
    const params = new URLSearchParams();

    ['name', 'attributeType', 'alias', 'attributeGroupId', 'status'].forEach(
      param => {
        if (data[param]) {
          params.append(param, data[param].trim());
        }
      }
    );

    router.push(`/attributes?${params.toString()}`);
  }

  function handleReset() {
    form.reset();
    router.push('/attributes');
  }

  async function fetchAttributeGroupOptions(query: string) {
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
  }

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
                    name="attributeType"
                    render={({ field }) => (
                      <FormItem>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue
                                placeholder={tCommon('placeholders.select', {
                                  field: t('type')
                                })}
                              />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {ATTRIBUTE_TYPE_OPTIONS.map(option => (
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
                    name="attributeGroupId"
                    render={({ field }) => (
                      <FormItem>
                        <AutocompleteSelect
                          name={field.name}
                          placeholder={tCommon('placeholders.search', {
                            field: t('group')
                          })}
                          fetchOptions={fetchAttributeGroupOptions}
                        />
                      </FormItem>
                    )}
                  />
                </form>
              </Form>
              <div className="flex gap-2 items-center">
                <Button
                  form="filter-form"
                  type="submit"
                  variant="indigo"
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
