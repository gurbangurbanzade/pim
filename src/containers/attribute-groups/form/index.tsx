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
import Breadcrumb from '@/components/shared/breadcrumb';
import {
  attributeGroupCreateAction,
  attributeGroupDeleteAction,
  attributeGroupUpdateAction
} from '@/app/(protected)/(sidebar)/attribute-groups/actions';

type Props = {
  type: FormType;
  attributeGroup?: TAttributeGroup | null;
};

const FormContainer = ({ type, attributeGroup }: Props) => {
  const { settingsLocales } = useLanguageSettings();
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [activeLocale, setActiveLocale] = useState<string | null>(null);
  const router = useRouter();
  const t = useTranslations('attributeGroups');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');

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
    })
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
      status: attributeGroup?.status || 'active'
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

      const isUpdate = type === FormType.UPDATE;
      const resultPromise = isUpdate
        ? attributeGroupUpdateAction(attributeGroup?.id || 0, payload)
        : attributeGroupCreateAction(payload);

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
          { label: t('list'), href: '/attribute-groups' },
          { label: t('title'), href: '#' }
        ]}
      />
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {settingsLocales.map(lang => (
                <Button
                  key={lang.code}
                  variant={lang.code === activeLocale ? 'default' : 'secondary'}
                  onClick={() => setActiveLocale(lang.code)}>
                  {lang.name}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => router.push('/attribute-groups')}>
                {tCommon('actions.back')}
              </Button>
              {type === FormType.UPDATE && (
                <Button
                  variant="destructive"
                  onClick={() => setIsDeleteConfirmOpen(true)}>
                  {tCommon('actions.delete', { field: t('title') })}
                </Button>
              )}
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

              <div className="md:col-span-2 flex justify-end">
                <Button disabled={isLoading} type="submit" className="mt-4">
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
