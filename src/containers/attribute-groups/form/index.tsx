'use client';

import React, { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z, ZodRawShape } from 'zod';

import { TAttribute, TAttributeGroup } from '@/types/attribute.type';
import { FormType } from '@/types/enums/common';
import { useLanguage } from '@/hooks/use-language';
import { useLanguageSettings } from '@/hooks/use-language-settings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import AutocompleteSelect from '@/components/customs/autocomplete-select';
import Breadcrumb from '@/components/shared/breadcrumb';
import LanguageFlag from '@/components/shared/language-flag';
import {
  addAttributeToAttributeGroupAction,
  attributeGroupCreateAction,
  attributeGroupDeleteAction,
  attributeGroupUpdateAction,
  getAttributesWithNameAction
} from '@/app/(protected)/(sidebar)/attribute-groups/actions';

type Props = {
  type: FormType;
  attributeGroup?: TAttributeGroup | null;
  attributes?: TAttribute[];
};

const FormContainer = ({ type, attributeGroup, attributes }: Props) => {
  const { settingsLocales } = useLanguageSettings();
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [activeLocale, setActiveLocale] = useState<string | null>(null);
  const tValidation = useTranslations('validation');
  const tAttribute = useTranslations('attributes');
  const t = useTranslations('attributeGroups');
  const tCommon = useTranslations('common');
  const { locale } = useLanguage();
  const router = useRouter();
  const isUpdate = type === FormType.UPDATE;

  const defaultAttributeOptions =
    attributes?.map(attribute => ({
      value: attribute.id || '',
      label: attribute.name?.find(n => n.locale === locale)?.value || ''
    })) || [];
  const STATUS_OPTIONS = [
    { value: 'active', label: t('statusOptions.active') },
    { value: 'draft', label: t('statusOptions.draft') },
    { value: 'archived', label: t('statusOptions.archived') }
  ];

  const nameShape: ZodRawShape = {};
  settingsLocales.forEach(lang => {
    nameShape[lang.code] = lang.isDefault
      ? z
          .string({
            required_error: tValidation('required', {
              field: `${t('name')} (${lang.name})`
            })
          })
          .min(1, {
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
    attributes: z.array(z.number())
  });

  const defaultNameValues = useMemo(
    () =>
      settingsLocales.reduce(
        (acc, lang) => {
          acc[lang.code] =
            attributeGroup?.name?.find(n => n.locale === lang.code)?.value ||
            '';
          return acc;
        },
        {} as Record<string, string>
      ),
    [settingsLocales, attributeGroup]
  );

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: [],
      alias: attributeGroup?.alias || '',
      status: attributeGroup?.status || 'active',
      attributes: attributeGroup?.attributes?.map(attr => attr.id) || []
    }
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const defaultLocale = settingsLocales.find(l => l.isDefault)?.code;
      const defaultValue = defaultLocale ? data.name[defaultLocale] : '';

      const nameArray = Object.entries(data.name).map(([locale, value]) => ({
        locale,
        value: value?.trim() !== '' ? value : defaultValue
      }));
      const payload: TAttribute = {
        alias: data.alias,
        status: data.status,
        name: nameArray
      };

      const resultPromise = isUpdate
        ? attributeGroupUpdateAction(attributeGroup?.id || 0, payload)
        : attributeGroupCreateAction(payload);

      const promises = [resultPromise];
      if (isUpdate && data.attributes?.length) {
        const addAttributePromise = addAttributeToAttributeGroupAction(
          attributeGroup?.id || 0,
          data.attributes
        );
        promises.push(addAttributePromise);
      }

      toast.promise(Promise.all(promises), {
        pending: isUpdate
          ? tCommon('messages.updating', { field: t('title') })
          : tCommon('messages.creating', { field: t('title') })
      });

      const result = await resultPromise;
      if (!result?.success) {
        toast.error(
          result?.message ||
            (isUpdate
              ? tCommon('messages.updateError', { field: t('title') })
              : tCommon('messages.createError', { field: t('title') }))
        );
      } else {
        toast.success(
          isUpdate
            ? tCommon('messages.updateSuccess', { field: t('title') })
            : tCommon('messages.createSuccess', { field: t('title') })
        );
        if (!isUpdate) router.push('/attribute-groups');
      }
    });
  };

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = attributeGroupDeleteAction(attributeGroup?.id ?? 0);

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
        toast.success(tCommon('messages.deleteSuccess', { field: t('title') }));
        router.push('/attribute-groups');
      }
    });
  }

  async function fetchAttributeOptions(query: string) {
    const result = await getAttributesWithNameAction(query);

    if (!result?.success || !result?.data?.items) {
      toast.error(
        result?.message ||
          tCommon('messages.fetchError', {
            field: tAttribute('title')
          })
      );
      return [];
    }
    return result.data.items.map((item: any) => ({
      value: item.id,
      label: item.name?.find((n: any) => n.locale === locale)?.value || ''
    }));
  }

  useEffect(() => {
    if (!!settingsLocales?.length) {
      form.setValue('name', defaultNameValues);
      setActiveLocale(
        settingsLocales.find(l => l.isDefault)?.code || settingsLocales[0].code
      );
    }
  }, [settingsLocales]);
  console.log('FormSchema', form.formState.errors);

  return (
    <>
      <Breadcrumb
        title={
          type === FormType.CREATE
            ? tCommon('actions.create', { field: t('title') })
            : tCommon('actions.update', { field: t('title') })
        }
        items={[
          { label: t('list'), href: '/attribute-groups' },
          { label: t('title'), href: '#' }
        ]}
      />
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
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
            <div className="flex items-center gap-3">
              {type === FormType.UPDATE && (
                <Button
                  variant="destructive"
                  onClick={() => setIsDeleteConfirmOpen(true)}>
                  {tCommon('actions.delete', { field: t('title') })}
                </Button>
              )}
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
              className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                          field: t('name')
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
                    <FormLabel>{`${t('alias')} *`}</FormLabel>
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
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}>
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
                    <FormMessage />
                  </FormItem>
                )}
              />

              {isUpdate && (
                <FormField
                  control={form.control}
                  name="attributes"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <AutocompleteSelect
                        label={tAttribute('title')}
                        name={field.name}
                        multi
                        defaultOptions={defaultAttributeOptions}
                        defaultValue={attributeGroup?.attributes?.map(
                          attr => attr.id || ''
                        )}
                        placeholder={tCommon('placeholders.search', {
                          field: tAttribute('title')
                        })}
                        fetchOptions={fetchAttributeOptions}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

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
        title={tCommon('messages.confirmDeleteTitle', { field: t('title') })}
        description={tCommon('messages.confirmDeleteDescription', {
          field: t('title')
        })}
      />
    </>
  );
};

export default FormContainer;
