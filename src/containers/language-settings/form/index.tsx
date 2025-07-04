'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import { FormType } from '@/types/enums/common';
import { TLanguageSetting } from '@/types/language-settings.type';
import { TRole } from '@/types/role.type';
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
  languageSettingsCreateAction,
  languageSettingsDeleteAction,
  languageSettingsUpdateAction
} from '@/app/(protected)/(sidebar)/language-settings/actions';

type Props = {
  type: FormType;
  languageSettings?: TLanguageSetting | null;
};

const FormContainer = ({ type, languageSettings }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('language-settings');
  const tMenu = useTranslations('menu');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');

  const STATUS_OPTIONS = [
    { value: 'active', label: t('statusOptions.active') },
    { value: 'inactive', label: t('statusOptions.inactive') }
  ];

  const FormSchema = z.object({
    name: z.string().min(1, {
      message: tValidation('required', { field: t('name') })
    }),
    code: z.string().min(1, {
      message: tValidation('required', { field: t('code') })
    }),
    status: z.enum(['active', 'inactive'], {
      errorMap: () => ({
        message: tValidation('required', { field: t('status') })
      })
    }),
    isDefault: z.enum(['active', 'inactive'], {
      errorMap: () => ({
        message: tValidation('required', { field: t('isDefault') })
      })
    })
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: languageSettings?.name || '',
      status: languageSettings?.status ? 'active' : 'inactive',
      code: languageSettings?.code || '',
      isDefault: languageSettings?.isDefault ? 'active' : 'inactive'
    }
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const payload: any = {
        ...data,
        status: data.status === 'active' ? true : false,
        isDefault: data.isDefault === 'active' ? true : false
      };

      const isUpdate = type === FormType.UPDATE;
      const resultPromise = isUpdate
        ? languageSettingsUpdateAction(
            Number(languageSettings?.id) || 0,
            payload
          )
        : languageSettingsCreateAction(payload);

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
        if (!isUpdate) router.push('/language-settings');
      }
    });
  };

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = languageSettingsDeleteAction(
        Number(languageSettings?.id) ?? 0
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
        router.push('/language-settings');
      }
    });
  }

  return (
    <>
      <Breadcrumb
        title={
          type === FormType.CREATE
            ? tCommon('actions.create', { field: t('title') })
            : tCommon('actions.update', { field: t('title') })
        }
        items={[
          { label: tMenu('settings'), href: '/language-settings' },
          { label: t('list'), href: '/language-settings' },
          {
            label:
              type === FormType.CREATE
                ? tCommon('actions.create', { field: t('title') })
                : languageSettings?.name || '',
            href: '#'
          }
        ]}
      />

      <Card className="pt-4">
        <CardHeader>
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => router.push('/language-settings')}>
              {tCommon('actions.back')}
            </Button>
            {/* {type === FormType.UPDATE && (
              <Button
                variant="destructive"
                onClick={() => setIsDeleteConfirmOpen(true)}>
                {tCommon('actions.delete', {
                  field: t('title')
                })}
              </Button>
            )} */}
          </div>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                disabled={isLoading}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('name')} *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('name')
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
                disabled={isLoading}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('code')} *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('code')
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
                disabled={isLoading}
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
                disabled={isLoading}
                name="isDefault"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('isDefault')} *</FormLabel>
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
