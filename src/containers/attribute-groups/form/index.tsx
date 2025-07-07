'use client';

import React, { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  DragDropContext,
  Draggable,
  Droppable,
  DropResult
} from '@hello-pangea/dnd';
import { zodResolver } from '@hookform/resolvers/zod';
import { GripVerticalIcon, TrashIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z, ZodRawShape } from 'zod';

import { TAttribute, TAttributeGroup } from '@/types/attribute.type';
import { FormType } from '@/types/enums/common';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/hooks/use-language';
import { useLanguageSettings } from '@/hooks/use-language-settings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import AutocompleteSelect from '@/components/customs/autocomplete-select';
import DragIcon from '@/components/icons/drag-icon';
import SearchIcon from '@/components/icons/search-icon';
import Breadcrumb from '@/components/shared/breadcrumb';
import LanguageFlag from '@/components/shared/language-flag';
import StatusBadge from '@/components/shared/status-badge';
import {
  addAttributeToAttributeGroupAction,
  attributeGroupCreateAction,
  attributeGroupDeleteAction,
  attributeGroupUpdateAction,
  getAttributesWithNameAction
} from '@/app/(protected)/(sidebar)/attribute-groups/actions';

type Props = {
  type: FormType;
  attributeGroup?: TAttributeGroup | null;
  attributes?: TAttribute[];
};

