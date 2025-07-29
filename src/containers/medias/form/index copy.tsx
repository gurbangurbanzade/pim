'use client';

import React, { useRef, useState, useTransition } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { UploadIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z, ZodRawShape } from 'zod';

import { getOptions } from '@/constants/options';
import { TAttribute } from '@/types/attribute.type';
import { FormType, PlaceType } from '@/types/enums/common';
import { TMedia } from '@/types/media.type';
import { useLanguage } from '@/hooks/use-language';
import { useLocale } from '@/hooks/use-locale';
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
import LanguageSelect from '@/components/shared/language-select';
import MediaUploader from '@/components/shared/media-uploader';
import {
  attributeCreateAction,
  attributeDeleteAction,
  attributeUpdateAction,
  getAttributeGroupsWithNameAction
} from '@/app/(protected)/(sidebar)/attributes/actions';
import { mediaCreateAction } from '@/app/(protected)/(sidebar)/medias/actions';

type Props = {
  type: FormType;
  media?: TMedia | null;
};

const FormContainer = ({ type, media }: Props) => {
  const { locale } = useLanguage(PlaceType.WEB);
  const { activeLocale, settingsLocales, setActiveLocale } = useLocale();
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<
    { id?: number; url: string; name?: string }[]
  >(
    media?.files
      ? [{ url: media.files[0]?.url || '', name: media.files[0]?.name }]
      : []
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const router = useRouter();
  const t = useTranslations('medias');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');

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
    entityType: z.string().min(1, {
      message: tValidation('required', { field: t('entityType') })
    }),
    entityId: z.string().min(1, {
      message: tValidation('required', { field: t('entityId') })
    }),
    file: z.any() // Şəkil faylı üçün validasiya
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      entityType: media?.entityType || '',
      entityId: media?.entityId || '',
      file: undefined
    }
  });

  const handleMediaChange = (
    files: { id?: number; url: string; name?: string }[]
  ) => {
    setMediaFiles(files);
    form.setValue('file', files.length > 0 ? files[0] : undefined);
  };
  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    if (mediaFiles.length === 0) {
      toast.error(t('pleaseAddImage'));
      return;
    }

    startTransition(async () => {
      try {
        // FormData oluştur
        const formData = new FormData();
        formData.append('entityType', data.entityType);
        formData.append('entityId', data.entityId);

        // Faylın doğru şəkildə əlavə edilməsini təmin et
        const fileObject = data.file;

        // Əgər data.file bir File obyektidirsə, birbaşa əlavə et
        if (fileObject instanceof File) {
          formData.append('file', fileObject);
          console.log('File əlavə edildi:', fileObject.name, fileObject.type);
        }
        // Əgər mediaFiles array-indən gələn bir obyektdirsə və bir File referansı varsa
        else if (mediaFiles[0]?.file instanceof File) {
          formData.append('file', mediaFiles[0].file);
          console.log(
            'MediaFiles-dən file əlavə edildi:',
            mediaFiles[0].file.name
          );
        }
        // URL obyekti və ya Blob varsa
        else if (mediaFiles[0]?.url && !media?.files) {
          // URL string-ini File-a çevir
          const response = await fetch(mediaFiles[0].url);
          const blob = await response.blob();
          const fileName = mediaFiles[0].name || 'image.jpg';
          const file = new File([blob], fileName, { type: blob.type });
          formData.append('file', file);
          console.log('URL-dən file əlavə edildi:', fileName);
        } else {
          // Əgər file yoxdursa və update əməliyyatıdırsa, server üçün xüsusi bir flag əlavə et
          if (type === FormType.UPDATE) {
            formData.append('keepExistingFile', 'true');
          } else {
            toast.error(t('pleaseAddImage'));
            return;
          }
        }

        // FormData içəriyi yoxla
        for (const pair of formData.entries()) {
          console.log(pair[0], pair[1]);
        }

        const isUpdate = type === FormType.UPDATE;
        const resultPromise = isUpdate
          ? mediaCreateAction(formData)
          : mediaCreateAction(formData);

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
          if (!isUpdate) router.push('/medias');
        }
      } catch (error) {
        console.error('Şəkil yüklənməsi zamanı xəta:', error);
        toast.error(tCommon('messages.unknownError'));
      }
    });
  };

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = attributeDeleteAction(Number(media?.id) || 0);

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
        router.push('/medias');
      }
    });
  }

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
            { label: t('list'), href: '/medias' },
            {
              label:
                type === FormType.CREATE
                  ? tCommon('actions.create', { field: t('title') })
                  : tCommon('actions.update', { field: t('title') }),
              href: '#'
            }
          ]}
        />
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => router.push('/medias')}>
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
            disabled={isLoading}
            type="submit"
            form="media-form"
            variant="primary">
            {tCommon('actions.save')}
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          {FormType.UPDATE === type && (
            <div className="flex items-center justify-end gap-3">
              <div className="w-[272px]">
                <LanguageSelect
                  value={activeLocale || ''}
                  onValueChange={val => setActiveLocale(val)}
                />
              </div>
            </div>
          )}
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form
              id="media-form"
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="entityType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{`${t('entityType')} *`}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('entityType')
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
                name="entityId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{`${t('entityId')} *`}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder={tCommon('placeholders.enter', {
                          field: t('entityId')
                        })}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Şəkil əlavə etmə bölməsi */}
              <div className="md:col-span-2">
                <FormField
                  control={form.control}
                  name="file"
                  render={({ field }) => (
                    <FormItem>
                      {/* <FormLabel>{`${t('file')} *`}</FormLabel> */}
                      <FormControl>
                        <MediaUploader
                          mediaFiles={mediaFiles}
                          onChange={handleMediaChange}
                          maxFiles={1}
                          label={t('uploadImage')}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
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
