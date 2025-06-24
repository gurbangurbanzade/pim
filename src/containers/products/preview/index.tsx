'use client';

import React, { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { formatDateWithTime } from '@/helper/date';
import { Edit2Icon, EyeIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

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
import { getProductDetailAction } from '@/app/(protected)/(sidebar)/products/actions';

type Props = {
  productId?: number;
  onClose?: () => void;
  defaultCurrencyCode: string;
};

const ProductPreview = ({ productId, onClose, defaultCurrencyCode }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [product, setProduct] = useState<TProduct | null>(null);
  const tCommon = useTranslations('common');
  const t = useTranslations('products');
  const currencySymbol = getCurrencySymbolByCode(defaultCurrencyCode);

  useEffect(() => {
    setProduct(null);
    if (!productId) {
      return;
    }
    startTransition(async () => {
      const result = await getProductDetailAction(productId);
      if (result?.success) {
        setProduct(result.data);
      } else {
        toast.error(
          result?.message || 'Ürün detayları alınırken bir hata oluştu.'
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
      <SheetContent className="w-full sm:max-w-[800px] py-10">
        {isLoading ? (
          <SheetTitle>
            <Spinner className="mt-40" />
          </SheetTitle>
        ) : product ? (
          <SheetBody className="gap-y-4">
            <div className="flex gap-2 justify-between">
              <SheetTitle className="max-w-[480px]">
                {product.name.filter(Boolean)[0].value}
              </SheetTitle>
              <div className="flex  gap-2">
                <Link href={`/products/${productId}/view`}>
                  <Button variant="outline">
                    <EyeIcon />
                  </Button>
                </Link>
                <Link href={`/products/${productId}/edit`}>
                  <Button>
                    <Edit2Icon />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3  md:grid-cols-5 gap-2">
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
