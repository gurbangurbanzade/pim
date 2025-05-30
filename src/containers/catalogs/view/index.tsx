'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDateWithTime } from '@/helper/date';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TCatalog } from '@/types/catalog.type';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import Breadcrumb from '@/components/shared/breadcrumb';
import { ViewList } from '@/components/shared/view-list';
import { catalogDeleteAction } from '@/app/(protected)/(sidebar)/catalogs/actions';

type Props = {
  catalog: TCatalog;
};

const ViewContainer = ({ catalog }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('catalogs');
  const tCommon = useTranslations('common');

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = catalogDeleteAction(catalog?.id ?? 0);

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
        router.push('/catalogs');
      }
    });
  }

  const data = [
    {
      label: 'ID',
      value: catalog?.id
    },
    {
      label: t('name'),
      value: catalog?.name
    },
    {
      label: tCommon('columns.createdAt'),
      value: catalog?.createdAt && formatDateWithTime(catalog?.createdAt)
    },
    {
      label: t('status'),
      value: catalog?.status
    },
    {
      label: t('priceList'),
      value: catalog?.priceList?.name
    },
    {
      label: t('priceListStatus'),
      value: catalog?.priceList?.status
    },
    {
      label: t('priceListCreatedAt'),
      value:
        catalog?.priceList?.createdAt &&
        formatDateWithTime(catalog?.priceList?.createdAt)
    }
  ];

  return (
    <>
      <Breadcrumb
        title={tCommon('actions.viewField', { field: t('title') })}
        items={[
          { label: t('list'), href: '/roles' },
          { label: t('title'), href: '#' }
        ]}
      />

      <Card className="pt-4">
        <CardHeader>
          <div className="flex items-center justify-end gap-3">
            <Link href={`/catalogs/${catalog?.id}/edit`}>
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
            <Link href={`/catalogs`}>
              <Button variant="outline">
                {tCommon('actions.returnToList', {
                  field: t('title')
                })}
              </Button>
            </Link>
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
