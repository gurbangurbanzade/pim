'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { DEFAULT_LOCALE } from '@/constants';
import { PlaceType } from '@/types/enums/common';
import { TProduct } from '@/types/product.type';
import { useLanguageSettings } from '@/hooks/use-language-settings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import Breadcrumb from '@/components/shared/breadcrumb';
import LanguageFlag from '@/components/shared/language-flag';
import { ViewList } from '@/components/shared/view-list';
import { productDeleteAction } from '@/app/(protected)/(sidebar)/products/actions';

type Props = {
  product: TProduct;
};

const ViewProduct = ({ product }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const { settingsLocales } = useLanguageSettings(PlaceType.WEB);
  const [activeLocale, setActiveLocale] = useState<string>(
    settingsLocales.find(l => l.isDefault)?.code || DEFAULT_LOCALE
  );
  const router = useRouter();
  const t = useTranslations('products');
  const tMenu = useTranslations('menu');
  const tCommon = useTranslations('common');

  const name = product.name?.find(n => n?.locale === activeLocale)?.value;
  const description = product.description?.find(
    d => d?.locale === activeLocale
  )?.value;

  const data = [
    { label: 'ID', value: product.id },
    { label: t('sku'), value: product.sku },
    { label: t('name'), value: name },
    { label: t('description'), value: description },
    { label: t('status'), value: product.status },
    { label: t('taxRate'), value: product.prices?.[0]?.taxRate + ' %' },
    { label: t('brand'), value: product.brand?.name },
    {
      label: t('productFamily'),
      value: product.family?.name?.find(n => n.locale === activeLocale)?.value
    },
    ...(product.prices?.map(p => ({
      label: `${p.currencyCode} - ${p.priceType === 'sale' ? `${t('sale')}` : ''} ${t('price')}`,
      value: p.price
    })) || [])
  ];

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

  return (
    <>
      <Breadcrumb
        title={tCommon('actions.viewField', { field: t('title') })}
        items={[
          { label: tMenu('productManagement'), href: '/products' },
          { label: t('list'), href: '/products' },
          {
            label:
              product?.name.find(l => l.locale === activeLocale)?.value ||
              tCommon('actions.viewField', { field: t('title') }),
            href: '#'
          }
        ]}
      />

      <Card className="pt-4">
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 justify-end mb-1">
              {settingsLocales.map(lang => (
                <Button
                  key={lang.code}
                  variant={lang.code === activeLocale ? 'primary' : 'secondary'}
                  onClick={() => setActiveLocale(lang.code)}>
                  <LanguageFlag lang={lang} />
                </Button>
              ))}
            </div>
            <div className="flex gap-2 flex-wrap">
              <Link href={`/products/${product?.id}/edit`}>
                <Button variant="warning">
                  {tCommon('actions.update', { field: t('title') })}
                </Button>
              </Link>
              <Button
                variant="destructive"
                disabled={isLoading}
                onClick={() => setIsDeleteConfirmOpen(true)}>
                {tCommon('actions.delete', { field: t('title') })}
              </Button>
              <Button variant="outline" onClick={router.back}>
                {tCommon('actions.back')}
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <ViewList data={data} />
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

export default ViewProduct;
