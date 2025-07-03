'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';
import { z } from 'zod';

import { TAttribute } from '@/types/attribute.type';
import { useLanguageSettings } from '@/hooks/use-language-settings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import Breadcrumb from '@/components/shared/breadcrumb';
import LanguageFlag from '@/components/shared/language-flag';
import { ViewList } from '@/components/shared/view-list';
import { attributeDeleteAction } from '@/app/(protected)/(sidebar)/attributes/actions';

type Props = {
  attribute: TAttribute;
};

const ViewContainer = ({ attribute }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const { settingsLocales } = useLanguageSettings();
  const [activeLocale, setActiveLocale] = useState<string | null>(
    settingsLocales?.find(l => l.isDefault)?.code || 'tr'
  );
  const router = useRouter();
  const t = useTranslations('attributes');
  const tMenu = useTranslations('menu');
  const tCommon = useTranslations('common');

  const data = [
    {
      label: 'ID',
      value: attribute?.id
    },
    {
      label: t('alias'),
      value: attribute?.alias
    },
    {
      label: t('name'),
      value: attribute?.name?.find(l => l.locale === activeLocale)?.value
    },
    {
      label: t('status'),
      value: attribute?.status
    },
    {
      label: t('type'),
      value: attribute?.attributeType
    },
    {
      label: `${t('group')} ${t('name')}`,
      value: attribute?.attributeGroup?.name?.find(
        l => l.locale === activeLocale
      )?.value
    }
    // {
    //   label: t('description'),
    //   value: role?.description
    // },
    // {
    //   label: t('createdAt'),
    //   value: role?.createdAt && formatDateWithTime(role?.createdAt)
    // }
  ];

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = attributeDeleteAction(attribute?.id ?? 0);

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
        toast.success(tCommon('messages.deleteSuccess', { field: t('title') }));
        router.push('/attributes');
      }
    });
  }

  return (
    <>
      <Breadcrumb
        title={tCommon('actions.viewField', { field: t('title') })}
        items={[
          { label: tMenu('productManagement'), href: '/attributes' },
          { label: t('list'), href: '/attributes' },
          {
            label:
              attribute?.name.find(n => n.locale === activeLocale)?.value || '',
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
              <Link href={`/attributes/${attribute?.id}/edit`}>
                <Button variant="warning">
                  {tCommon('actions.update', {
                    field: t('title')
                  })}
                </Button>
              </Link>
              <Button
                variant="destructive"
                disabled={isLoading}
                onClick={() => setIsDeleteConfirmOpen(true)}>
                {tCommon('actions.delete', {
                  field: t('title')
                })}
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
