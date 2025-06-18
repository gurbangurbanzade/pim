'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDateWithTime } from '@/helper/date';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TPermission } from '@/types/permission.type';
import { TRole } from '@/types/role.type';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormLabel } from '@/components/ui/form';
import CheckboxField from '@/components/customs/checkbox-field';
import Breadcrumb from '@/components/shared/breadcrumb';
import { ViewList } from '@/components/shared/view-list';
import { roleDeleteAction } from '@/app/(protected)/(sidebar)/roles/actions';

type Props = {
  role: TRole;
  permissions?: TPermission[];
  rolePermissions?: {
    roleId: string;
    permissionId: string;
  }[];
};

const ViewContainer = ({ role, permissions, rolePermissions }: Props) => {
  console.log(role, 'role');
  console.log(permissions, 'permissions');
  console.log(rolePermissions, 'rolePermissions');
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('roles');
  const tCommon = useTranslations('common');

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = roleDeleteAction(role?.id ?? 0);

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
        router.push('/roles');
      }
    });
  }

  const data = [
    {
      label: 'ID',
      value: role?.id
    },
    {
      label: t('name'),
      value: role?.name
    },
    {
      label: t('description'),
      value: role?.description
    },
    {
      label: t('createdAt'),
      value: role?.createdAt && formatDateWithTime(role?.createdAt)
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
            <Link href={`/roles/${role?.id}/edit`}>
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
            <Link href={`/roles`}>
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
          <div className="mt-3">
            <span className="text-muted-foreground ">{t('permissions')}</span>
            <div className="grid grid-cols-12 gap-4 mt-2">
              {rolePermissions &&
                rolePermissions?.map(
                  permission =>
                    permissions?.find(
                      perm => perm?.id == Number(permission?.permissionId)
                    )?.description && (
                      <div key={permission.permissionId} className="col-span-4">
                        <CheckboxField
                          isDisabled={true}
                          name={permission.permissionId}
                          label={
                            permissions?.find(
                              perm =>
                                perm?.id == Number(permission?.permissionId)
                            )?.description
                          }
                          checked={true}
                        />
                      </div>
                    )
                )}
            </div>
          </div>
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
