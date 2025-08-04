'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDateWithTime } from '@/helper/date';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TCatalog } from '@/types/catalog.type';
import { TProduct } from '@/types/product.type';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import AddProductDialog from '@/components/pages/catalogs/add-product-dialog';
import CatalogProducts from '@/components/pages/catalogs/catalog-products';
import Breadcrumb from '@/components/shared/breadcrumb';
import { ViewList } from '@/components/shared/view-list';
import { catalogBulkCreateAction, catalogDeleteAction } from '@/app/(protected)/(sidebar)/catalogs/actions';
import ExcelUploadDialog from '@/components/customs/excel-upload-dialog';
import { priceListUploadBatchIdAction } from '@/app/(protected)/(sidebar)/price-lists/actions';



type Props = {
  catalog: TCatalog;
  products?: TProduct[];
};

const ViewContainer = ({ catalog, products }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [openExcelUploadDialog, setOpenExcelUploadDialog] = useState(false);

  const router = useRouter();
  const t = useTranslations('catalogs');
  const tMenu = useTranslations('menu');
  const tCommon = useTranslations('common');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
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

  const data = [
    {
      label: 'ID',
      value: catalog?.id
    },
    {
      label: t('name'),
      value: catalog?.name
    },
    {
      label: tCommon('columns.createdAt'),
      value: catalog?.createdAt && formatDateWithTime(catalog?.createdAt)
    },
    {
      label: t('status'),
      value: catalog?.status
    },
    {
      label: t('priceList'),
      value: catalog?.priceLists?.map(pl => pl.name).join(', ') || '-'
    }
  ];

  const columns = [
    {
      accessorKey: 'id',
      header: 'ID'
    },
    {
      accessorKey: 'sku',
      header: 'SKU'
    },

    {
      accessorKey: 'status',
      header: t('status')
    }
  ];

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

            console.log('Upload result:', resultImports);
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
          title={tCommon('actions.viewField', { field: t('title') })}
          items={[
            { label: tMenu('productManagement'), href: '/catalogs' },
            { label: t('list'), href: '/catalogs' },
            {
              label: catalog?.name || '',
              href: '#'
            }
          ]}
        />
        <div className="flex items-center justify-end gap-3">
          <Link href={`/catalogs/${catalog?.id}/edit`}>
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
          <Button onClick={router.back} variant="outline">
            {tCommon('actions.back')}
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader></CardHeader>

        <CardContent>
          <ViewList data={data} />
          <div className="mt-5 flex items-center justify-end mb-4">
            <Button
              variant="success"
              className="w-fit mr-1"
              onClick={() => setOpenExcelUploadDialog(true)}>
              {tCommon('actions.addExcel', {
                field: t('title')
              })}
            </Button>
            <Button variant={'success'} onClick={() => setDialogOpen(true)}>
              {t('addProduct')}
            </Button>
          </div>
          <CatalogProducts catalog={catalog} />
          <AddProductDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            catalog={catalog}
            selectedProducts={selectedProducts}
            setSelectedProducts={setSelectedProducts}
            extraColumns={columns}
          />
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
