'use client';

import React, { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z, ZodRawShape } from 'zod';

import { TCurrency } from '@/types/common.type';
import { FormType } from '@/types/enums/common';
import { TPriceList, TProduct, TProductFamily } from '@/types/product.type';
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
import { Textarea } from '@/components/ui/textarea';
import AutocompleteSelect from '@/components/customs/autocomplete-select';
import Breadcrumb from '@/components/shared/breadcrumb';
import LanguageFlag from '@/components/shared/language-flag';
import {
  getBrandsWithNameAction,
  getPriceListsWithNameAction,
  getProductFamiliesWithNameAction,
  productCreateAction,
  productDeleteAction,
  productUpdateAction
} from '@/app/(protected)/(sidebar)/products/actions';

type Props = {
  type: FormType;
  product?: TProduct | null;
  currencies: TCurrency[];
  brands: { id: number; name: string }[];
  productFamilies: TProductFamily[];
  priceLists: TPriceList[];
};

const FormContainer = ({
  type,
  product,
  currencies,
  brands,
  productFamilies,
  priceLists
}: Props) => {
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [activeCurrency, setActiveCurrency] = useState(
    currencies[0]?.code || ''
  );
  const [activeLocale, setActiveLocale] = useState<string | null>(null);
  const [isLoading, startTransition] = useTransition();
  const { settingsLocales } = useLanguageSettings();
  const { locale } = useLanguage();
  const router = useRouter();
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const t = useTranslations('products');

  const defaultBrandOptions =
    brands?.map(brand => ({
      value: brand.id || '',
      label: brand.name
    })) || [];
  const defaultProductFamilyOptions =
    productFamilies?.map(pf => ({
      value: pf.id || '',
      label: pf.name?.find(n => n.locale === locale)?.value || ''
    })) || [];
  const defaultPriceListOptions =
    priceLists?.map(pf => ({
      value: pf.id || '',
      label: pf.name
    })) || [];
  const STATUS_OPTIONS = [
    { value: 'active', label: t('statusOptions.active') },
    { value: 'draft', label: t('statusOptions.draft') },
    { value: 'archived', label: t('statusOptions.archived') }
  ];

  const nameShape: ZodRawShape = {};
  const descriptionShape: ZodRawShape = {};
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
    descriptionShape[lang.code] = lang.isDefault
      ? z
          .string({
            required_error: tValidation('required', {
              field: `${t('description')} (${lang.name})`
            })
          })
          .min(1, {
            message: tValidation('required', {
              field: `${t('description')} (${lang.name})`
            })
          })
      : z.string().optional();
  });

  const FormSchema = z.object({
    name: z.object(nameShape),
    description: z.object(descriptionShape),
    sku: z.string().min(1, {
      message: tValidation('required', { field: t('sku') })
    }),
    status: z.enum(['active', 'draft', 'archived'], {
      errorMap: () => ({
        message: tValidation('required', { field: t('status') })
      })
    }),
    taxRate: z.preprocess(
      val => (val !== '' ? Number(val) : undefined),
      z
        .number({
          invalid_type_error: tValidation('required', { field: t('taxRate') }),
          required_error: tValidation('required', { field: t('taxRate') })
        })
        .min(0, {
          message: tValidation('min', { field: t('taxRate'), value: '0' })
        })
        .max(100, {
          message: tValidation('max', {
            field: t('taxRate'),
            value: '100'
          })
        })
    ),
    prices: z.array(
      z.object({
        currencyCode: z.string(),
        priceRegular: z.preprocess(
          val => (val !== '' ? Number(val) : undefined),
          z
            .number({
              invalid_type_error: tValidation('required', {
                field: 'Regular Price'
              }),
              required_error: tValidation('required', {
                field: 'Regular Price'
              })
            })
            .min(0, {
              message: tValidation('min', {
                field: 'Regular Price',
                value: '0'
              })
            })
        ),
        priceSale: z.preprocess(
          val => (val !== '' ? Number(val) : undefined),
          z
            .number({
              invalid_type_error: tValidation('required', {
                field: 'Sale Price'
              }),
              required_error: tValidation('required', {
                field: 'Sale Price'
              })
            })
            .min(0, {
              message: tValidation('min', { field: 'Sale Price', value: '0' })
            })
        )
      })
    ),
    brandId: z.number().optional(),
    familyId: z.number().optional(),
    priceList: z.number().optional()
  });

  const defaultNameValues = useMemo(
    () =>
      settingsLocales.reduce(
        (acc, lang) => {
          acc[lang.code] =
            product?.name?.find(n => n?.locale === lang.code)?.value || '';
          return acc;
        },
        {} as Record<string, string>
      ),
    [settingsLocales, product]
  );
  const defaultDescriptionValues = useMemo(
    () =>
      settingsLocales.reduce(
        (acc, lang) => {
          acc[lang.code] =
            product?.description?.find(n => n?.locale === lang.code)?.value ||
            '';
          return acc;
        },
        {} as Record<string, string>
      ),
    [settingsLocales, product]
  );

  const defaultPrices = useMemo(
    () =>
      currencies.map(currency => {
        const existing = product?.prices?.find(
          p => p.currencyCode === currency.code && p.priceType === 'regular'
        );
        const sale = product?.prices?.find(
          p => p.currencyCode === currency.code && p.priceType === 'sale'
        );

        return {
          currencyCode: currency.code,
          priceRegular: existing?.price ?? 0,
          priceSale: sale?.price ?? 0
        };
      }),
    [currencies, product]
  );
  const defaultTaxRate = product?.prices?.[0]?.taxRate ?? 0;
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: [],
      description: [],
      sku: product?.sku || '',
      status: product?.status || 'active',
      taxRate: defaultTaxRate,
      prices: defaultPrices,
      brandId: undefined,
      familyId: undefined,
      priceList: undefined
    }
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const defaultLocale = settingsLocales.find(l => l.isDefault)?.code;
      const defaultValue = defaultLocale ? data.name[defaultLocale] : '';

      const name = Object.entries(data.name).map(([locale, value]) => ({
        locale,
        value: value?.trim() !== '' ? value : defaultValue
      }));
      const description = Object.entries(data.description).map(
        ([locale, value]) => ({
          locale,
          value: value?.trim() !== '' ? value : defaultValue
        })
      );
      const prices = data.prices.flatMap(p => {
        const base = { currencyCode: p.currencyCode };
        const list: any[] = [];

        if (p.priceRegular > 0) {
          list.push({
            ...base,
            price: p.priceRegular,
            priceType: 'regular',
            taxRate: data.taxRate,
            priceList: data.priceList
          });
        }

        if (p.priceSale > 0) {
          list.push({
            ...base,
            price: p.priceSale,
            priceType: 'sale',
            taxRate: data.taxRate,
            priceList: data.priceList
          });
        }

        return list;
      });
      const payload: Omit<TProduct, 'id'> = {
        name,
        prices,
        description,
        sku: data.sku,
        status: data.status,
        brandId: data.brandId || undefined,
        familyId: data.familyId || undefined
      };
      console.log('payload', payload);

      const isUpdate = type === FormType.UPDATE;
      const resultPromise = isUpdate
        ? productUpdateAction(product?.id || 0, payload)
        : productCreateAction(payload);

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
        if (!isUpdate) router.push('/products');
      }
    });
  };

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = productDeleteAction(product?.id ?? 0);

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
        router.push('/products');
      }
    });
  }

  async function fetchBrandOptions(query: string) {
    const result = await getBrandsWithNameAction(query);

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
      label: item.name
    }));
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
  async function fetchPriceListOptions(query: string) {
    const result = await getPriceListsWithNameAction(query);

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
      label: item.name
    }));
  }

  useEffect(() => {
    if (!!settingsLocales?.length) {
      form.setValue('name', defaultNameValues);
      form.setValue('description', defaultDescriptionValues);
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
          { label: t('list'), href: '/products' },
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
                  <LanguageFlag lang={lang} />
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={router.back}>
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
                key={`${activeLocale}-description`}
                name={`description.${activeLocale}` as const}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t('description')} (
                      {settingsLocales.find(l => l.code === activeLocale)?.name}
                      )
                      {settingsLocales.find(l => l.code === activeLocale)
                        ?.isDefault && ' *'}
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={tCommon('placeholders.enter', {
                          field: `${t('description')}`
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
                name="sku"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{`${t('sku')} *`}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('sku')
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
                name="brandId"
                render={({ field }) => (
                  <FormItem>
                    <AutocompleteSelect
                      label={`${t('brand')}`}
                      name={field.name}
                      defaultOptions={defaultBrandOptions}
                      defaultValue={product?.brand?.name}
                      placeholder={tCommon('placeholders.search', {
                        field: t('brand')
                      })}
                      fetchOptions={fetchBrandOptions}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="familyId"
                render={({ field }) => (
                  <FormItem>
                    <AutocompleteSelect
                      label={`${t('productFamily')}`}
                      name={field.name}
                      defaultOptions={defaultProductFamilyOptions}
                      defaultValue={
                        product?.family?.name?.find(n => n.locale === locale)
                          ?.value || ''
                      }
                      placeholder={tCommon('placeholders.search', {
                        field: t('productFamily')
                      })}
                      fetchOptions={fetchProductFamilyOptions}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex flex-wrap gap-2 mt-4 md:col-span-2">
                {currencies.map(currency => (
                  <Button
                    key={currency.code}
                    type="button"
                    variant={
                      currency.code === activeCurrency ? 'default' : 'secondary'
                    }
                    onClick={() => setActiveCurrency(currency.code)}>
                    {currency.name} ({currency.symbol})
                  </Button>
                ))}
              </div>

              {form
                .watch('prices')
                .map((priceGroup, index) => ({ ...priceGroup, index }))
                .filter(p => p.currencyCode === activeCurrency)
                .map(({ index, currencyCode }) => (
                  <div key={index} className="grid lg:grid-cols-2  gap-4">
                    <FormField
                      control={form.control}
                      name={`prices.${index}.priceRegular`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t('price')} ({currencyCode})
                          </FormLabel>
                          <FormControl>
                            <Input type="number" step="0.01" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`prices.${index}.priceSale`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t('sale')} {t('price')} ({currencyCode})
                          </FormLabel>
                          <FormControl>
                            <Input type="number" step="0.01" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                ))}
              <div className="grid lg:grid-cols-2  gap-4">
                <FormField
                  control={form.control}
                  name="taxRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('taxRate')} (%)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="priceList"
                  render={({ field }) => (
                    <FormItem>
                      <AutocompleteSelect
                        label={`${t('priceList')}`}
                        name={field.name}
                        defaultOptions={defaultPriceListOptions}
                        defaultValue={product?.prices[0]?.priceList?.name || ''}
                        placeholder={tCommon('placeholders.search', {
                          field: t('priceList')
                        })}
                        fetchOptions={fetchPriceListOptions}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="md:col-span-2 flex justify-end">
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
