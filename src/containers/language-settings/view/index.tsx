'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDateWithTime } from '@/helper/date';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TLanguageSetting } from '@/types/language-settings.type';
import { TPermission } from '@/types/permission.type';
import { TRole } from '@/types/role.type';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormLabel } from '@/components/ui/form';
import CheckboxField from '@/components/customs/checkbox-field';
import Breadcrumb from '@/components/shared/breadcrumb';
import { ViewList } from '@/components/shared/view-list';
import { languageSettingsDeleteAction } from '@/app/(protected)/(sidebar)/language-settings/actions';
import { roleDeleteAction } from '@/app/(protected)/(sidebar)/roles/actions';

type Props = {
  languageSettings: TLanguageSetting;
};

const ViewContainer = ({ languageSettings }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('language-settings');
  const tMenu = useTranslations('menu');
  const tCommon = useTranslations('common');

  // async function onDeleteConfirm() {
  //   startTransition(async () => {
  //     const resultPromise = languageSettingsDeleteAction(languageSettings?.id ?? 0);

  //     toast.promise(resultPromise, {
  //       pending: tCommon('messages.deleting', { field: t('title') })
  //     });
  //     const result = await resultPromise;

  //     if (!result?.success) {
  //       toast.error(
  //         result?.message ||
  //           tCommon('messages.deleteError', {
  //             field: t('title')
  //           })
  //       );
  //     } else {
  //       toast.success(
  //         tCommon('messages.deleteSuccess', {
  //           field: t('title')
  //         })
  //       );
  //       router.push('/roles');
  //     }
  //   });
  // }

  const data = [
    {
      label: 'ID',
      value: languageSettings?.id
    },
    {
      label: t('name'),
      value: languageSettings?.name
    },
    {
      label: t('code'),
      value: languageSettings?.code
    },
    {
      label: t('status'),
      value: languageSettings?.status
        ? t('statusOptions.active')
        : t('statusOptions.inactive')
    },
    {
      label: t('isDefault'),
      value: languageSettings?.status
        ? t('statusOptions.active')
        : t('statusOptions.inactive')
    }
  ];

  return (
    <>
      <Breadcrumb
        title={tCommon('actions.viewField', { field: t('title') })}
        items={[
          { label: tMenu('settings'), href: '/language-settings' },
          { label: t('list'), href: '/language-settings' },
          {
            label: languageSettings?.name || '',
            href: '#'
          }
        ]}
      />

      <Card className="pt-4">
        <CardHeader>
          <div className="flex items-center justify-end gap-3">
            <Link href={`/language-settings/${languageSettings?.code}/edit`}>
              <Button variant="warning">
                {tCommon('actions.update', {
                  field: t('title')
                })}
              </Button>
            </Link>
            {/* <Button
              variant="destructive"
              onClick={() => setIsDeleteConfirmOpen(true)}>
              {tCommon('actions.delete', {
                field: t('title')
              })}
            </Button> */}
            <Link href={`/language-settings`}>
              <Button variant="outline">{tCommon('actions.back')}</Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent>
          <ViewList data={data} />
        </CardContent>
      </Card>
      {/* <ConfirmDialog
        onConfirm={onDeleteConfirm}
        onOpenChange={setIsDeleteConfirmOpen}
        open={isDeleteConfirmOpen}
        title={tCommon('messages.confirmDeleteTitle', {
          field: t('title')
        })}
        description={tCommon('messages.confirmDeleteDescription', {
          field: t('title')
        })}
      /> */}
    </>
  );
};

export default ViewContainer;
