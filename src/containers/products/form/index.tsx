'use client';

import React, { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z, ZodRawShape } from 'zod';

import { getOptions } from '@/constants/options';
import { FormType } from '@/types/enums/common';
import { TMedia } from '@/types/media.type';
import { TMerchant } from '@/types/merchant.type';
import {
  TPriceList,
  TProduct,
  TProductFamily,
  TProductPayload
} from '@/types/product.type';
import { useLocale } from '@/hooks/use-locale';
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
import SearchIcon from '@/components/icons/search-icon';
import XIcon from '@/components/icons/x-icon';
import AddPriceListDialog from '@/components/pages/products/add-price-list-dialog';
import ProductPriceList from '@/components/pages/products/product-price-list';
import Breadcrumb from '@/components/shared/breadcrumb';
import LanguageSelect from '@/components/shared/language-select';
import MediaUploader from '@/components/shared/media-uploader';
import {
  getBrandsWithNameAction,
  getMerchantsWithNameAction,
  getProductFamiliesWithNameAction,
  productCreateAction,
  productDeleteAction,
  productImageCreateAction,
  productUpdateAction
} from '@/app/(protected)/(sidebar)/products/actions';

type Props = {
  type: FormType;
  product?: TProduct | null;
  brands: { id: number; name: string }[];
  productFamilies: TProductFamily[];
  productPriceList?: TPriceList[];
  priceList?: TPriceList[];
  merchants: TMerchant[];
  productImages?: TMedia[];
};

