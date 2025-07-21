'use client';

import React, { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';
import { z, ZodRawShape } from 'zod';

import { PlaceType } from '@/types/enums/common';
import { TProduct, TProductAttributeGroup } from '@/types/product.type';
import { useLanguage } from '@/hooks/use-language';
import { useLanguageSettings } from '@/hooks/use-language-settings';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import ProductInfo from '@/components/pages/products/product-info';
import Breadcrumb from '@/components/shared/breadcrumb';
import LanguageSelect from '@/components/shared/language-select';
import { productDeleteAction } from '@/app/(protected)/(sidebar)/products/actions';

type Props = {
  product: TProduct;
  attributeGroups: TProductAttributeGroup[];
};

const FormContainer = ({ product, attributeGroups }: Props) => {
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [activeLocale, setActiveLocale] = useState<string | null>(null);
  const [isLoading, startTransition] = useTransition();
  const { settingsLocales } = useLanguageSettings(PlaceType.WEB);
  const { locale } = useLanguage(PlaceType.WEB);
  const router = useRouter();
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const t = useTranslations('products');
  const tMenu = useTranslations('menu');

  const nameShape: ZodRawShape = {};
  const descriptionShape: ZodRawShape = {};
  settingsLocales.forEach(lang => {
    nameShape[lang.code] = lang.isDefault
      ? z
          .string({
            required_error: tValidation('required', {
              field: `${t('name')} (${lang.name})`
            })
          })
          .min(1, {
            message: tValidation('required', {
              field: `${t('name')} (${lang.name})`
            })
          })
      : z.string().optional();
    descriptionShape[lang.code] = lang.isDefault
      ? z
          .string({
            required_error: tValidation('required', {
              field: `${t('description')} (${lang.name})`
            })
          })
          .min(1, {
            message: tValidation('required', {
              field: `${t('description')} (${lang.name})`
            })
          })
      : z.string().optional();
  });

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = productDeleteAction(product?.id ?? 0);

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
        router.push('/products');
      }
    });
  }

  useEffect(() => {
    if (!!settingsLocales?.length) {
      setActiveLocale(
        settingsLocales.find(l => l.isDefault)?.code || settingsLocales[0].code
      );
    }
  }, [settingsLocales]);

  return (
    <>
      <div className="flex justify-between">
        <Breadcrumb
          title={tCommon('actions.update', { field: t('productAttributes') })}
          items={[
            { label: tMenu('productManagement'), href: '/products' },
            { label: t('list'), href: '/products' },
            {
              label:
                product?.name?.find(n => n?.locale === locale)?.value || '',
              href: '#'
            }
          ]}
        />
        <div className="flex items-center gap-[10px]">
          <Button variant="outline" onClick={router.back}>
            {tCommon('actions.back')}
          </Button>
          <Button
            variant="destructive"
            onClick={() => setIsDeleteConfirmOpen(true)}>
            {tCommon('actions.delete', { field: t('title') })}
          </Button>
          <Button
            className="w-[75px]"
            form="product-form"
            disabled={isLoading}
            variant="purple"
            type="submit">
            {tCommon('actions.save')}
          </Button>
        </div>
      </div>
      <Card>
        <CardContent className="p-5">
          <ProductInfo product={product} />
          <div className="flex items-center justify-end gap-3 mt-2 md:-mt-[38px]">
            <div className="w-[272px]">
              <LanguageSelect
                value={activeLocale || ''}
                onValueChange={setActiveLocale}
              />
            </div>

            <Button type="button" variant={'default'}>
              {tCommon('actions.translate')}
            </Button>
          </div>
          <Accordion
            type="multiple"
            className="w-full  grid grid-cols-2 gap-4 mt-[34px]"
            defaultValue={attributeGroups.map(ag => String(ag.groupId))}>
            {attributeGroups.map(ag => (
              <AccordionItem
                key={ag.groupId}
                value={String(ag.groupId)}
                className="!border border-lightGray rounded-[3px] overflow-hidden h-fit">
                <AccordionTrigger className="bg-[#3C82F64D] rounded-b-none rounded-t-[2px] pl-6 py-2.5 pr-3.5 uppercase font-bold text-xs !no-underline">
                  {ag.groupName.find(name => name.locale === activeLocale)
                    ?.value ||
                    ag.groupAlias ||
                    '-'}
                </AccordionTrigger>
                <AccordionContent className="flex flex-col gap-4 text-balance px-6 py-4 text-xs font-bold">
                  {ag.attributes.map(attr => (
                    <div
                      key={attr.id}
                      className="flex items-center justify-between">
                      <span>
                        {attr.name.find(name => name.locale === activeLocale)
                          ?.value ||
                          attr.alias ||
                          '-'}
                        :
                      </span>
                      <span>
                        {attr.value.find(val => val.locale === activeLocale)
                          ?.value || '-'}
                      </span>
                    </div>
                  ))}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <ConfirmDialog
        onConfirm={onDeleteConfirm}
        onOpenChange={setIsDeleteConfirmOpen}
        open={isDeleteConfirmOpen}
        title={tCommon('messages.confirmDeleteTitle', { field: t('title') })}
        description={tCommon('messages.confirmDeleteDescription', {
          field: t('title')
        })}
      />
    </>
  );
};

export default FormContainer;
