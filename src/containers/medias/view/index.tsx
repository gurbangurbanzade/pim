'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDateWithTime } from '@/helper/date';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TMedia } from '@/types/media.type';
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
  media: TMedia;
};

const ViewContainer = ({ media }: Props) => {
  console.log(media, 'media');

  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('medias');
  const tCommon = useTranslations('common');

  const data = [
    {
      label: 'ID',
      value: media?.id
    },
    // {
    //   label: t('name'),
    //   value: media?.name
    // },
    // {
    //   label: t('description'),
    //   value: media?.description
    // },
    {
      label: t('createdAt'),
      value: media?.createdAt && formatDateWithTime(media?.createdAt)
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
            <Button onClick={router.back} variant="outline">
              {tCommon('actions.back')}
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <ViewList data={data} />
        </CardContent>
      </Card>
    </>
  );
};

export default ViewContainer;