const FormContainer = ({
  type,
  product,
  brands,
  productFamilies,
  productPriceList,
  priceList,
  merchants,
  productImages
}: Props) => {
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<
    { name?: string; url: string; position: number; file?: File }[]
  >(
    productImages?.map((image, idx) => ({
      url: image.uri[0].uri,
      position: idx
    })) || []
  );
  const [hasMediaChanged, setHasMediaChanged] = useState(false);
  const { activeLocale, setActiveLocale, settingsLocales } = useLocale();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [isLoading, startTransition] = useTransition();
  const router = useRouter();
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const t = useTranslations('products');
  const tMenu = useTranslations('menu');
  const STATUS_OPTIONS = getOptions(t, ['active', 'draft', 'archived']);

  const isUpdate = type === FormType.UPDATE;

  const defaultBrandOptions =
    brands?.map(brand => ({
      value: brand.id || '',
      label: brand.name
    })) || [];

  const defaultMerchantOptions =
    merchants?.map(m => ({
      value: m.id || '',
      label: m.name || ''
    })) || [];

  const defaultProductFamilyOptions =
    productFamilies?.map(pf => ({
      value: pf.id || '',
      label: pf.name?.find(n => n.locale === activeLocale)?.value || ''
    })) || [];

  const handleMediaChange = (
    files: { id?: number; url: string; name?: string; position: number }[]
  ) => {
    setHasMediaChanged(true);
    setMediaFiles(files);
  };

  const nameShape: ZodRawShape = {};
  const descriptionShape: ZodRawShape = {};

  settingsLocales.forEach(lang => {
    nameShape[lang.code] = lang.default
      ? z
          .string({
            required_error: tValidation('required', {
              field: `${t('name')} `
            })
          })
          .min(1, {
            message: tValidation('required', {
              field: `${t('name')}`
            })
          })
      : z.string().optional();
    descriptionShape[lang.code] = lang.default
      ? z
          .string({
            required_error: tValidation('required', {
              field: `${t('description')} `
            })
          })
          .min(1, {
            message: tValidation('required', {
              field: `${t('description')}`
            })
          })
      : z.string().optional();
  });

  const FormSchema = z.object({
    brandId: z.preprocess(
      val => (val !== '' ? Number(val) : undefined),
      z
        .number({
          required_error: tValidation('required', { field: t('brand') }),
          invalid_type_error: tValidation('required', { field: t('brand') })
        })
        .min(1, {
          message: tValidation('required', { field: t('brand') })
        })
    ),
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
    merchants: z.number().optional(),

    familyId: z.preprocess(
      val => (val !== '' ? Number(val) : undefined),
      z
        .number({
          required_error: tValidation('required', {
            field: t('productFamily')
          }),
          invalid_type_error: tValidation('required', {
            field: t('productFamily')
          })
        })
        .min(1, {
          message: tValidation('required', { field: t('productFamily') })
        })
    ),
    barcode: z.string().optional(),
    cargoDesi: z.string().optional(),
    cargoHsCode: z.string().optional(),
    tags: z.array(z.string()).optional()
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

  const defaultTaxRate = product?.prices?.[0]?.taxRate ?? 0;

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: [],
      description: [],
      sku: product?.sku || '',
      status: product?.status || 'active',
      taxRate: defaultTaxRate,
      brandId: product?.brand?.id || undefined,
      familyId: product?.family?.id || undefined,
      merchants: product?.merchants?.map(m => m.id)?.[0] || undefined,
      barcode: product?.barcode ? String(product?.barcode) : '',
      cargoDesi: product?.cargoDesi ? String(product?.cargoDesi) : '',
      cargoHsCode: product?.cargoHsCode ? String(product?.cargoHsCode) : '',
      tags: product?.tags || []
    }
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const defaultLocale = settingsLocales.find(l => l.default)?.code;
      const defaultValue = defaultLocale ? data.name[defaultLocale] : '';

      const name = Object.entries(data.name)
        .map(([locale, value]) => ({
          locale,
          value: value?.trim() !== '' ? value : defaultValue
        }))
        .filter(i => i.value);
      const description = Object.entries(data.description)
        .map(([locale, value]) => ({
          locale,
          value: value?.trim() !== '' ? value : defaultValue
        }))
        .filter(i => i.value);
      const payload: TProductPayload = {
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
        familyId: data.familyId || undefined,
        merchants: data.merchants ? [data.merchants] : [],
        barcode: data.barcode?.trim() || undefined,
        cargoDesi: data.cargoDesi?.trim() || undefined,
        cargoHsCode: data.cargoHsCode?.trim() || undefined,
        tags: data.tags || []
      };

      const isUpdate = type === FormType.UPDATE;

      const resultPromise = isUpdate
        ? productUpdateAction(product?.id || 0, payload)
        : productCreateAction(payload);

      const formData = new FormData();
      let idx = 0;
      for (let i = 0; i < mediaFiles.length; i++) {
        const item = mediaFiles[i];
        let file: File | undefined;

        if (item.file instanceof File) {
          file = item.file;
        } else if (item.url.startsWith('http')) {
          try {
            const response = await fetch(item.url);
            const blob = await response.blob();
            const filename = item.url.split('/').pop() || `remote-${i}.jpg`;
            file = new File([blob], filename, { type: blob.type });
          } catch (error) {
            console.warn(`Failed to fetch remote file: ${item.url}`, error);
            continue;
          }
        }

        if (!file) {
          console.warn(`Dosya hazırlanamadı: ${item.url}`);
          continue;
        }
        formData.append(`files[${idx}][file]`, file);
        formData.append(`files[${idx}][group]`, idx.toString());
        formData.append(`files[${idx}][position]`, String(item.position + 1));
        idx++;
      }

      // toast.promise(resultPromise, {
      //   pending: isUpdate
      //     ? tCommon('messages.updating', { field: t('title') })
      //     : tCommon('messages.creating', { field: t('title') })
      // });

      const result = await resultPromise;
      if (!result?.success) {
        toast.error(
          result?.message ||
            (isUpdate
              ? tCommon('messages.updateError', { field: t('title') })
              : tCommon('messages.createError', { field: t('title') }))
        );
      } else {
        if (hasMediaChanged) {
          const productId = isUpdate ? product?.id : result.data.id;

          const resultPromise = productImageCreateAction(productId, formData);
          toast.promise(resultPromise, {
            pending: isUpdate
              ? tCommon('messages.updating', { field: t('title') })
              : tCommon('messages.creating', { field: t('title') })
          });

          const imageResult = await resultPromise;

          if (!imageResult?.success) {
            toast.error(
              imageResult?.message ||
                (isUpdate
                  ? tCommon('messages.updateError', { field: t('title') })
                  : tCommon('messages.createError', { field: t('title') }))
            );
            return;
          }
        }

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

  async function fetchMerchantOptions(query: string) {
    const result = await getMerchantsWithNameAction(query);

    if (!result?.success || !result?.data?.items) {
      toast.error(
        result?.message ||
          tCommon('messages.fetchError', {
            field: t('supplier')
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
      label: item.name?.find((n: any) => n.locale === activeLocale)?.value || ''
    }));
  }

  useEffect(() => {
    if (!!settingsLocales?.length) {
      form.setValue('name', defaultNameValues);
      form.setValue('description', defaultDescriptionValues);
    }
  }, [settingsLocales]);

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
                  : product?.name?.find(n => n?.locale === activeLocale)
                      ?.value || '',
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
                name="brandId"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>{`${t('brand')} *`}</FormLabel>
                    <FormControl>
                      <AutocompleteSelect
                        name={field.name}
                        defaultOptions={defaultBrandOptions}
                        defaultValue={product?.brand?.name}
                        placeholder={tCommon('placeholders.search', {
                          field: `${t('brand')}`
                        })}
                        fetchOptions={fetchBrandOptions}
                        error={fieldState.invalid}
                        onValueChange={value => {
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                key={`${activeLocale}-name`}
                name={`name.${activeLocale}` as const}
                render={({ field, fieldState }) => (
                  <FormItem className="md:col-span-4">
                    <FormLabel>
                      {t('name')}
                      {settingsLocales.find(l => l.code === activeLocale)
                        ?.default && ' *'}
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
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>{`${t('sku')} *`}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('sku')
                        })}
                        {...field}
                        error={fieldState.invalid}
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
                name="familyId"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <AutocompleteSelect
                      label={`${t('productFamily')} *`}
                      name={field.name}
                      defaultOptions={defaultProductFamilyOptions}
                      defaultValue={
                        product?.family?.name?.find(
                          n => n.locale === activeLocale
                        )?.value || ''
                      }
                      placeholder={tCommon('placeholders.search', {
                        field: t('productFamily')
                      })}
                      error={fieldState.invalid}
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
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="merchants"
                render={({ field }) => (
                  <FormItem>
                    <AutocompleteSelect
                      leftIcon={<SearchIcon />}
                      label={`${t('supplier')}`}
                      name={field.name}
                      defaultOptions={defaultMerchantOptions}
                      defaultValue={product?.merchants?.[0]?.name || ''}
                      placeholder={tCommon('placeholders.search', {
                        field: `${t('supplier')}`
                      })}
                      fetchOptions={fetchMerchantOptions}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="barcode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('barcode')}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('barcode')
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
                name="cargoDesi"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('desi')}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('desi')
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
                name="cargoHsCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('hsCode')}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('hsCode')
                        })}
                        {...field}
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

              <FormField
                control={form.control}
                name="tags"
                render={TagInputField}
              />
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

export const TagInputField = ({ field }) => {
  const t = useTranslations('products');
  const tCommon = useTranslations('common');
  const currentTags = field.value || [];
  const [inputValue, setInputValue] = React.useState('');

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (trimmed && !currentTags.includes(trimmed)) {
      field.onChange([...currentTags, trimmed]);
    }
  };

  const removeTag = (index: number) => {
    const updated = [...currentTags];
    updated.splice(index, 1);
    field.onChange(updated);
  };

  return (
    <FormItem className="md:col-span-4">
      <FormLabel>{t('tag')}</FormLabel>
      <FormControl>
        <div>
          <Input
            maxLength={30}
            value={inputValue}
            onChange={e => {
              const filteredValue = e.target.value.replace(
                /[^a-zA-Z0-9ğüşıöçĞÜŞİÖÇ\s]/g,
                ''
              );
              setInputValue(filteredValue);
            }}
            leftIcon={<SearchIcon />}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addTag(inputValue);
                setInputValue('');
              }
              if (
                e.key === 'Backspace' &&
                inputValue === '' &&
                currentTags.length > 0
              ) {
                removeTag(currentTags.length - 1);
              }
            }}
            placeholder={tCommon('placeholders.addFieldAndPressEnter', {
              field: t('tag')
            })}
          />

          {currentTags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-3">
              {currentTags.map((tag, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2.5 pl-4 pr-3 py-[10px] text-xs bg-[#F2F2F2] border border-[#E0E0E0] rounded-full font-medium">
                  {tag}
                  <button
                    type="button"
                    className="text-muted-foreground bg-[#939393] rounded-full p-1"
                    onClick={() => removeTag(index)}>
                    <XIcon className="w-1.5 h-1.5 !fill-white !text-white" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </FormControl>
      <FormMessage />
    </FormItem>
  );
};
