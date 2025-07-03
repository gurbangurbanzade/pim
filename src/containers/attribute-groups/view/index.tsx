'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';
import { z } from 'zod';

import { TAttributeGroup } from '@/types/attribute.type';
import { useLanguageSettings } from '@/hooks/use-language-settings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import Breadcrumb from '@/components/shared/breadcrumb';
import LanguageFlag from '@/components/shared/language-flag';
import { ViewList } from '@/components/shared/view-list';
import { attributeGroupDeleteAction } from '@/app/(protected)/(sidebar)/attribute-groups/actions';

type Props = {
  attributeGroup: TAttributeGroup;
};

const ViewContainer = ({ attributeGroup }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const { settingsLocales } = useLanguageSettings();
  const [activeLocale, setActiveLocale] = useState<string | null>(
    settingsLocales?.find(l => l.isDefault)?.code || 'tr'
  );
  const router = useRouter();
  const t = useTranslations('attributeGroups');
  const tMenu = useTranslations('menu');
  const tCommon = useTranslations('common');

  const data = [
    {
      label: 'ID',
      value: attributeGroup?.id
    },
    {
      label: t('alias'),
      value: attributeGroup?.alias
    },
    {
      label: t('name'),
      value: attributeGroup?.name?.find(l => l.locale === activeLocale)?.value
    },
    {
      label: t('status'),
      value: attributeGroup?.status
    }
  ];

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = attributeGroupDeleteAction(attributeGroup?.id ?? 0);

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
        router.push('/attribute-groups');
      }
    });
  }

  return (
    <>
      <Breadcrumb
        title={tCommon('actions.viewField', { field: t('title') })}
        items={[
          { label: tMenu('productManagement'), href: '/attribute-groups' },
          { label: t('list'), href: '/attribute-groups' },
          {
            label:
              attributeGroup?.name.find(n => n.locale === activeLocale)
                ?.value || '',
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
              <Link href={`/attribute-groups/${attributeGroup?.id}/edit`}>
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
              <Button onClick={router.back} variant="outline">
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
