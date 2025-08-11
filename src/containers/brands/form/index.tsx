'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';
import MediaUploader from '@/components/shared/media-uploader';
import { getOptions } from '@/constants/options';
import { TBrand } from '@/types/brand.type';
import { FormType } from '@/types/enums/common';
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
import Breadcrumb from '@/components/shared/breadcrumb';
import {
  brandCreateAction,
  brandDeleteAction,
  brandUpdateAction
} from '@/app/(protected)/(sidebar)/brands/actions';
import { TMedia } from '@/types/media.type';

type Props = {
  type: FormType;
  brand?: TBrand | null;
  logo?: TMedia[];
};

const BrandFormContainer = ({ type, brand, logo }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<
      { name?: string; url: string; position: number; file?: File }[]
    >(logo?.map((image, idx) => ({
      url: image.uri[0].uri,
      position: idx
    })) || []);
  const router = useRouter();
  const t = useTranslations('brands');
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
    })
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: brand?.name || '',
      status: (brand?.status as 'active' | 'inactive') || 'active'
    }
  });
  const brandNameValue = form.watch('name');

  const isBrandNameChanged = brandNameValue !== brand?.name || mediaFiles.length > 0;

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const payload: TBrand = {
        name: data.name,
        status: data.status
      };

      const formData = new FormData();

      formData.append('name', data.name);
      formData.append('status', data.status);

      let idx = 0;
      for (let i = 0; i < mediaFiles.length; i++) {
        const item = mediaFiles[i];
        let file: File | undefined;

        if (item.file instanceof File) {
          file = item.file;
        } else if (item.url.startsWith('http')) {
          try {
            const response = await fetch(item.url);
            const blob = await response.blob();
            const filename = item.url.split('/').pop() || `remote-${i}.jpg`;
            file = new File([blob], filename, { type: blob.type });
          } catch (error) {
            console.warn(`Failed to fetch remote file: ${item.url}`, error);
            continue;
          }
        }

        if (!file) {
          console.warn(`Dosya hazırlanamadı: ${item.url}`);
          continue;
        }
        formData.append(`files[${idx}][file]`, file);
        formData.append(`files[${idx}][group]`, idx.toString());
        formData.append(`files[${idx}][position]`, String(item.position + 1));
        idx++;
      }

      const isUpdate = type === FormType.UPDATE;
      const resultPromise = isUpdate
        ? brandUpdateAction(brand?.id || 0, formData)
        : brandCreateAction(formData);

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
        if (!isUpdate) router.push('/brands');
      }
    });
  };

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = brandDeleteAction(brand?.id ?? 0);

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
        router.push('/brands');
      }
    });
  }

  const handleMediaChange = (
    files: { id?: number; url: string; name?: string; position: number }[]
  ) => {
    setMediaFiles(files);
  };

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
            { label: tMenu('catalogAndBrandManagement'), href: '/brands' },
            { label: t('list'), href: '/brands' },
            {
              label:
                type === FormType.CREATE
                  ? tCommon('actions.create', { field: t('title') })
                  : brand?.name || '',
              href: '#'
            }
          ]}
        />
        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" onClick={() => router.push('/brands')}>
            {tCommon('actions.back')}
          </Button>
          {type === FormType.UPDATE && brand?.id !== 1 && (
            <Button
              variant="destructive"
              onClick={() => setIsDeleteConfirmOpen(true)}>
              {tCommon('actions.delete', {
                field: t('title')
              })}
            </Button>
          )}
          <Button
            disabled={isLoading || !isBrandNameChanged}
            type="submit"
            variant="primary"
            form="brands-form">
            {tCommon('actions.save')}
          </Button>
        </div>
      </div>

      <Card>

        <CardContent>
          <Form {...form}>
            <form
              id="brands-form"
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
              <MediaUploader
                className="md:col-span-4"
                mediaFiles={mediaFiles}
                onChange={handleMediaChange}
                maxFiles={1}
                label={t('media')}
              />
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

export default BrandFormContainer;
