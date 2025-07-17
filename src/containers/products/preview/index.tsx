'use client';

import React, { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { formatDateWithTime } from '@/helper/date';
import { Edit2Icon, EyeIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TAttribute } from '@/types/attribute.type';
import { TProduct } from '@/types/product.type';
import { getCurrencySymbolByCode } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetTitle
} from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Spinner from '@/components/shared/spinner';
import StatusBadge from '@/components/shared/status-badge';
import {
  getProductAttributesAction,
  getProductDetailAction
} from '@/app/(protected)/(sidebar)/products/actions';

type Props = {
  productId?: number;
  onClose?: () => void;
  defaultCurrencyCode: string;
};

const ProductPreview = ({ productId, onClose, defaultCurrencyCode }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [product, setProduct] = useState<TProduct | null>(null);
  const [attributes, setAttributes] = useState<TAttribute[]>([]);
  const tCommon = useTranslations('common');
  const t = useTranslations('products');
  const currencySymbol = getCurrencySymbolByCode(defaultCurrencyCode);

  useEffect(() => {
    setProduct(null);
    if (!productId) {
      return;
    }
    startTransition(async () => {
      const resultPromises = [
        getProductDetailAction(productId),
        getProductAttributesAction(productId)
      ];
      const [detailResult, attributesResult] =
        await Promise.all(resultPromises);

      if (detailResult?.success) {
        setProduct(detailResult.data);
      } else {
        toast.error(
          detailResult?.message || 'Ürün detayları alınırken bir hata oluştu.'
        );
      }
      if (attributesResult?.success) {
        setAttributes(attributesResult.data);
      } else {
        toast.error(
          attributesResult?.message ||
            'Ürün özellikleri alınırken bir hata oluştu.'
        );
      }
    });
  }, [productId]);

  const productFields = [
    { key: 'id', label: 'ID', value: product?.id },
    { key: 'sku', label: t('sku'), value: product?.sku },
    { key: 'status', label: t('status'), value: product?.status },
    {
      key: 'createdAt',
      label: t('createdAt'),
      value: formatDateWithTime(product?.createdAt || '')
    },
    {
      key: 'price',
      label: t('price'),
      value: ` ${currencySymbol}`
    }
  ];

  return (
    <Sheet open={!!productId} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-[720px] p-6 md:p-[34px]">
        {isLoading ? (
          <SheetTitle>
            <Spinner className="mt-40" />
          </SheetTitle>
        ) : product ? (
          <SheetBody className="gap-y-4">
            <SheetTitle className="w-full pb-2.5 border-b border-softGray">
              {tCommon('actions.preview', {
                field: t('title')
              })}
            </SheetTitle>
            <div className="my-5 flex justify-end gap-x-2.5">
              <Link href={`/products/${productId}/view`}>
                <Button variant="orange">{t('edit-info')}</Button>
              </Link>
              <Link href={`/products/${productId}/edit`}>
                <Button variant="view">{t('edit-attributes')}</Button>
              </Link>
            </div>
            {/* <div className="grid grid-cols-2 sm:grid-cols-3  md:grid-cols-5 gap-2">
              {productFields.map(field => (
                <div
                  key={field.key}
                  className="border border-gray-500/30 rounded-md px-1 py-2 flex flex-col gap-1 items-center justify-center">
                  <div className="text-xs text-muted-foreground">
                    {field.label}
                  </div>
                  <div className="text-sm font-semibold">{field.value}</div>
                </div>
              ))}
            </div> */}
            <div className="grid md:grid-cols-[180px,1fr] gap-5">
              <div className="w-full h-[180px] border border-softGray rounded-[3px] p-4 md:p-[23px]">
                <img
                  src={'/images/icons/image-placeholder.svg'}
                  onError={e => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/images/icons/image-placeholder.svg';
                  }}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h2 className="font-bold text-lg text-black tracking-[0%]">
                  {product.name.filter(Boolean)[0].value}
                </h2>
                <div className="mt-4 mb-2.5 text-xs flex gap-x-2.5 items-center">
                  <span className="text-black font-bold">{t('status')}: </span>
                  <StatusBadge
                    status={product.status}
                    label={t(`statusOptions.${product.status}`)}
                  />
                </div>
                <div className="flex gap-x-[30px] items-center flex-wrap text-xs">
                  <div className="flex gap-x-2.5 items-center">
                    <span className="text-black font-bold">{t('sku')}: </span>
                    <span className="font-medium">{product.sku}</span>
                  </div>
                  <div className="flex gap-x-2.5 items-center">
                    <span className="text-black font-bold">{t('brand')}: </span>
                    <span className="font-medium">
                      {product.brand?.name || '-'}
                    </span>
                  </div>
                  <div className="flex gap-x-2.5 items-center">
                    <span className="text-black font-bold">
                      {t('productFamily')}:{' '}
                    </span>
                    <span className="font-medium">
                      {product.family?.name?.[0]?.value || '-'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <Tabs defaultValue="features" className="w-full ">
              <TabsList className="w-full">
                <TabsTrigger value="features">{t('features')}</TabsTrigger>
                <TabsTrigger value="imageAndFile">
                  {t('imageAndFile')}
                </TabsTrigger>
                <TabsTrigger value="description">
                  {t('description')}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="features">Features</TabsContent>
              <TabsContent value="imageAndFile">ImageAndFiles</TabsContent>
              <TabsContent value="description" className="bg-muted rounded-md">
                {product.description.filter(Boolean).map(desc => (
                  <div key={desc.locale} className="p-4">
                    <h3 className="text-lg font-semibold mb-2">
                      {desc.locale}
                    </h3>
                    <div
                      className="prose max-w-none"
                      dangerouslySetInnerHTML={{ __html: desc.value }}
                    />
                  </div>
                ))}
              </TabsContent>
            </Tabs>
          </SheetBody>
        ) : (
          <SheetTitle className="text-center">
            {tCommon('messages.notFound', {
              field: t('title')
            })}
            !
          </SheetTitle>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default ProductPreview;
