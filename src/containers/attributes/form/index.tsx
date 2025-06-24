'use client';

import React, { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2Icon, XIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z, ZodRawShape } from 'zod';

import {
  TAttribute,
  TAttributeGroup,
  TAttributeValue
} from '@/types/attribute.type';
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
  attributeCreateAction,
  attributeDeleteAction,
  attributeUpdateAction,
  attributeValueCreateAction,
  attributeValueDeleteAction,
  attributeValueUpdateAction,
  getAttributeGroupsWithNameAction
} from '@/app/(protected)/(sidebar)/attributes/actions';

type Props = {
  type: FormType;
  attribute?: TAttribute | null;
  attributeGroups: TAttributeGroup[];
  attributeValues?: TAttributeValue[];
};

const FormContainer = ({
  type,
  attribute,
  attributeGroups,
  attributeValues: defaultAttributeValues = []
}: Props) => {
  const { locale } = useLanguage();
  const { settingsLocales } = useLanguageSettings();
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [activeLocale, setActiveLocale] = useState<string | null>(null);
  const router = useRouter();
  const t = useTranslations('attributes');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const isUpdate = type === FormType.UPDATE;
  const [attributeValues, setAttributeValues] = useState<
    { id: string; name: { locale: string; value: string }[] }[]
  >(
    defaultAttributeValues.map(av => ({
      id: String(av.id),
      name: av.value.map(n => ({
        locale: n.locale,
        value: n.value
      }))
    }))
  );
  const [newValue, setNewValue] = useState('');
  const defaultAttributeGroupOptions =
    attributeGroups?.map(group => ({
      value: group.id || '',
      label: group.name?.find(n => n.locale === locale)?.value || ''
    })) || [];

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
    attributeType: z
      .enum(['text', 'number', 'boolean', 'image', 'file', 'date', 'select'])
      .optional(),
    attributeGroupId: z
      .number({
        required_error: tValidation('required', { field: t('group') })
      })
      .min(0, {
        message: tValidation('required', { field: t('group') })
      })
  });

  const defaultNameValues = useMemo(
    () =>
      settingsLocales.reduce(
        (acc, lang) => {
          acc[lang.code] =
            attribute?.name?.find(n => n.locale === lang.code)?.value || '';
          return acc;
        },
        {} as Record<string, string>
      ),
    [settingsLocales, attribute]
  );

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: [],
      alias: attribute?.alias || '',
      status: attribute?.status || 'active',
      attributeType: attribute?.attributeType || 'text',
      attributeGroupId: attribute?.attributeGroup?.id || undefined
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
        name: nameArray,
        ...(data.attributeType ? { attributeType: data.attributeType } : {}),
        ...(data.attributeGroupId
          ? { attributeGroupId: data.attributeGroupId }
          : {})
      };

      const resultPromise = isUpdate
        ? attributeUpdateAction(attribute?.id || 0, payload)
        : attributeCreateAction(payload);

      toast.promise(resultPromise, {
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
        return;
      }

      if (data.attributeType === 'select') {
        const attributeId = result.data.id;

        const currentIds = new Set(attributeValues.map(av => String(av.id)));

        const deletedItems = defaultAttributeValues.filter(
          av => !currentIds.has(String(av.id))
        );

        const updatedItems = attributeValues.filter(av => {
          if (av.id.startsWith('temp')) return false;
          const original = defaultAttributeValues.find(
            da => String(da.id) === av.id
          );
          if (!original) return false;

          const oldMap = new Map(
            original.value.map(v => [v.locale, v.value.trim()])
          );
          const newMap = new Map(av.name.map(v => [v.locale, v.value.trim()]));

          for (const [locale, newVal] of newMap.entries()) {
            const oldVal = oldMap.get(locale) || '';
            if (oldVal !== newVal) return true;
          }
          return false;
        });

        const createdItems = attributeValues.filter(av =>
          av.id.startsWith('temp')
        );

        for (const av of deletedItems) {
          await attributeValueDeleteAction(av.id);
        }

        for (const av of updatedItems) {
          await attributeValueUpdateAction(Number(av.id), {
            attributeId,
            value: av.name.map(n => ({ locale: n.locale, value: n.value }))
          });
        }

        if (createdItems.length > 0) {
          const valuePayload = createdItems.map(av => ({
            value: av.name.map(n => ({ locale: n.locale, value: n.value }))
          }));
          const valuePromise = attributeValueCreateAction({
            attributeId,
            value: valuePayload
          });

          toast.promise(valuePromise, {
            pending: isUpdate
              ? tCommon('messages.updating', { field: t('attributeValues') })
              : tCommon('messages.creating', { field: t('attributeValues') })
          });

          const valueResult = await valuePromise;
          if (!valueResult?.success) {
            toast.error(
              valueResult?.message ||
                (isUpdate
                  ? tCommon('messages.updateError', {
                      field: t('attributeValues')
                    })
                  : tCommon('messages.createError', {
                      field: t('attributeValues')
                    }))
            );
            return;
          }
        }
      }

      toast.success(
        isUpdate
          ? tCommon('messages.updateSuccess', { field: t('title') })
          : tCommon('messages.createSuccess', { field: t('title') })
      );

      if (!isUpdate) router.push('/attributes');
    });
  };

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

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = attributeDeleteAction(attribute?.id ?? 0);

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
        router.push('/attributes');
      }
    });
  }

  const handleAddValue = () => {
    if (newValue.trim() !== '') {
      const name = settingsLocales.map(lang => ({
        locale: lang.code,
        value: lang.code === activeLocale ? newValue.trim() : ''
      }));
      setAttributeValues(prev => [
        ...prev,
        {
          id: `temp-${Date.now().toString()}`,
          name
        }
      ]);
      setNewValue('');
    }
  };

  const handleChangeAttributeValue = (
    id: string,
    locale: string,
    value: string
  ) => {
    setAttributeValues(prev =>
      prev.map(av =>
        av.id === id
          ? {
              ...av,
              name: av.name.map(n =>
                n.locale === locale ? { ...n, value } : n
              )
            }
          : av
      )
    );
  };

  const handleRemoveValue = (id: string) => {
    setAttributeValues(prev => prev.filter(av => av.id !== id));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddValue();
    }
  };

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
        title={
          type === FormType.CREATE
            ? tCommon('actions.create', { field: t('title') })
            : tCommon('actions.update', { field: t('title') })
        }
        items={[
          { label: t('list'), href: '/attributes' },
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
              <FormField
                control={form.control}
                name="attributeGroupId"
                render={({ field }) => (
                  <FormItem>
                    <AutocompleteSelect
                      label={`${t('group')} *`}
                      name={field.name}
                      defaultOptions={defaultAttributeGroupOptions}
                      defaultValue={
                        attribute?.attributeGroup?.name?.find(
                          n => n.locale === locale
                        )?.value || ''
                      }
                      placeholder={tCommon('placeholders.search', {
                        field: t('group')
                      })}
                      fetchOptions={fetchAttributeGroupOptions}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="attributeType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('type')} *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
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

              <div></div>
              {form.watch('attributeType') === 'select' && (
                <div className=" space-y-2">
                  <FormLabel>{t('attributeValues')}</FormLabel>
                  <div className="flex gap-2">
                    <Input
                      value={newValue}
                      onChange={e => setNewValue(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={tCommon('placeholders.enter', {
                        field: t('attributeValue')
                      })}
                    />
                    <Button
                      variant={'success'}
                      type="button"
                      onClick={handleAddValue}>
                      {tCommon('actions.add')}
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {settingsLocales.length > 0 &&
                      attributeValues.map(av => (
                        <div
                          key={av.id}
                          className="flex flex-col gap-1 bg-gray-200 p-2 rounded-md w-full relative pt-4 pr-4">
                          {settingsLocales.map(lang => (
                            <div
                              key={lang.code}
                              className="flex items-center gap-2">
                              <span className="w-16 text-sm">{lang.name}:</span>
                              <Input
                                className="flex-1"
                                placeholder={`${t('attributeValue')} (${lang.name})`}
                                value={
                                  av.name.find(n => n.locale === lang.code)
                                    ?.value || ''
                                }
                                onChange={e =>
                                  handleChangeAttributeValue(
                                    av.id,
                                    lang.code,
                                    e.target.value
                                  )
                                }
                              />
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => handleRemoveValue(av.id)}
                            className="text-red-500 absolute right-0.5 top-0 font-bold mt-1">
                            <Trash2Icon className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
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
