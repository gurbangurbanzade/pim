'use client';

import React, { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TAttribute } from '@/types/attribute.type';
import { TProduct, TProductAttributeGroup } from '@/types/product.type';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetTitle
} from '@/components/ui/sheet';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ProductInfo from '@/components/pages/products/product-info';
import Spinner from '@/components/shared/spinner';
import {
  getProductAttributesAction,
  getProductDetailAction,
  getProductImagesAction
} from '@/app/(protected)/(sidebar)/products/actions';

import DescriptionTab from './tabs/Description';
import FeaturesTab from './tabs/Features';
import ImagesTab from './tabs/Images';

type Props = {
  productId?: number;
  onClose?: () => void;
  defaultCurrencyCode: string;
};

const ProductPreview = ({ productId, onClose, defaultCurrencyCode }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [product, setProduct] = useState<TProduct | null>(null);
  const [images, setImages] = useState<string[] | null>(null);

  const [attributeGroups, setAttributeGroups] = useState<
    TProductAttributeGroup[]
  >([]);
  const tCommon = useTranslations('common');
  const t = useTranslations('products');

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
      getProductImagesAction(productId).then(imagesResult => {
        setImages(imagesResult?.data?.items?.map(i => i?.uri?.[0].uri) || []);
      });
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
        setAttributeGroups(attributesResult.data?.attributes || []);
      } else {
        toast.error(
          attributesResult?.message ||
            'Ürün özellikleri alınırken bir hata oluştu.'
        );
      }
    });
  }, [productId]);

  function handleClose() {
    setProduct(null);
    setImages(null);
    if (onClose) onClose();
  }
  return (
    <Sheet open={!!productId} onOpenChange={handleClose}>
      <SheetContent className="w-full sm:max-w-[720px] p-6 md:p-[34px] overflow-y-auto">
        {isLoading ? (
          <SheetTitle>
            <Spinner className="mt-40" />
          </SheetTitle>
        ) : product ? (
          <SheetBody className="gap-y-4">
            <SheetTitle className="w-full pb-2.5 border-b border-softGray text-xs font-bold">
              {tCommon('actions.preview', {
                field: t('title')
              })}
            </SheetTitle>
            <div className="my-5 flex justify-end gap-x-2.5">
              <Link href={`/products/${productId}/edit`}>
                <Button variant="orange">{t('edit-info')}</Button>
              </Link>
              <Link href={`/products/${productId}/attributes`}>
                <Button variant="view">{t('edit-attributes')}</Button>
              </Link>
            </div>
            <ProductInfo product={product} />
            <Tabs defaultValue="features" className="w-full ">
              <TabsList className="w-full text-xs">
                <TabsTrigger value="features" className="text-xs">
                  {t('features')}
                </TabsTrigger>
                <TabsTrigger value="images" className="text-xs">
                  {t('imageAndFile')}
                </TabsTrigger>
                <TabsTrigger value="description" className="text-xs">
                  {t('description')}
                </TabsTrigger>
              </TabsList>
              <FeaturesTab attributeGroups={attributeGroups} />
              <ImagesTab images={images} />
              <DescriptionTab product={product} />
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
