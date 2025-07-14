'use client';

import React, { use, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDateWithTime } from '@/helper/date';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TMerchant } from '@/types/merchant.type';
import { TUser } from '@/types/user.type';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import Breadcrumb from '@/components/shared/breadcrumb';
import { ViewList } from '@/components/shared/view-list';
import { merchantDeleteAction } from '@/app/(protected)/(sidebar)/merchants/actions';
import { userDeleteAction } from '@/app/(protected)/(sidebar)/users/actions';

type Props = {
  merchant: TMerchant;
};

const ViewContainer = ({ merchant }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('merchants');
  const tMenu = useTranslations('menu');
  const tCommon = useTranslations('common');

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = merchantDeleteAction(Number(merchant?.id) ?? 0);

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
        router.push('/merchants');
      }
    });
  }

  const data = [
    {
      label: 'ID',
      value: merchant?.id
    },
    {
      label: t('firstName'),
      value: merchant?.authorizedPerson?.firstName
    },
    {
      label: t('lastName'),
      value: merchant?.authorizedPerson?.lastName
    },
    {
      label: t('email'),
      value: merchant?.email
    },
    {
      label: t('merchantType'),
      value: merchant?.merchantType
    },
    {
      label: t('phoneNumber'),
      value: merchant?.phoneNumber
    },
    {
      label: t('taxNumber'),
      value: merchant?.taxNumber
    },
    {
      label: t('address'),
      value: merchant?.address
    },
    {
      label: t('status'),
      value: merchant?.status
    }
  ];

  return (
    <>
      <div className="flex items-start justify-between">
        <Breadcrumb
          title={tCommon('actions.viewField', { field: t('title') })}
          items={[
            { label: tMenu('userManagement'), href: '/users' },
            { label: t('list'), href: '/users' },
            {
              label: `${merchant?.authorizedPerson?.firstName} ${merchant?.authorizedPerson?.lastName}`,
              href: '#'
            }
          ]}
        />
        <div className="flex items-center justify-end gap-3">
          <Link href={`/merchants/${merchant?.id}/edit`}>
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
