'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import { FormType, PriceListType } from '@/types/enums/common';
import { TPermission } from '@/types/permission.type';
import { TPrice, TProductPrice } from '@/types/price.type';
import { TPriceList } from '@/types/product.type';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import Breadcrumb from '@/components/shared/breadcrumb';
import { permissionCreateAction } from '@/app/(protected)/(sidebar)/permissions/actions';
import {
  productPriceListCreateAction,
  productPriceListUpdateAction
} from '@/app/(protected)/(sidebar)/products/actions';

type Props = {
  type: FormType;
  priceList: TPriceList[];
  productId: number;
  selectedPriceList?: TPrice | null;
  onOpenChange: (open: boolean) => void;
};

const AddPriceListForm = ({
  type,
  priceList,
  productId,
  selectedPriceList,
  onOpenChange
}: Props) => {
  console.log(productId, 'productId in add price list form');
  console.log(selectedPriceList, 'selectedPriceList ');

  const [isLoading, startTransition] = useTransition();
  const router = useRouter();
  const t = useTranslations('products');
  const tMenu = useTranslations('menu');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');

  const FormSchema = z.object({
    channel: z.string().min(1, {
      message: tValidation('required', { field: t('name') })
    }),
    salePrice: z.string().min(1, {
      message: tValidation('required', { field: t('salePrice') })
    }),

    discountPrice: z.string().min(1, {
      message: tValidation('required', { field: t('discountPrice') })
    }),

    buyingPrice: z.string().min(1, {
      message: tValidation('required', { field: t('buyingPrice') })
    })
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      channel: `${selectedPriceList?.id}` || '',
      salePrice:
        `${
          selectedPriceList?.prices?.find(
            price => price?.priceType === PriceListType.REGULAR
          )?.price
        }` || '',
      discountPrice:
        `${
          selectedPriceList?.prices?.find(
            price => price?.priceType === PriceListType.SALE
          )?.price
        }` || '',
      buyingPrice:
        `${
          selectedPriceList?.prices?.find(
            price => price?.priceType === PriceListType.COST
          )?.price
        }` || ''
    }
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    console.log('data', data);
    console.log(data.channel, 'channel');
    startTransition(async () => {
      const payload: any = {
        prices: [
          {
            price: data.buyingPrice,
            priceType: PriceListType.COST
          },
          {
            price: data.salePrice,
            priceType: PriceListType.REGULAR
          },
          {
            price: data.discountPrice,
            priceType: PriceListType.SALE
          }
        ]
      };

      const isUpdate = type === FormType.UPDATE;
      const resultPromise = isUpdate
        ? productPriceListUpdateAction(productId, data.channel, payload)
        : productPriceListCreateAction(productId, data.channel, payload);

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
        onOpenChange(false);
        if (!isUpdate) router.push(`/products/${productId}/edit`);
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
          name="channel"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('channel')} *</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue
                      placeholder={tCommon('placeholders.select', {
                        field: t('channel')
                      })}
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {priceList?.map(option => (
                    <SelectItem key={option.id} value={`${option.id}`}>
                      {option.name}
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
              type="button"
              variant="outline"
              className="min-w-[75px]"
              disabled={isLoading}
              onClick={() => {
                onOpenChange(false);
              }}>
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
