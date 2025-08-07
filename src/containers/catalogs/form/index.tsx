'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import { getOptions } from '@/constants/options';
import { TCatalog } from '@/types/catalog.type';
import { FormType } from '@/types/enums/common';
import { TPrice } from '@/types/price.type';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import AutocompleteSelect from '@/components/customs/autocomplete-select';
import AddProductDialog from '@/components/pages/catalogs/add-product-dialog';
import CatalogProducts from '@/components/pages/catalogs/catalog-products';
import Breadcrumb from '@/components/shared/breadcrumb';
import {
  catalogBulkCreateAction,
  catalogCreateAction,
  catalogDeleteAction,
  catalogUpdateAction
} from '@/app/(protected)/(sidebar)/catalogs/actions';
import { priceListUploadBatchIdAction } from '@/app/(protected)/(sidebar)/price-lists/actions';
import ExcelUploadDialog from '@/components/customs/excel-upload-dialog';

type Props = {
  type: FormType;
  catalog?: TCatalog;
  priceLists: TPrice[];
  products?: any[];
};

const CatalogFormContainer = ({ type, catalog, priceLists }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isEditConfirmOpen, setIsEditConfirmOpen] = useState(false);
  const [addProductDialogOpen, setAddProductDialogOpen] = useState(false);
  const isUpdate = type === FormType.UPDATE;
  const [openExcelUploadDialog, setOpenExcelUploadDialog] = useState(false);

  const router = useRouter();
  const t = useTranslations('catalogs');
  const tMenu = useTranslations('menu');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');

  const STATUS_OPTIONS = getOptions(t, ['active', 'inactive']);

  const FormSchema = z.object({
    name: z.string().min(1, {
      message: tValidation('required', { field: t('name') })
    }),
    status: z.enum(['active', 'inactive'], {
      errorMap: () => ({
        message: tValidation('required', { field: t('status') })
      })
    }),
    priceListIds: z.array(
      z.string().min(1, {
        message: tValidation('required', { field: t('priceList') })
      })
    )
  });

  const priceListsOptions = priceLists.map(priceList => ({
    label: priceList.name,
    value: String(priceList.id)
  }));

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: catalog?.name || '',
      status: catalog?.status || 'active',
      priceListIds: catalog?.priceLists?.map(p => p.id).map(String) || []
    }
  });
  const onSubmit = (data: z.infer<typeof FormSchema>) => {
    if (catalog?.id === 1) {
      setIsEditConfirmOpen(true);
      return;
    }

    handleSubmit(data);
  };
  const handleSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const payload: TCatalog = {
        status: data.status,
        name: data.name,
        priceListIds: data.priceListIds.map(Number),
        products: catalog?.products || []
      };

      const isUpdate = type === FormType.UPDATE;
      const resultPromise = isUpdate
        ? catalogUpdateAction(catalog?.id || 0, payload)
        : catalogCreateAction(payload);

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
        if (!isUpdate) router.push('/catalogs');
      }
    });
  };

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = catalogDeleteAction(catalog?.id ?? 0);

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
        router.push('/catalogs');
      }
    });
  }
  const onEditConfirm = () => {
    const data = form.getValues();
    handleSubmit(data);
    setIsEditConfirmOpen(false);
  };

  const handleonSampleExcelUpload = () => {
      const fileUrl = "/files/kataloqCSV.csv";
      const fileName = "Katalog Yükleme.csv";
      const link = document.createElement("a");
      link.download = fileName;
      link.href = fileUrl;
      link.click();
    };
  
    const handleUpload = async (acceptedFiles: File) => {
       startTransition(async () => {
            const formData = new FormData();
            if (acceptedFiles) {
              formData.append('file', acceptedFiles);
            }
            const resultPromise = catalogBulkCreateAction(catalog?.id ?? 0, formData);
      
            toast.promise(resultPromise, {
              pending: tCommon('messages.creating', { field: t('title') })
            });
            const result = await resultPromise;
      
            if (!result?.success) {
              toast.error(
                result?.message ||
                  tCommon('messages.createError', {
                    field: t('title')
                  })
              );
            } else {
              toast.success(
                tCommon('messages.createSuccess', {
                  field: t('title')
                })
              );
              const resultImports = await priceListUploadBatchIdAction(result?.data?.batchId);
  
              
              setOpenExcelUploadDialog(false);
            }
          });
    }

  return (
    <>
        <ExcelUploadDialog
            open={openExcelUploadDialog}
            onSampleDownload={handleonSampleExcelUpload}
            onUpload={handleUpload}
            handleClose={() => setOpenExcelUploadDialog(false)}
            subtitle={t('excelUploadSubtitle')}
          />
      <div className="flex items-start justify-between">
        <Breadcrumb
          title={
            type === FormType.CREATE
              ? tCommon('actions.create', { field: t('title') })
              : tCommon('actions.update', { field: t('title') })
          }
          items={[
            { label: tMenu('catalogAndBrandManagement'), href: '/catalogs' },
            { label: t('list'), href: '/catalogs' },
            {
              label:
                type === FormType.CREATE
                  ? tCommon('actions.create', { field: t('title') })
                  : catalog?.name || '',
              href: '#'
            }
          ]}
        />
        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" onClick={router.back}>
            {tCommon('actions.back')}
          </Button>
          {type === FormType.UPDATE && catalog?.id !== 1 && (
            <Button
              variant="destructive"
              onClick={() => setIsDeleteConfirmOpen(true)}>
              {tCommon('actions.delete', {
                field: t('title')
              })}
            </Button>
          )}
          <Button
            disabled={isLoading}
            type="submit"
            form="catalog-form"
            variant="primary">
            {tCommon('actions.save')}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader></CardHeader>

        <CardContent>
          <Form {...form}>
            <form
              id="catalog-form"
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                disabled={isLoading}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('name')} *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('name')
                        })}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                disabled={isLoading}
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

              <FormField
                control={form.control}
                disabled={isLoading}
                name="priceListIds"
                render={({ field }) => (
                  <AutocompleteSelect
                    multi
                    fetchOptions={query => {
                      return Promise.resolve(
                        priceListsOptions.filter(option =>
                          option.label
                            .toLowerCase()
                            .includes(query.toLowerCase())
                        )
                      );
                    }}
                    name="priceListIds"
                    placeholder={tCommon('placeholders.select', {
                      field: t('priceList')
                    })}
                    label={t('priceList')}
                    defaultValue={field.value}
                    onValueChange={field.onChange}
                    defaultOptions={priceListsOptions}
                  />
                )}
              />
            </form>
          </Form>
          {isUpdate && (
            <div className="mt-5 flex items-center justify-end mb-4">
              <Button
                          variant="success"
                          className="w-fit mr-1"
                          onClick={() => setOpenExcelUploadDialog(true)}>
                          {tCommon('actions.addExcel', {
                            field: t('title')
                          })}
                        </Button>
              <Button
                variant={'success'}
                onClick={() => setAddProductDialogOpen(true)}>
                {t('addProduct')}
              </Button>
            </div>
          )}
          {catalog && <CatalogProducts catalog={catalog} />}
        </CardContent>
      </Card>

      {catalog && (
        <AddProductDialog
          open={addProductDialogOpen}
          onOpenChange={setAddProductDialogOpen}
          catalog={catalog}
        />
      )}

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
      <ConfirmDialog
        onConfirm={onEditConfirm}
        onOpenChange={setIsEditConfirmOpen}
        open={isEditConfirmOpen}
        title={t('confirmEditTitle')}
        description={t('confirmEditDescription')}
      />
    </>
  );
};

export default CatalogFormContainer;
