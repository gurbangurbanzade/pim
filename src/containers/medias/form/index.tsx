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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Breadcrumb from '@/components/shared/breadcrumb';
import LanguageSelect from '@/components/shared/language-select';
import MediaUploader from '@/components/shared/media-uploader';
import { mediaCreateAction } from '@/app/(protected)/(sidebar)/medias/actions';

type Props = {
  type: FormType;
  media?: TMedia | null;
};

// Her dil için medya dosyalarını tutacak tip
type MediaByLocale = {
  [locale: string]: {
    id?: number;
    url: string;
    name?: string;
    file?: File;
  }[];
};

const FormContainer = ({ type, media }: Props) => {
  const { locale } = useLanguage(PlaceType.WEB);
  const { activeLocale, settingsLocales, setActiveLocale } = useLocale(
    PlaceType.PANEL
  );
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  // Her dil için medya dosyalarını tutan state
  const [mediaFilesByLocale, setMediaFilesByLocale] = useState<MediaByLocale>(
    () => {
      // Eğer mevcut medya varsa, her dil için başlangıç durumunu hazırla
      const initialState: MediaByLocale = {};

      if (media?.files) {
        // Mevcut dosyaları locale'e göre grupla
        media.files.forEach(file => {
          const fileLocale = file.locale || locale;
          if (!initialState[fileLocale]) {
            initialState[fileLocale] = [];
          }
          initialState[fileLocale].push({
            id: file.id,
            url: file.url || '',
            name: file.name
          });
        });
      }

      // Desteklenen tüm diller için boş array'ler oluştur
      settingsLocales.forEach(lang => {
        if (!initialState[lang.code]) {
          initialState[lang.code] = [];
        }
      });

      return initialState;
    }
  );

  const router = useRouter();
  const t = useTranslations('medias');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');

  // Form şeması
  const FormSchema = z.object({
    entityType: z.string().min(1, {
      message: tValidation('required', { field: t('entityType') })
    }),
    entityId: z.string().min(1, {
      message: tValidation('required', { field: t('entityId') })
    }),
    // Dosyalar için validasyon
    files: z.any()
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      entityType: media?.entityType || '',
      entityId: media?.entityId || '',
      files: undefined
    }
  });

  // Belirli bir dil için medya değişikliğini yönetme
  const handleMediaChangeByLocale = (
    files: { id?: number; url: string; name?: string; file?: File }[],
    localeCode: string
  ) => {
    setMediaFilesByLocale(prev => ({
      ...prev,
      [localeCode]: files
    }));

    // Form state'ini güncelle
    form.setValue('files', mediaFilesByLocale);
  };

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    // En az bir dilde bir medya dosyası olup olmadığını kontrol et
    const hasAnyFile = Object.values(mediaFilesByLocale).some(
      files => files.length > 0
    );

    if (!hasAnyFile) {
      toast.error(t('pleaseAddImage'));
      return;
    }

    startTransition(async () => {
      try {
        // FormData oluştur
        const formData = new FormData();
        formData.append('entityType', data.entityType);
        formData.append('entityId', data.entityId);

        // Her dil için dosyaları ekle
        let fileIndex = 0;
        let hasValidFiles = false;

        for (const [localeCode, files] of Object.entries(mediaFilesByLocale)) {
          if (files.length > 0) {
            for (const file of files) {
              // Dosya varsa ekle
              if (file.file instanceof File) {
                formData.append(`files[${fileIndex}][file]`, file.file);
                formData.append(`files[${fileIndex}][locale]`, localeCode);
                hasValidFiles = true;
                fileIndex++;
              }
              // URL'den dosya oluşturma
              else if (file.url && !file.id) {
                try {
                  const response = await fetch(file.url);
                  const blob = await response.blob();
                  const fileName = file.name || 'image.jpg';
                  const fileObj = new File([blob], fileName, {
                    type: blob.type
                  });

                  formData.append(`files[${fileIndex}][file]`, fileObj);
                  formData.append(`files[${fileIndex}][locale]`, localeCode);
                  hasValidFiles = true;
                  fileIndex++;
                } catch (error) {
                  console.error(
                    `${localeCode} dilinde dosya dönüştürme hatası:`,
                    error
                  );
                }
              }
              // Mevcut dosyayı korumak için id'yi gönder
              else if (file.id && type === FormType.UPDATE) {
                formData.append(
                  `existingFiles[${fileIndex}]`,
                  file.id.toString()
                );
                formData.append(
                  `existingFilesLocale[${fileIndex}]`,
                  localeCode
                );
                fileIndex++;
              }
            }
          }
        }

        if (!hasValidFiles && type === FormType.CREATE) {
          toast.error(t('pleaseAddImage'));
          return;
        }

        // FormData içeriğini kontrol et
        console.log('FormData içeriği:');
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
      const resultPromise = mediaDeleteAction(Number(media?.id) || 0);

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
          {/* <div className="flex items-center justify-end gap-3">
            <div className="w-[272px]">
              <LanguageSelect
                value={activeLocale || ''}
                onValueChange={val => setActiveLocale(val)}
              />
            </div>
          </div> */}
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

              {/* Çoklu dil desteği olan medya yükleme bölümü */}
              <div className="md:col-span-2 mt-4">
                <FormField
                  control={form.control}
                  name="files"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Tabs
                          defaultValue={
                            activeLocale || settingsLocales[0]?.code
                          }>
                          <TabsList className="mb-4">
                            {settingsLocales.map(lang => (
                              <TabsTrigger key={lang.code} value={lang.code}>
                                {lang.name}
                              </TabsTrigger>
                            ))}
                          </TabsList>

                          {settingsLocales.map(lang => (
                            <TabsContent key={lang.code} value={lang.code}>
                              <MediaUploader
                                mediaFiles={mediaFilesByLocale[lang.code] || []}
                                onChange={files =>
                                  handleMediaChangeByLocale(files, lang.code)
                                }
                                maxFiles={1}
                                label={t('uploadImage', {
                                  language: lang.name
                                })}
                              />
                            </TabsContent>
                          ))}
                        </Tabs>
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
