'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import { FormType } from '@/types/enums/common';
import { TPermission } from '@/types/permission.type';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import Breadcrumb from '@/components/shared/breadcrumb';
import { permissionCreateAction } from '@/app/(protected)/(sidebar)/permissions/actions';

type Props = {
  type: FormType;
};

const AddPriceListForm = ({ type }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const router = useRouter();
  const t = useTranslations('products');
  const tMenu = useTranslations('menu');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');

  const FormSchema = z.object({
    channel: z.string().min(1, {
      message: tValidation('required', { field: t('name') })
    })
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      channel: '',
      salePrice: '',
      discountPrice: '',
      buyingPrice: ''
    }
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const payload: TPermission = {
        name: data.channel
      };

      const isUpdate = type === FormType.UPDATE;
      const resultPromise = permissionCreateAction(payload);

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
        if (!isUpdate) router.push('/permissions');
      }
    });
  };

  return (
    <Form {...form}>
      <form
        id="permission-form"
        onSubmit={form.handleSubmit(onSubmit)}
        className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          control={form.control}
          disabled={isLoading}
          name="channel"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('channel')} *</FormLabel>
              <FormControl>
                <Input
                  placeholder={tCommon('placeholders.enter', {
                    field: t('channel')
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
          name="salePrice"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('salePrice')} *</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder={tCommon('placeholders.enter', {
                    field: t('salePrice')
                  })}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />{' '}
        <FormField
          control={form.control}
          disabled={isLoading}
          name="discountPrice"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('discountPrice')} *</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder={tCommon('placeholders.enter', {
                    field: t('discountPrice')
                  })}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />{' '}
        <FormField
          control={form.control}
          disabled={isLoading}
          name="buyingPrice"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('buyingPrice')} *</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder={tCommon('placeholders.enter', {
                    field: t('buyingPrice')
                  })}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="col-span-1 md:col-span-2 ">
          <div className="   flex items-center justify-center gap-4">
            <Button
              // type="submit"
              variant="outline"
              className="min-w-[75px]"
              disabled={isLoading}>
              {tCommon('actions.doCancel')}
            </Button>
            <Button
              type="submit"
              variant="purple"
              className="min-w-[75px]"
              disabled={isLoading}>
              {tCommon('actions.save')}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
};

export default AddPriceListForm;
