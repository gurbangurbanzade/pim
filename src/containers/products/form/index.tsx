'use client';

import React, { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z, ZodRawShape } from 'zod';

import { getOptions } from '@/constants/options';
import { TCurrency } from '@/types/common.type';
import { FormType, PlaceType } from '@/types/enums/common';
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
import AutocompleteSelect from '@/components/customs/autocomplete-select';
import CkEditor from '@/components/customs/rich-text-editor';
import AddPriceListDialog from '@/components/pages/products/add-price-list-dialog';
import ProductPriceList from '@/components/pages/products/product-price-list';
import Breadcrumb from '@/components/shared/breadcrumb';
import LanguageFlag from '@/components/shared/language-flag';
import LanguageSelect from '@/components/shared/language-select';
import MediaUploader from '@/components/shared/media-uploader';
import { ViewList } from '@/components/shared/view-list';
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
  productPriceList?: TPriceList[];
  priceList?: TPriceList[];
};

const FormContainer = ({
  type,
  product,
  currencies,
  brands,
  productFamilies,
  productPriceList,
  priceList
}: Props) => {
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [activeLocale, setActiveLocale] = useState<string | null>(null);
  const [isLoading, startTransition] = useTransition();
  const { settingsLocales } = useLanguageSettings(PlaceType.WEB);
  const { locale } = useLanguage(PlaceType.WEB);
  const [dialogOpen, setDialogOpen] = useState(false);
  const router = useRouter();
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const t = useTranslations('products');
  const tMenu = useTranslations('menu');
  const [selectedPriceList, setSelectedPriceList] = useState<any[]>([]);
  const isUpdate = type === FormType.UPDATE;
  const STATUS_OPTIONS = getOptions(t, ['active', 'draft', 'archived']);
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
  const [mediaFiles, setMediaFiles] = useState<
    { id?: number; url: string; name?: string }[]
  >(
    // product?.media?.map(m => ({
    //   id: m.id,
    //   url: m.url,
    //   name: m.name
    // })) ||
    []
  );

  const handleMediaChange = (
    files: { id?: number; url: string; name?: string }[]
  ) => {
    setMediaFiles(files);
  };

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

    brandId: z.number().optional(),
    familyId: z.number().optional()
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
      brandId: undefined,
      familyId: undefined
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

      const payload: Omit<TProduct, 'id'> = {
        name,
        description,
        prices: [
          {
            currencyCode: 'try',
            priceType: 'regular',
            price: 0,
            taxRate: 0
          }
        ],
        sku: data.sku,
        status: data.status,
        brandId: data.brandId || undefined,
        familyId: data.familyId || undefined
      };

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

  useEffect(() => {
    if (!!settingsLocales?.length) {
      form.setValue('name', defaultNameValues);
      form.setValue('description', defaultDescriptionValues);
      setActiveLocale(
        settingsLocales.find(l => l.isDefault)?.code || settingsLocales[0].code
      );
    }
  }, [settingsLocales]);
  const columns = [
    {
      accessorKey: 'id',
      header: 'ID'
    },
    {
      accessorKey: 'sku',
      header: 'SKU'
    },

    {
      accessorKey: 'status',
      header: t('status')
    }
  ];
  return (
    <>
      <div className="flex justify-between">
        <Breadcrumb
          title={
            type === FormType.CREATE
              ? tCommon('actions.create', { field: t('title') })
              : tCommon('actions.update', { field: t('title') })
          }
          items={[
            { label: tMenu('productManagement'), href: '/products' },
            { label: t('list'), href: '/products' },
            {
              label:
                type === FormType.CREATE
                  ? tCommon('actions.create', { field: t('title') })
                  : product?.name?.find(n => n?.locale === locale)?.value || '',
              href: '#'
            }
          ]}
        />
        <div className="flex items-center gap-[10px]">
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
          <Button
            className="w-[75px]"
            form="product-form"
            disabled={isLoading}
            variant="purple"
            type="submit">
            {tCommon('actions.save')}
          </Button>
        </div>
      </div>
      <Card className="">
        <CardHeader>
          <div className="flex items-center justify-end gap-3">
            {isUpdate && (
              <div className="w-[272px]">
                <LanguageSelect
                  value={activeLocale || ''}
                  onValueChange={setActiveLocale}
                />
              </div>
            )}
            {isUpdate && (
              <Button type="button" variant={'default'}>
                {tCommon('actions.translate')}
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form
              id="product-form"
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid grid-cols-1 gap-6 md:grid-cols-4">
              <FormField
                control={form.control}
                key={`${activeLocale}-name`}
                name={`name.${activeLocale}` as const}
                render={({ field, fieldState }) => (
                  <FormItem className="md:col-span-4">
                    <FormLabel>
                      {t('name')}
                      {/* (
                      {settingsLocales.find(l => l.code === activeLocale)?.name}
                      ) */}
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
                        error={fieldState.invalid}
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
                        field: `${t('brand')}`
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
              <FormField
                control={form.control}
                key={`${activeLocale}-description`}
                name={`description.${activeLocale}` as const}
                render={({ field, fieldState }) => (
                  <FormItem className="md:col-span-4">
                    <FormLabel>{t('description')} *</FormLabel>
                    <FormControl>
                      <CkEditor
                        value={field.value ?? ''}
                        onChange={field.onChange}
                        className=""
                        error={fieldState.invalid}
                        errorMessage={fieldState.error?.message}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <MediaUploader
                className="md:col-span-4"
                mediaFiles={mediaFiles}
                onChange={handleMediaChange}
                maxFiles={50}
                label={t('media')}
              />
              {/* media add ende */}
            </form>
          </Form>

          {type === FormType.UPDATE && (
            <div>
              <div className="mt-7 flex items-end justify-between">
                <p className="font-[700] text-[12px]"> {t('priceLists')}</p>
                <Button
                  className="mb-[9px]"
                  variant={'success'}
                  onClick={() => {
                    setDialogOpen(true);
                  }}>
                  {t('addPriceList')}
                </Button>
              </div>
              <ProductPriceList
                productId={product?.id || 0}
                priceLists={productPriceList ?? []}
                priceList={priceList || []}
              />
              <AddPriceListDialog
                productId={product?.id || 0}
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                priceList={priceList || []}
                extraColumns={columns}
                type={FormType.CREATE}
              />
            </div>
          )}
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
