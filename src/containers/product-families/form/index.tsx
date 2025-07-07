'use client';

import React, { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { TrashIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z, ZodRawShape } from 'zod';

import { TAttribute } from '@/types/attribute.type';
import { FormType } from '@/types/enums/common';
import { TProductFamily } from '@/types/product.type';
import { useLanguage } from '@/hooks/use-language';
import { useLanguageSettings } from '@/hooks/use-language-settings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import AutocompleteSelect from '@/components/customs/autocomplete-select';
import SearchIcon from '@/components/icons/search-icon';
import Breadcrumb from '@/components/shared/breadcrumb';
import LanguageFlag from '@/components/shared/language-flag';
import StatusBadge from '@/components/shared/status-badge';
import { getAttributeGroupsWithNameAction } from '@/app/(protected)/(sidebar)/attributes/actions';
import {
  productFamilyCreateAction,
  productFamilyDeleteAction,
  productFamilyUpdateAction
} from '@/app/(protected)/(sidebar)/product-families/actions';

type Props = {
  type: FormType;
  attributeGroups?: TAttribute[];
  productFamily?: TProductFamily | null;
};
const FormContainer = ({ type, attributeGroups, productFamily }: Props) => {
  const { locale } = useLanguage();
  const { settingsLocales } = useLanguageSettings();
  const [isLoading, startTransition] = useTransition();
  const [activeLocale, setActiveLocale] = useState<string | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();
  const t = useTranslations('productFamilies');
  const tMenu = useTranslations('menu');
  const tAGroup = useTranslations('attributeGroups');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const isUpdate = type === FormType.UPDATE;
  const defaultAttributeGroupOptions =
    attributeGroups?.map(group => ({
      value: group.id || '',
      label: group.name?.find(n => n.locale === locale)?.value || ''
    })) || [];

  const STATUS_OPTIONS = [
    { value: 'active', label: t('statusOptions.active') },
    { value: 'draft', label: t('statusOptions.draft') },
    { value: 'archived', label: t('statusOptions.archived') }
  ];

  const nameShape: ZodRawShape = {};
  settingsLocales.forEach(lang => {
    nameShape[lang.code] = lang.isDefault
      ? z.string().min(1, {
          message: tValidation('required', {
            field: `${t('name')} (${lang.name})`
          })
        })
      : z.string().optional();
  });

  const FormSchema = z.object({
    name: z.object(nameShape),

    status: z.enum(['active', 'draft', 'archived'], {
      errorMap: () => ({
        message: tValidation('required', { field: t('status') })
      })
    }),
    attributeGroups: z.array(
      z.object({
        id: z.number().min(1, {
          message: tValidation('required', { field: tAGroup('title') })
        }),
        isAttributeRequired: z.boolean()
      })
    ),
    attributeGroupsRaw: z.number().array()
  });

  const defaultNameValues = useMemo(() => {
    return settingsLocales.reduce(
      (acc, lang) => {
        acc[lang.code] =
          productFamily?.name?.find(n => n.locale === lang.code)?.value || '';
        return acc;
      },
      {} as Record<string, string>
    );
  }, [settingsLocales]);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: defaultNameValues,
      status: productFamily?.status || 'active',
      attributeGroups: productFamily?.attributeGroups?.length
        ? productFamily.attributeGroups.map(group => ({
            id: group.id || 0,
            isAttributeRequired: group.isAttributeRequired || false
          }))
        : [],
      attributeGroupsRaw:
        productFamily?.attributeGroups?.map(group => group.id) || []
    }
  });

  const attributeGroupValues = form.watch('attributeGroups') || [];

  const filteredAttributeGroups = useMemo(() => {
    const search = searchTerm.toLowerCase();
    return attributeGroupValues?.filter(attrGObj => {
      const matched = attributeGroups?.find(a => a.id === attrGObj.id);
      const name =
        matched?.name?.find(n => n.locale === activeLocale)?.value || '';
      return name.toLowerCase().includes(search);
    });
  }, [searchTerm, attributeGroupValues, attributeGroups, activeLocale]);

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const defaultLocale = settingsLocales.find(l => l.isDefault)?.code;

      const defaultValue = defaultLocale ? data.name[defaultLocale] : '';

      const nameArray = Object.entries(data.name).map(([locale, value]) => ({
        locale,
        value: value?.trim() !== '' ? value : defaultValue
      }));

      const payload: Omit<TProductFamily, 'id'> = {
        status: data.status,
        name: nameArray,
        attributeGroups: data.attributeGroups
      };

      const resultPromise = isUpdate
        ? productFamilyUpdateAction(productFamily?.id || 0, payload)
        : productFamilyCreateAction(payload);

      toast.promise(resultPromise, {
        pending: isUpdate
          ? tCommon('messages.updating', { field: t('title') })
          : tCommon('messages.creating', { field: t('title') })
      });

      const result = await resultPromise;
      if (!result?.success) {
        toast.error(
          result?.message ||
            (isUpdate
              ? tCommon('messages.updateError', { field: t('title') })
              : tCommon('messages.createError', { field: t('title') }))
        );
      } else {
        toast.success(
          isUpdate
            ? tCommon('messages.updateSuccess', { field: t('title') })
            : tCommon('messages.createSuccess', { field: t('title') })
        );
        if (!isUpdate) {
          router.push('/product-families');
        }
      }
    });
  };

  async function fetchAttributeGroupOptions(query: string) {
    const result = await getAttributeGroupsWithNameAction(query);
    if (!result?.success || !result?.data?.items) {
      toast.error(
        result?.message ||
          tCommon('messages.fetchError', {
            field: tAGroup('title')
          })
      );
      return [];
    }

    return result.data.items.map((item: any) => ({
      value: item.id,
      label: item.name?.find((n: any) => n.locale === locale)?.value || ''
    }));
  }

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

  useEffect(() => {
    if (!!settingsLocales?.length) {
      form.setValue('name', defaultNameValues);
      setActiveLocale(
        settingsLocales.find(l => l.isDefault)?.code || settingsLocales[0].code
      );
    }
  }, [settingsLocales]);

  return (
    <>
      <div className="flex items-start justify-between">
        <Breadcrumb
          title={
            type === FormType.CREATE
              ? tCommon('actions.create', { field: t('title') })
              : tCommon('actions.update', { field: t('title') })
          }
          items={[
            { label: tMenu('productManagement'), href: '/product-families' },
            { label: t('list'), href: '/product-families' },
            {
              label:
                type === FormType.CREATE
                  ? tCommon('actions.create', { field: t('title') })
                  : productFamily?.name.find(n => n.locale === locale)?.value ||
                    '',
              href: '#'
            }
          ]}
        />
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={router.back}>
            {tCommon('actions.back')}
          </Button>
          {isUpdate && (
            <Button
              variant="destructive"
              onClick={() => setIsDeleteConfirmOpen(true)}>
              {tCommon('actions.delete', { field: t('title') })}
            </Button>
          )}
          <Button
            variant="primary"
            disabled={isLoading}
            type="submit"
            form="product-family-form">
            {tCommon('actions.save')}
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div className="flex flex-wrap gap-2">
              {isUpdate &&
                settingsLocales.map(lang => (
                  <Button
                    key={lang.code}
                    variant={
                      lang.code === activeLocale ? 'primary' : 'secondary'
                    }
                    onClick={() => setActiveLocale(lang.code)}>
                    <LanguageFlag lang={lang} />
                  </Button>
                ))}
            </div>
            <div className="flex items-center gap-3">
              {isUpdate && (
                <Button
                  type="button"
                  variant={'outline'}
                  className="border-[#8799AD] text-[#8799AD]">
                  {tCommon('actions.translate')}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              id="product-family-form"
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                key={`${activeLocale}-name`}
                name={`name.${activeLocale}` as const}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t('name')}
                      {isUpdate &&
                        settingsLocales &&
                        activeLocale &&
                        ` (${settingsLocales.find(l => l.code === activeLocale)?.name})`}
                      {settingsLocales.find(l => l.code === activeLocale)
                        ?.isDefault && ' *'}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: `${t('name')}`
                        })}
                        {...field}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('status')} *</FormLabel>
                    <FormControl>
                      <select
                        {...field}
                        className="w-full border rounded px-3 py-2">
                        {STATUS_OPTIONS.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name="attributeGroupsRaw"
                  render={({ field }) => (
                    <FormItem>
                      <AutocompleteSelect
                        multi
                        chips={false}
                        label={tAGroup('title')}
                        name={field.name}
                        defaultOptions={defaultAttributeGroupOptions}
                        placeholder={tCommon('placeholders.search', {
                          field: tAGroup('title')
                        })}
                        fetchOptions={fetchAttributeGroupOptions}
                        onValueChange={selected => {
                          const formatted = (
                            selected as (string | number)[]
                          ).map(v => ({
                            id: Number(v),
                            isAttributeRequired: false
                          }));
                          form.setValue('attributeGroups', formatted);
                          form.setValue(
                            'attributeGroupsRaw',
                            selected as number[]
                          );
                        }}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {attributeGroupValues.length > 0 && (
                  <div className="mt-5">
                    <Table>
                      <TableHeader className="bg-white">
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="w-[240px]">
                            {tAGroup('title')} {tAGroup('name')}
                            {isUpdate &&
                              settingsLocales &&
                              activeLocale &&
                              ` (${settingsLocales.find(l => l.code === activeLocale)?.name})`}
                          </TableHead>
                          <TableHead className="w-[240px]">
                            {tAGroup('status')}
                          </TableHead>

                          <TableHead className="pr-5">
                            <Input
                              clearable
                              leftIcon={<SearchIcon />}
                              placeholder={tCommon('placeholders.search', {
                                field: tAGroup('title')
                              })}
                              value={searchTerm}
                              onChange={e => setSearchTerm(e.target.value)}
                              wrapperClassName="max-w-[200px] ml-auto font-medium"
                            />
                          </TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {filteredAttributeGroups?.map((attrObj, index) => {
                          const matched = attributeGroups?.find(
                            a => a.id === attrObj.id
                          );
                          const name =
                            matched?.name?.find(n => n.locale === activeLocale)
                              ?.value || '-';

                          const status = matched?.status;
                          console.log('matched', matched);

                          return (
                            <TableRow
                              key={index}
                              className={'align-middle !bg-white'}>
                              <TableCell className="w-2/5">{name}</TableCell>
                              <TableCell>
                                {status ? (
                                  <StatusBadge
                                    status={status}
                                    label={t(`statusOptions.${status}`)}
                                  />
                                ) : (
                                  '-'
                                )}
                              </TableCell>
                              <TableCell className="text-end pr-5">
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size={'sm'}
                                  className="w-10 h-8 px-4 py-2"
                                  onClick={() => {
                                    const updatedGroups =
                                      attributeGroupValues.filter(
                                        (_, i) => i !== index
                                      );
                                    form.setValue(
                                      'attributeGroups',
                                      updatedGroups
                                    );
                                    form.setValue(
                                      'attributeGroupsRaw',
                                      updatedGroups.map(g => g.id)
                                    );
                                  }}>
                                  <TrashIcon className="w-4 h-4 text-white" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </form>
          </Form>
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

export default FormContainer;
