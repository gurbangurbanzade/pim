'use client';

import React, { useEffect, useMemo, useState, useTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { TrashIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import { DEFAULT_LOCALE } from '@/constants';
import { TProduct, TProductAttributeGroup } from '@/types/product.type';
import { cn } from '@/lib/utils';
import { useLocale } from '@/hooks/use-locale';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import FileUploader from '@/components/customs/file-uploader';
import ProductInfo from '@/components/pages/products/product-info';
import Breadcrumb from '@/components/shared/breadcrumb';
import LanguageSelect from '@/components/shared/language-select';
import {
  attributeValueMediaCreateAction,
  productAttributeValueCreateAction,
  productDeleteAction
} from '@/app/(protected)/(sidebar)/products/actions';

interface AttributeFormValues {
  attributes: {
    [attributeKey: string]: {
      [locale: string]: any;
    };
  };
}

interface Props {
  product: TProduct;
  attributeGroups: TProductAttributeGroup[];
}

const FormContainer = ({ product, attributeGroups }: Props) => {
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const { activeLocale, setActiveLocale, settingsLocales } = useLocale();
  const [openedAccordions, setOpenedAccordions] = useState<string[]>(
    attributeGroups.map(ag => String(ag.groupId)) || []
  );
  console.log('FormContainer rendered with attributeGroups:', attributeGroups);

  const [isLoading, startTransition] = useTransition();
  const router = useRouter();
  const tCommon = useTranslations('common');
  const t = useTranslations('products');
  const tUi = useTranslations('ui');
  const tMenu = useTranslations('menu');

  const defaultValues = useMemo<AttributeFormValues>(() => {
    const attributes: AttributeFormValues['attributes'] = {};
    const seenAttrIds = new Set<number>();

    attributeGroups.forEach(group => {
      group.attributes.forEach(attr => {
        const key = `${group.groupId}_${attr.id}`;
        if (!attributes[key]) attributes[key] = {};

        if (attr.type === 'image') {
          attr.images?.forEach(image => {
            attributes[key][DEFAULT_LOCALE] = image.uri?.[0]?.uri || '';
          });
          return;
        }

        if (!seenAttrIds.has(attr.id!)) {
          seenAttrIds.add(attr.id!);
          attr.value?.forEach(val => {
            attributes[key][val.locale] =
              attr.type === 'boolean'
                ? val.value === 'true'
                : attr.type === 'number'
                  ? Number(val.value)
                  : val.value;
          });
        }
      });
    });

    return { attributes };
  }, [attributeGroups]);

  const methods = useForm<AttributeFormValues>({
    defaultValues
  });

  useEffect(() => {
    methods.reset(defaultValues);
  }, [defaultValues, activeLocale]);

  const handleFileUpload = async (
    file: File,
    attrId: number,
    groupIndex: number,
    groupId: number
  ) => {
    const formData = new FormData();
    formData.append('entityId', String(attrId));
    formData.append('entityType', 'attribute');
    formData.append('productId', String(product.id));
    formData.append(`files[0][file]`, file);
    formData.append(`files[0][group]`, String(groupIndex));

    const result = await attributeValueMediaCreateAction(formData);

    if (!result?.success) {
      toast.error(result?.message || tCommon('messages.uploadError'));
    } else {
      const uriItem = result.data[0]?.uri?.find(
        u => u.locale === DEFAULT_LOCALE
      );
      const imageUrl = uriItem?.uri;

      if (imageUrl) {
        const fieldPath =
          `attributes.${groupId}_${attrId}.${DEFAULT_LOCALE}` as const;
        methods.setValue(fieldPath, imageUrl);
      } else {
        toast.error('Image URL not found in response');
      }
    }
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
            tCommon('messages.deleteError', { field: t('title') })
        );
      } else {
        toast.success(tCommon('messages.deleteSuccess', { field: t('title') }));
        router.push('/products');
      }
    });
  }

  async function onSubmit(data: AttributeFormValues) {
    startTransition(async () => {
      const payload = Object.entries(data.attributes)
        .map(([key, locales]) => {
          const [_, attrIdStr] = key.split('_');
          const attr = attributeGroups
            .flatMap(group => group.attributes)
            .find(a => String(a.id) === attrIdStr);

          if (!attr) return null;

          const defaultValue = locales[DEFAULT_LOCALE];
          type TValue = { locale: string; value: any }[];
          let values: TValue | { value: TValue }[] = [];

          if (attr.type === 'text') {
            values = Object.entries(locales).map(([locale, value]) => ({
              locale,
              value
            }));
          } else if (attr.type === 'select') {
            values =
              defaultValue?.length > 0
                ? [
                    {
                      value: settingsLocales.map(({ code }) => ({
                        locale: code,
                        value: defaultValue
                      }))
                    }
                  ]
                : [];
          } else {
            values = settingsLocales
              .map(({ code }) => ({
                locale: code,
                value:
                  attr.type === 'number' ? Number(defaultValue) : defaultValue
              }))
              .filter(i => i.value !== undefined && i.value !== null);
          }

          return {
            attributeId: Number(attrIdStr),
            entityType: 'product',
            entityId: product.id,
            value: values
          };
        })
        .filter(Boolean)
        .filter(att => att!.value.length > 0);

      console.log('payload', payload);

      const resultPromise = productAttributeValueCreateAction({
        attributeValues: payload
      });

      toast.promise(resultPromise, {
        pending: tCommon('messages.updating', { field: t('title') })
      });
      const result = await resultPromise;

      if (!result?.success) {
        toast.error(
          result?.message ||
            tCommon('messages.updateError', { field: t('title') })
        );
      } else {
        toast.success(tCommon('messages.updateSuccess', { field: t('title') }));
      }
    });
  }

  return (
    <FormProvider {...methods}>
      <form id="product-form" onSubmit={methods.handleSubmit(onSubmit)}>
        <div className="flex justify-between">
          <Breadcrumb
            title={tCommon('actions.update', { field: t('productAttributes') })}
            items={[
              { label: tMenu('productManagement'), href: '/products' },
              { label: t('list'), href: '/products' },
              {
                label:
                  product?.name?.find(n => n?.locale === activeLocale)?.value ||
                  '',
                href: '#'
              }
            ]}
          />
          <div className="flex items-center gap-[10px]">
            <Button variant="outline" type="button" onClick={router.back}>
              {tCommon('actions.back')}
            </Button>
            <Button
              variant="destructive"
              type="button"
              onClick={() => setIsDeleteConfirmOpen(true)}>
              {tCommon('actions.delete', { field: t('title') })}
            </Button>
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
        <Card>
          <CardContent className="p-5">
            <ProductInfo product={product} />
            <div className="flex items-center justify-end gap-3 mt-2 md:-mt-[38px]">
              <div className="w-[272px]">
                <LanguageSelect
                  value={activeLocale || ''}
                  onValueChange={setActiveLocale}
                />
              </div>
              <Button type="button" variant={'default'}>
                {tCommon('actions.translate')}
              </Button>
            </div>
            <Accordion
              onValueChange={setOpenedAccordions}
              type="multiple"
              className="w-full grid grid-cols-2 gap-4 mt-[34px]"
              defaultValue={openedAccordions}>
              {attributeGroups.map((ag, groupIndex) => (
                <AccordionItem
                  key={ag.groupId}
                  value={String(ag.groupId)}
                  className={cn(
                    '!border border-lightGray rounded-[3px] overflow-hidden ',
                    openedAccordions.includes(String(ag.groupId))
                      ? 'h-full'
                      : 'h-fit'
                  )}>
                  <AccordionTrigger className="bg-[#3C82F64D] rounded-b-none rounded-t-[2px] pl-6 py-2.5 pr-3.5 uppercase font-bold text-xs !no-underline">
                    {ag.groupName.find(name => name.locale === activeLocale)
                      ?.value ||
                      ag.groupAlias ||
                      '-'}
                  </AccordionTrigger>
                  <AccordionContent className="flex flex-col gap-4 text-balance px-6 py-4 text-xs font-bold !h-full">
                    {ag.attributes.map(attr => {
                      const key = `${ag.groupId}_${attr.id}`;
                      const fieldPath =
                        `attributes.${key}.${activeLocale}` as const;
                      const value = methods.watch(fieldPath);
                      console.log('fieldPath: ', fieldPath, ' value: ', value);

                      return (
                        <div
                          key={key}
                          className="flex items-center justify-between gap-4">
                          <label className="text-xs w-1/3">
                            {attr.name.find(n => n.locale === activeLocale)
                              ?.value ||
                              attr.alias ||
                              '-'}
                          </label>
                          <div className="w-2/3">
                            {(() => {
                              switch (attr.type) {
                                case 'text':
                                case 'number':
                                case 'date':
                                  return (
                                    <Input
                                      type={
                                        attr.type === 'number'
                                          ? 'number'
                                          : attr.type === 'date'
                                            ? 'date'
                                            : 'text'
                                      }
                                      value={value || ''}
                                      onChange={e =>
                                        methods.setValue(
                                          fieldPath,
                                          e.target.value
                                        )
                                      }
                                      className="max-w-[200px] ml-auto"
                                    />
                                  );
                                case 'boolean':
                                  return (
                                    <div className="w-fit ml-auto">
                                      <Switch
                                        checked={!!value}
                                        onCheckedChange={val =>
                                          methods.setValue(fieldPath, val)
                                        }
                                      />
                                    </div>
                                  );
                                case 'select':
                                  return (
                                    <Select
                                      value={String(value || '')}
                                      onValueChange={val =>
                                        methods.setValue(fieldPath, String(val))
                                      }>
                                      <SelectTrigger className="max-w-[200px] ml-auto">
                                        <SelectValue
                                          placeholder={tUi(
                                            'select.placeholder'
                                          )}
                                        />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {attr.options?.map(opt => (
                                          <SelectItem
                                            key={opt.id}
                                            value={String(opt.id)}>
                                            {opt.value.find(
                                              v => v.locale === activeLocale
                                            )?.value || 'Unnamed'}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  );
                                case 'file':
                                  return (
                                    <div className="max-w-[200px] ml-auto">
                                      <FileUploader
                                        type="file"
                                        value={value}
                                        onChange={file => {
                                          if (file)
                                            handleFileUpload(
                                              file,
                                              attr.id!,
                                              groupIndex,
                                              ag.groupId
                                            );
                                          else methods.setValue(fieldPath, '');
                                        }}
                                      />
                                    </div>
                                  );
                                case 'image':
                                  return (
                                    <div className="max-w-[200px] ml-auto">
                                      <FileUploader
                                        type="image"
                                        value={value}
                                        onChange={file => {
                                          if (file)
                                            handleFileUpload(
                                              file,
                                              attr.id!,
                                              groupIndex,
                                              ag.groupId
                                            );
                                          else methods.setValue(fieldPath, '');
                                        }}
                                      />
                                      {/* {value && (
                                        <div className="relative">
                                          <Image
                                            src={value}
                                            alt="Preview"
                                            width={80}
                                            height={80}
                                            className=""
                                          />
                                          <div className="absolute top-0 left-0 bottom-0 right-0 opacity-0 hover:opacity-100 bg-black/30 transition-all ">
                                            <TrashIcon
                                              className="absolute right-0.5 top-0.5 w-3.5 h-3.5 cursor-pointer text-white"
                                              onClick={() =>
                                                methods.setValue(fieldPath, '')
                                              }
                                            />
                                          </div>
                                        </div>
                                      )}
                                      <Input
                                        type="file"
                                        className="max-w-[200px] ml-auto"
                                        onChange={e => {
                                          const file = e.target.files?.[0];
                                          if (file)
                                            handleFileUpload(
                                              file,
                                              attr.id!,
                                              groupIndex,
                                              ag.groupId
                                            );
                                        }}
                                      /> */}
                                    </div>
                                  );
                                default:
                                  return <span>Unsupported</span>;
                              }
                            })()}
                          </div>
                        </div>
                      );
                    })}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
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
      </form>
    </FormProvider>
  );
};

export default FormContainer;
