'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import { getOptions } from '@/constants/options';
import { TPagination } from '@/types/common.type';
import { FormType, PageType } from '@/types/enums/common';
import { TPrice } from '@/types/price.type';
import { TProduct } from '@/types/product.type';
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
import AddProductDialog from '@/components/pages/price-lists/add-product-dialog';
import PriceListProducts from '@/components/pages/price-lists/price-list-products';
import Breadcrumb from '@/components/shared/breadcrumb';
import {
  priceListCreateAction,
  priceListDeleteAction,
  priceListUpdateAction,
  priceListUploadAction,
  priceListUploadBatchIdAction
} from '@/app/(protected)/(sidebar)/price-lists/actions';
import ExcelUploadDialog from '@/components/customs/excel-upload-dialog';


type Props = {
  type: FormType;
  priceList?: TPrice;
  priceListProducts?: {
    items: TProduct[];
    pagination: TPagination;
  };
};

const FormContainer = ({ type, priceList, priceListProducts }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isEditConfirmOpen, setIsEditConfirmOpen] = useState(false);
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const t = useTranslations('priceLists');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
  const STATUS_OPTIONS = getOptions(t, ['active', 'inactive']);
  const isUpdate = type === FormType.UPDATE;
  const [openExcelUploadDialog, setOpenExcelUploadDialog] = useState(false);


  const FormSchema = z.object({
    name: z.string().min(1, {
      message: tValidation('required', { field: t('name') })
    }),
    currencyCode: z.string().min(1, {
      message: tValidation('required', { field: t('currencyCode') })
    }),
    status: z.enum(['active', 'inactive'], {
      errorMap: () => ({
        message: tValidation('required', { field: t('status') })
      })
    })
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: priceList?.name || '',
      status: priceList?.status || 'active',
      currencyCode: priceList?.currencyCode || ''
    }
  });

  const onSubmit = (data: z.infer<typeof FormSchema>) => {
    if (priceList?.id === 1) {
      setIsEditConfirmOpen(true);
      return;
    }

    handleSubmit(data);
  };
  const handleSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const payload: TPrice = {
        status: data.status,
        name: data.name,
        currencyCode: data.currencyCode
      };

      const isUpdate = type === FormType.UPDATE;
      const resultPromise = isUpdate
        ? priceListUpdateAction(priceList?.id || 0, payload)
        : priceListCreateAction(payload);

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
        if (!isUpdate) router.push('/price-lists');
      }
    });
  };

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = priceListDeleteAction(priceList?.id ?? 0);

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
        router.push('/price-lists');
      }
    });
  }
  const onEditConfirm = () => {
    const data = form.getValues();
    handleSubmit(data);
    setIsEditConfirmOpen(false);
  };

  const handleonSampleExcelUpload = () => {
    const fileUrl = "/files/fiyatListesiCSV.csv";
    const fileName = "Fiyat Ürün Yükleme.csv";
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
      const resultPromise = priceListUploadAction(priceList?.id ?? 0, formData);

      toast.promise(resultPromise, {
        pending: tCommon('messages.creating', { field: t('title') })
      });
      const result = await resultPromise;

      console.log('Upload result:', result);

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
        subtitle={ t('excelUploadSubtitle')}
      />
      <div className="flex items-start justify-between">
        <Breadcrumb
          title={
            type === FormType.CREATE
              ? tCommon('actions.create', { field: t('title') })
              : tCommon('actions.update', { field: t('title') })
          }
          items={[
            { label: t('list'), href: '/price-lists' },
            {
              label:
                type === FormType.CREATE
                  ? tCommon('actions.create', { field: t('title') })
                  : priceList?.name || '',
              href: '#'
            }
          ]}
        />
        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" onClick={router.back}>
            {tCommon('actions.back')}
          </Button>
          {type === FormType.UPDATE && priceList?.id !== 1 ? (
            <Button
              variant="destructive"
              onClick={() => setIsDeleteConfirmOpen(true)}>
              {tCommon('actions.delete', {
                field: t('title')
              })}
            </Button>
          ) : null}
          <Button
            disabled={isLoading}
            type="submit"
            form="price-list-form"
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
              id="price-list-form"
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
                name="currencyCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('currencyCode')} *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('currencyCode')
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
            </form>
          </Form>
        </CardContent>
      </Card>
      <div className="mt-5 flex items-center justify-end mb-4">
        {isUpdate && (
          <div>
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
              onClick={() => {
                setDialogOpen(true);
              }}>
              {t('addProduct')}
            </Button>
          </div>
        )}
      </div>
      {priceList && (
        <PriceListProducts
          pageType={PageType.UPDATE}
          priceList={priceList}
          products={priceListProducts}
        />
      )}
      {priceList && (
        <AddProductDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          priceList={priceList}
          selectedProducts={selectedProducts}
          setSelectedProducts={setSelectedProducts}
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

export default FormContainer;
