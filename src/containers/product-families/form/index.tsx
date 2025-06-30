'use client';

import React, { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2Icon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z, ZodRawShape } from 'zod';

import { TAttribute } from '@/types/attribute.type';
import { FormType } from '@/types/enums/common';
import { TProductFamily } from '@/types/product.type';
import { useLanguage } from '@/hooks/use-language';
import { useLanguageSettings } from '@/hooks/use-language-settings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import AutocompleteSelect from '@/components/customs/autocomplete-select';
import Breadcrumb from '@/components/shared/breadcrumb';
import LanguageFlag from '@/components/shared/language-flag';
import { getAttributeGroupsWithNameAction } from '@/app/(protected)/(sidebar)/attributes/actions';
import {
  productFamilyCreateAction,
  productFamilyDeleteAction,
  productFamilyUpdateAction
} from '@/app/(protected)/(sidebar)/product-families/actions';

type Props = {
  type: FormType;
  attributeGroups?: TAttribute[];
  productFamily?: TProductFamily | null;
};
const FormContainer = ({ type, attributeGroups, productFamily }: Props) => {
  const { locale } = useLanguage();
  const { settingsLocales } = useLanguageSettings();
  const [isLoading, startTransition] = useTransition();
  const [activeLocale, setActiveLocale] = useState<string | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('productFamilies');
  const tAGroup = useTranslations('attributeGroups');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const isUpdate = type === FormType.UPDATE;
  const defaultAttributeGroupOptions =
    attributeGroups?.map(group => ({
      value: group.id || '',
      label: group.alias ?? ''
    })) || [];

  const STATUS_OPTIONS = [
    { value: 'active', label: t('statusOptions.active') },
    { value: 'draft', label: t('statusOptions.draft') },
    { value: 'archived', label: t('statusOptions.archived') }
  ];

  const nameShape: ZodRawShape = {};
  settingsLocales.forEach(lang => {
    nameShape[lang.code] = lang.isDefault
      ? z.string().min(1, {
          message: tValidation('required', {
            field: `${t('name')} (${lang.name})`
          })
        })
      : z.string().optional();
  });

  const FormSchema = z.object({
    name: z.object(nameShape),
    alias: z.string().min(1, {
      message: tValidation('required', { field: t('alias') })
    }),
    status: z.enum(['active', 'draft', 'archived'], {
      errorMap: () => ({
        message: tValidation('required', { field: t('status') })
      })
    }),
    attributeGroups: z
      .array(
        z.object({
          id: z.number().min(1, {
            message: tValidation('required', { field: tAGroup('title') })
          }),
          isAttributeRequired: z.boolean()
        })
      )
      .min(1, {
        message: tValidation('minOneRequired', { field: tAGroup('title') })
      })
  });

  const defaultNameValues = useMemo(() => {
    return settingsLocales.reduce(
      (acc, lang) => {
        acc[lang.code] =
          productFamily?.name?.find(n => n.locale === lang.code)?.value || '';
        return acc;
      },
      {} as Record<string, string>
    );
  }, [settingsLocales]);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: defaultNameValues,
      alias: productFamily?.alias || '',
      status: productFamily?.status || 'active',
      attributeGroups: productFamily?.attributeGroups?.length
        ? productFamily.attributeGroups.map(group => ({
            id: group.id || 0,
            isAttributeRequired: group.isAttributeRequired || false
          }))
        : [{ id: 0, isAttributeRequired: false }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'attributeGroups'
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const defaultLocale = settingsLocales.find(l => l.isDefault)?.code;

      const defaultValue = defaultLocale ? data.name[defaultLocale] : '';

      const nameArray = Object.entries(data.name).map(([locale, value]) => ({
        locale,
        value: value?.trim() !== '' ? value : defaultValue
      }));

      const payload: Omit<TProductFamily, 'id'> = {
        alias: data.alias,
        status: data.status,
        name: nameArray,
        attributeGroups: data.attributeGroups
      };
      const isUpdate = type === FormType.UPDATE;
      const resultPromise = isUpdate
        ? productFamilyUpdateAction(productFamily?.id || 0, payload)
        : productFamilyCreateAction(payload);

      toast.promise(resultPromise, {
        pending: tCommon('messages.creating', { field: t('title') })
      });

      const result = await resultPromise;
      if (!result?.success) {
        toast.error(
          result?.message ||
            tCommon('messages.createError', { field: t('title') })
        );
      } else {
        toast.success(tCommon('messages.createSuccess', { field: t('title') }));
        router.push('/product-families');
      }
    });
  };

  async function fetchAttributeGroupOptions(query: string) {
    const result = await getAttributeGroupsWithNameAction(query);
    console.log(result, 'result');
    if (!result?.success || !result?.data?.items) {
      toast.error(
        result?.message ||
          tCommon('messages.fetchError', {
            field: tAGroup('title')
          })
      );
      return [];
    }

    return result.data.items.map((item: any) => ({
      value: item.id,
      label: item.name?.find((n: any) => n.locale === locale)?.value || ''
    }));
  }

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = productFamilyDeleteAction(
        Number(productFamily?.id) ?? 0
      );

      toast.promise(resultPromise, {
        pending: tCommon('messages.deleting', { field: t('title') })
      });
      const result = await resultPromise;

      if (!result?.success) {
        toast.error(
          result?.message ||
            tCommon('messages.deleteError', {
              field: t('title')
            })
        );
      } else {
        toast.success(
          tCommon('messages.deleteSuccess', {
            field: t('title')
          })
        );
        router.push('/product-families');
      }
    });
  }

  useEffect(() => {
    if (!!settingsLocales?.length) {
      form.setValue('name', defaultNameValues);
      setActiveLocale(
        settingsLocales.find(l => l.isDefault)?.code || settingsLocales[0].code
      );
    }
  }, [settingsLocales]);

  return (
    <>
      <Breadcrumb
        title={tCommon('actions.create', { field: t('title') })}
        items={[
          { label: t('list'), href: '/product-families' },
          { label: t('title'), href: '#' }
        ]}
      />
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div className="flex flex-wrap gap-2">
              {isUpdate &&
                settingsLocales.map(lang => (
                  <Button
                    key={lang.code}
                    variant={
                      lang.code === activeLocale ? 'indigo' : 'secondary'
                    }
                    onClick={() => setActiveLocale(lang.code)}>
                    <LanguageFlag lang={lang} />
                  </Button>
                ))}
            </div>
            <div className="flex gap-2">
              <Button
                variant="destructive"
                onClick={() => setIsDeleteConfirmOpen(true)}>
                {tCommon('actions.delete', {
                  field: t('title')
                })}
              </Button>
              <Button variant="outline" onClick={router.back}>
                {tCommon('actions.back')}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                key={`${activeLocale}-name`}
                name={`name.${activeLocale}` as const}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t('name')} (
                      {settingsLocales.find(l => l.code === activeLocale)?.name}
                      )
                      {settingsLocales.find(l => l.code === activeLocale)
                        ?.isDefault && ' *'}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: `${t('name')}`
                        })}
                        {...field}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="alias"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('alias')} *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('alias')
                        })}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('status')} *</FormLabel>
                    <FormControl>
                      <select
                        {...field}
                        className="w-full border rounded px-3 py-2">
                        {STATUS_OPTIONS.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="md:col-span-2 space-y-4 ">
                <h4 className="text-lg font-medium">{tAGroup('list')}</h4>

                <div className="flex flex-col  gap-y-2">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="w-full flex gap-6 relative min-h-[95px] max-w-[360px]">
                      <FormField
                        control={form.control}
                        name={`attributeGroups.${index}.id`}
                        render={({ field }) => (
                          <FormItem className="w-full">
                            <AutocompleteSelect
                              label={tAGroup('title')}
                              defaultValue={
                                defaultAttributeGroupOptions.find(
                                  option => option.value === field.value
                                )?.label
                              }
                              name={field.name}
                              defaultOptions={defaultAttributeGroupOptions}
                              placeholder={tCommon('placeholders.search', {
                                field: tAGroup('title')
                              })}
                              fetchOptions={fetchAttributeGroupOptions}
                              className="w-full"
                            />
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`attributeGroups.${index}.isAttributeRequired`}
                        render={({ field }) => (
                          <FormItem className="mt-9 min-w-[110px]">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                className="translate-y-0.5"
                              />
                            </FormControl>
                            <FormLabel className="ml-2">
                              {t('required')}
                            </FormLabel>
                          </FormItem>
                        )}
                      />
                      {index > 0 && (
                        <Button
                          type="button"
                          size="icon"
                          variant="link"
                          onClick={() => remove(index)}
                          className="p-0 absolute -top-3 -right-2">
                          <Trash2Icon className="w-2 h-2 text-red-600" />
                        </Button>
                      )}
                    </div>
                  ))}

                  <Button
                    type="button"
                    className="w-fit "
                    onClick={() =>
                      append({ id: 0, isAttributeRequired: false })
                    }>
                    + {tCommon('actions.add')}
                  </Button>
                </div>
              </div>

              <div className="md:col-span-2 flex justify-end gap-x-4">
                {isUpdate && (
                  <Button disabled type="button" variant={'secondary'}>
                    {tCommon('actions.translate')}
                  </Button>
                )}
                <Button disabled={isLoading} type="submit">
                  {tCommon('actions.save')}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      <ConfirmDialog
        onConfirm={onDeleteConfirm}
        onOpenChange={setIsDeleteConfirmOpen}
        open={isDeleteConfirmOpen}
        title={tCommon('messages.confirmDeleteTitle', {
          field: t('title')
        })}
        description={tCommon('messages.confirmDeleteDescription', {
          field: t('title')
        })}
      />
    </>
  );
};

export default FormContainer;
