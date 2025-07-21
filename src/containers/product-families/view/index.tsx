'use client';

import React, { use, useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDateWithTime } from '@/helper/date';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { DEFAULT_LOCALE } from '@/constants';
import { TProductFamily } from '@/types/product.type';
import { useLanguageSettings } from '@/hooks/use-language-settings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import Breadcrumb from '@/components/shared/breadcrumb';
import LanguageSelect from '@/components/shared/language-select';
import { ViewList } from '@/components/shared/view-list';
import { productFamilyDeleteAction } from '@/app/(protected)/(sidebar)/product-families/actions';
import { PlaceType } from '@/types/enums/common';

type Props = {
  productFamily: TProductFamily;
};

const ViewContainer = ({ productFamily }: Props) => {
  const { settingsLocales } = useLanguageSettings(PlaceType.WEB);
  const [activeLocale, setActiveLocale] = useState<string | null>(
    settingsLocales?.find(l => l.isDefault)?.code || DEFAULT_LOCALE
  );
  const [, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('productFamilies');
  const tMenu = useTranslations('menu');
  const tCommon = useTranslations('common');
  const tAGroup = useTranslations('attributeGroups');
  useEffect(() => {
    if (!!settingsLocales?.length) {
      setActiveLocale(
        settingsLocales.find(l => l.isDefault)?.code || settingsLocales[0].code
      );
    }
  }, [settingsLocales]);
  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = productFamilyDeleteAction(
        Number(productFamily?.id) ?? 0
      );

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
        router.push('/product-families');
      }
    });
  }

  const data = [
    {
      label: 'ID',
      value: productFamily?.id
    },
    {
      label: t('name'),
      value: productFamily?.name.find(l => l.locale === activeLocale)?.value
    },
    {
      label: tCommon('columns.createdAt'),
      value:
        productFamily?.createdAt && formatDateWithTime(productFamily?.createdAt)
    },
    {
      label: t('status'),
      value: productFamily?.status
    },
    {
      label: tAGroup('list'),
      value: productFamily?.attributeGroups.reduce((acc, group, index) => {
        return (
          acc +
          group?.alias +
          `${index < productFamily?.attributeGroups.length - 1 ? ', ' : ''}`
        );
      }, '')
    }
  ];

  return (
    <>
      <div className="flex items-start justify-between">
        <Breadcrumb
          title={tCommon('actions.viewField', { field: t('title') })}
          items={[
            { label: tMenu('productManagement'), href: '/product-families' },
            { label: t('list'), href: '/product-families' },
            {
              label:
                productFamily?.name.find(l => l.locale === activeLocale)
                  ?.value ||
                tCommon('actions.viewField', { field: t('title') }),
              href: '#'
            }
          ]}
        />
        <div className="flex items-center gap-3">
          <Link href={`/product-families/${productFamily?.id}/edit`}>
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
          <Link href={`/product-families`}>
            <Button variant="outline">{tCommon('actions.back')}</Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-end gap-3">
            <div className="w-[272px]">
              <LanguageSelect
                value={activeLocale || ''}
                onValueChange={val => setActiveLocale(val)}
              />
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