const FormContainer = ({ type, attributeGroup, attributes }: Props) => {
  const { settingsLocales } = useLanguageSettings();
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [activeLocale, setActiveLocale] = useState<string | null>(null);
  const tValidation = useTranslations('validation');
  const tAttribute = useTranslations('attributes');
  const t = useTranslations('attributeGroups');
  const tMenu = useTranslations('menu');
  const tCommon = useTranslations('common');
  const { locale } = useLanguage();
  const router = useRouter();
  const isUpdate = type === FormType.UPDATE;
  const [searchTerm, setSearchTerm] = useState('');

  const STATUS_OPTIONS = [
    { value: 'active', label: t('statusOptions.active') },
    { value: 'draft', label: t('statusOptions.draft') },
    { value: 'archived', label: t('statusOptions.archived') }
  ];

  const nameShape: ZodRawShape = {};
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
  });

  const FormSchema = z.object({
    name: z.object(nameShape),
    status: z.enum(['active', 'draft', 'archived'], {
      errorMap: () => ({
        message: tValidation('required', { field: t('status') })
      })
    }),
    attributes: z.array(
      z.object({
        id: z.number(),
        required: z.boolean()
      })
    ),
    attributesRaw: z.number().array()
  });

  const defaultNameValues = useMemo(
    () =>
      settingsLocales.reduce(
        (acc, lang) => {
          acc[lang.code] =
            attributeGroup?.name?.find(n => n.locale === lang.code)?.value ||
            '';
          return acc;
        },
        {} as Record<string, string>
      ),
    [settingsLocales, attributeGroup]
  );

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: [],
      status: attributeGroup?.status || 'active',
      attributes:
        attributeGroup?.attributes?.map(attr => ({
          id: attr.id,
          required: attr.required
        })) || [],
      attributesRaw: attributeGroup?.attributes?.map(attr => attr.id) || []
    }
  });

  const attributeValues = form.watch('attributes') || [];

  const filteredAttributes = useMemo(() => {
    const search = searchTerm.toLowerCase();
    return attributeValues?.filter(attrObj => {
      const matched = attributes?.find(a => a.id === attrObj.id);
      const name =
        matched?.name?.find(n => n.locale === activeLocale)?.value || '';
      return name.toLowerCase().includes(search);
    });
  }, [searchTerm, attributeValues, attributes, activeLocale]);

  const defaultAttributeOptions = useMemo(
    () =>
      attributes?.map(attribute => ({
        value: attribute.id || '',
        label: attribute.name?.find(n => n.locale === locale)?.value || ''
      })) || [],
    [attributes, locale]
  );

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const defaultLocale = settingsLocales.find(l => l.isDefault)?.code;
      const defaultValue = defaultLocale ? data.name[defaultLocale] : '';

      const nameArray = Object.entries(data.name).map(([locale, value]) => ({
        locale,
        value: value?.trim() !== '' ? value : defaultValue
      }));
      const payload: TAttribute = {
        status: data.status,
        name: nameArray
      };

      const resultPromise = isUpdate
        ? attributeGroupUpdateAction(attributeGroup?.id || 0, payload)
        : attributeGroupCreateAction(payload);

      const promises = [resultPromise];
      if (isUpdate) {
        const addAttributePromise = addAttributeToAttributeGroupAction(
          attributeGroup?.id || 0,
          data.attributes
        );
        promises.push(addAttributePromise);
      }

      toast.promise(Promise.all(promises), {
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
        if (!isUpdate) router.push('/attribute-groups');
      }
    });
  };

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

  async function fetchAttributeOptions(query: string) {
    const result = await getAttributesWithNameAction(query);

    if (!result?.success || !result?.data?.items) {
      toast.error(
        result?.message ||
          tCommon('messages.fetchError', {
            field: tAttribute('title')
          })
      );
      return [];
    }
    return result.data.items.map((item: any) => ({
      value: item.id,
      label: item.name?.find((n: any) => n.locale === locale)?.value || ''
    }));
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
            { label: tMenu('productManagement'), href: '/attribute-groups' },
            { label: t('list'), href: '/attribute-groups' },
            {
              label:
                type === FormType.CREATE
                  ? tCommon('actions.create', { field: t('title') })
                  : attributeGroup?.name.find(n => n.locale === locale)
                      ?.value || '',
              href: '#'
            }
          ]}
        />
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={router.back}>
            {tCommon('actions.back')}
          </Button>
          {type === FormType.UPDATE && (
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
            form="attribute-group-form">
            {tCommon('actions.save')}
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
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
              id="attribute-group-form"
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                          field: t('name')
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
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue
                            placeholder={tCommon('placeholders.select', {
                              field: t('status')
                            })}
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {STATUS_OPTIONS.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {isUpdate && (
                <>
                  <FormField
                    control={form.control}
                    name="attributesRaw"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <AutocompleteSelect
                          multi
                          chips={false}
                          label={tAttribute('title')}
                          name={field.name}
                          defaultOptions={defaultAttributeOptions}
                          defaultValue={attributeGroup?.attributes?.map(
                            attr => attr.id || ''
                          )}
                          placeholder={tCommon('placeholders.search', {
                            field: tAttribute('title')
                          })}
                          fetchOptions={fetchAttributeOptions}
                          onValueChange={selected => {
                            const formatted = (
                              selected as (string | number)[]
                            ).map(v => ({
                              id: Number(v),
                              required: false
                            }));
                            form.setValue('attributes', formatted);
                            form.setValue(
                              'attributesRaw',
                              selected as number[]
                            );
                          }}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {attributeValues.length > 0 && (
                    <div className="mt-5 md:col-span-2">
                      <Table className="text-xs">
                        <TableHeader className="bg-white">
                          <TableRow className="hover:bg-transparent">
                            <TableHead></TableHead>
                            <TableHead className="w-16">
                              {t('required')}
                            </TableHead>
                            <TableHead className="w-[240px]">
                              {tAttribute('name')}
                            </TableHead>
                            <TableHead className="w-40">
                              {tAttribute('type')}
                            </TableHead>
                            <TableHead>{tAttribute('status')}</TableHead>
                            <TableHead className="!pr-5">
                              <Input
                                clearable
                                leftIcon={<SearchIcon />}
                                placeholder={tCommon('placeholders.search', {
                                  field: tAttribute('title')
                                })}
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                wrapperClassName="max-w-[200px] ml-auto font-medium"
                              />
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <DragDropContext
                          onDragEnd={(result: DropResult) => {
                            if (!result.destination) return;
                            const items = Array.from(form.watch('attributes'));
                            const [movedItem] = items.splice(
                              result.source.index,
                              1
                            );
                            items.splice(
                              result.destination.index,
                              0,
                              movedItem
                            );
                            form.setValue('attributes', items);
                          }}>
                          <Droppable droppableId="attributes">
                            {provided => (
                              <TableBody
                                ref={provided.innerRef}
                                {...provided.droppableProps}>
                                {filteredAttributes?.map((attrObj, index) => {
                                  const matched = attributes?.find(
                                    a => a.id === attrObj.id
                                  );
                                  const name =
                                    matched?.name?.find(
                                      n => n.locale === activeLocale
                                    )?.value || '-';
                                  const status = matched?.status;
                                  const type = matched?.attributeType;

                                  return (
                                    <Draggable
                                      key={attrObj.id.toString()}
                                      draggableId={attrObj.id.toString()}
                                      index={index}>
                                      {(provided, snapshot) => (
                                        <TableRow
                                          ref={provided.innerRef}
                                          className={cn(
                                            'align-middle !bg-white font-medium',
                                            snapshot.isDragging &&
                                              'bg-muted pt-1.5'
                                          )}
                                          {...provided.draggableProps}>
                                          <TableCell
                                            {...provided.dragHandleProps}
                                            className="w-14 text-center">
                                            <DragIcon className="cursor-grab" />
                                          </TableCell>
                                          {!snapshot.isDragging && (
                                            <TableCell>
                                              <Checkbox
                                                checked={attrObj.required}
                                                onCheckedChange={(
                                                  checked: boolean
                                                ) => {
                                                  const updated = [
                                                    ...form.watch('attributes')
                                                  ];
                                                  updated[index].required =
                                                    checked;
                                                  form.setValue(
                                                    'attributes',
                                                    updated
                                                  );
                                                }}
                                              />
                                            </TableCell>
                                          )}
                                          <TableCell>{name}</TableCell>
                                          {!snapshot.isDragging && (
                                            <>
                                              <TableCell>
                                                {type || '-'}
                                              </TableCell>
                                              <TableCell>
                                                {status ? (
                                                  <StatusBadge
                                                    status={status}
                                                    label={t(
                                                      `statusOptions.${status}`
                                                    )}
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
                                                    const updated = form
                                                      .watch('attributes')
                                                      .filter(
                                                        (_, i) => i !== index
                                                      );
                                                    form.setValue(
                                                      'attributes',
                                                      updated
                                                    );
                                                    form.setValue(
                                                      'attributesRaw',
                                                      updated.map(a => a.id)
                                                    );
                                                  }}>
                                                  <TrashIcon className="w-4 h-4 text-white" />
                                                </Button>
                                              </TableCell>
                                            </>
                                          )}
                                        </TableRow>
                                      )}
                                    </Draggable>
                                  );
                                })}
                                {provided.placeholder}
                              </TableBody>
                            )}
                          </Droppable>
                        </DragDropContext>
                      </Table>
                    </div>
                  )}
                </>
              )}
            </form>
          </Form>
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
