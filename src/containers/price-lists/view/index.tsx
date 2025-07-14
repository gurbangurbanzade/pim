'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDateWithTime } from '@/helper/date';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TPrice } from '@/types/price.type';
import { TProduct } from '@/types/product.type';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import AddProductDialog from '@/components/pages/price-lists/add-product-dialog';
import PriceListProducts from '@/components/pages/price-lists/price-list-products';
import Breadcrumb from '@/components/shared/breadcrumb';
import { ViewList } from '@/components/shared/view-list';
import { priceListDeleteAction } from '@/app/(protected)/(sidebar)/price-lists/actions';

type Props = {
  priceList: TPrice;
  products?: TProduct[];
  priceListProducts?: TProduct[];
};

const ViewContainer = ({ priceList, products, priceListProducts }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('priceLists');
  const tCommon = useTranslations('common');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = priceListDeleteAction(priceList?.id ?? 0);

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
        toast.success(
          tCommon('messages.deleteSuccess', {
            field: t('title')
          })
        );
        router.push('/price-lists');
      }
    });
  }

  const data = [
    {
      label: 'ID',
      value: priceList?.id
    },
    {
      label: t('name'),
      value: priceList?.name
    },
    {
      label: t('currencyCode'),
      value: priceList?.currencyCode
    },
    {
      label: tCommon('columns.createdAt'),
      value: priceList?.createdAt && formatDateWithTime(priceList?.createdAt)
    },
    {
      label: t('status'),
      value: priceList?.status
    }
  ];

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
      <div className="flex items-start justify-between">
        <Breadcrumb
          title={tCommon('actions.viewField', { field: t('title') })}
          items={[
            { label: t('list'), href: '/price-lists' },
            {
              label: priceList.name || '',
              href: '#'
            }
          ]}
        />
        <div className="flex items-center justify-end gap-3">
          <Link href={`/price-lists/${priceList?.id}/edit`}>
            <Button variant="warning">
              {tCommon('actions.update', {
                field: t('title')
              })}
            </Button>
          </Link>
          <Button
            variant="destructive"
            onClick={() => setIsDeleteConfirmOpen(true)}>
            {tCommon('actions.delete', {
              field: t('title')
            })}
          </Button>
          <Button onClick={router.back} variant="outline">
            {tCommon('actions.back')}
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader></CardHeader>

        <CardContent>
          <ViewList data={data} />
          <div className="mt-5 flex items-center justify-end mb-4">
            <Button
              variant={'success'}
              onClick={() => {
                setDialogOpen(true);
              }}>
              {t('addProduct')}
            </Button>
          </div>
          <PriceListProducts
            priceList={priceList}
            products={priceListProducts}
          />
          <AddProductDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            priceList={priceList}
            selectedProducts={selectedProducts}
            setSelectedProducts={setSelectedProducts}
            extraColumns={columns}
          />
        </CardContent>
      </Card>
      <ConfirmDialog
        onConfirm={onDeleteConfirm}
        onOpenChange={setIsDeleteConfirmOpen}
        open={isDeleteConfirmOpen}
        title={tCommon('messages.confirmDeleteTitle', {
          field: t('title')
        })}
        description={tCommon('messages.confirmDeleteDescription', {
          field: t('title')
        })}
      />
    </>
  );
};

export default ViewContainer;
