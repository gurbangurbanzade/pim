'use client';

import React, { use, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDateWithTime } from '@/helper/date';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TUser } from '@/types/user.type';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import Breadcrumb from '@/components/shared/breadcrumb';
import { ViewList } from '@/components/shared/view-list';
import { userDeleteAction } from '@/app/(protected)/(sidebar)/users/actions';

type Props = {
  user: TUser;
};

const ViewContainer = ({ user }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('users');
  const tMenu = useTranslations('menu');
  const tCommon = useTranslations('common');

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = userDeleteAction(Number(user?.id) ?? 0);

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
        router.push('/users');
      }
    });
  }

  const data = [
    {
      label: 'ID',
      value: user?.id
    },
    {
      label: t('username'),
      value: user?.username
    },
    {
      label: t('first_name'),
      value: user?.firstName
    },
    {
      label: t('last_name'),
      value: user?.lastName
    },
    {
      label: t('email'),
      value: user?.email
    },
    {
      label: 'AuthId',
      value: user?.authId
    },
    {
      label: t('role'),
      value: user?.role?.name
    },
    {
      label: tCommon('columns.createdAt'),
      value: user?.createdAt && formatDateWithTime(user?.createdAt)
    },
    {
      label: t('status'),
      value: user?.status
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
              label: `${user?.firstName} ${user?.lastName}`,
              href: '#'
            }
          ]}
        />
        <div className="flex items-center justify-end gap-3">
          <Link href={`/users/${user?.id}/edit`}>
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
