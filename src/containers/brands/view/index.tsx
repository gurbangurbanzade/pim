'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDateWithTime } from '@/helper/date';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TBrand } from '@/types/brand.type';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import Breadcrumb from '@/components/shared/breadcrumb';
import { ViewList } from '@/components/shared/view-list';
import { brandDeleteAction } from '@/app/(protected)/(sidebar)/brands/actions';
import Image from 'next/image';

type Props = {
  brand: TBrand;
};

const BrandViewContainer = ({ brand }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [mainImage, setMainImage] = useState(brand?.images && brand?.images?.length > 0 ? brand?.images[0] : undefined);
  const router = useRouter();
  const t = useTranslations('brands');
  const tMenu = useTranslations('menu');
  const tCommon = useTranslations('common');

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = brandDeleteAction(brand?.id ?? 0);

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
        router.push('/brands');
      }
    });
  }

  const data = [
    {
      label: 'ID',
      value: brand?.id
    },
    {
      label: t('name'),
      value: brand?.name
    },
    {
      label: t('status'),
      value: brand?.status
    }
  ];

  return (
    <>
      <div className="flex items-start justify-between">
        <Breadcrumb
          title={tCommon('actions.viewField', { field: t('title') })}
          items={[
            { label: tMenu('productManagement'), href: '/brands' },
            { label: t('list'), href: '/brands' },
            {
              label: brand?.name || '',
              href: '#'
            }
          ]}
        />
        <div className="flex items-center justify-end gap-3">
          <Link href={`/brands/${brand?.id}/edit`}>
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
          {
            mainImage ? (
            <div className="relative  w-[200px] h-[200px] md:w-[300px] md:h-[300px]">
                          <Image
                            src={mainImage?.uri[0]?.uri || ''}
                            alt={''}
                            fill={true}
                            style={{
                              objectFit: 'contain',
                              objectPosition: 'center'
                            }}
                          />
                        </div>
            ) : null
          }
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

export default BrandViewContainer;
