'use client';

import React, { useState, useTransition } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { PlaceType } from '@/types/enums/common';
import { TMedia } from '@/types/media.type';
import { TPermission } from '@/types/permission.type';
import { TRole } from '@/types/role.type';
import { useLanguage } from '@/hooks/use-language';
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
  const { locale } = useLanguage(PlaceType.WEB);
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('medias');
  const tCommon = useTranslations('common');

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
          <div>
            <Image
              src={
                media?.uri?.find(u => u?.locale === locale)?.uri ||
                '/images/icons/image-placeholder.svg'
              }
              alt={media.entityType}
              width={250}
              height={250}
            />
          </div>
        </CardContent>
      </Card>
    </>
  );
};

export default ViewContainer;
