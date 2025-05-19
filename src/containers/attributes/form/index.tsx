'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z, ZodRawShape } from 'zod';

import { FormType } from '@/types/enums/common';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import AutocompleteSelect from '@/components/customs/autocomplete-select';
import Breadcrumb from '@/components/customs/breadcrumb';
import InputField from '@/components/customs/input-field';
import { getAttributeGroupsWithNameAction } from '@/app/(sidebar)/attributes/actions';

const useLanguages = () => {
  return [
    { code: 'tr', label: 'Türkçe' },
    { code: 'en', label: 'İngilizce' }
  ];
};
const selectedLanguage = 'tr';

const ATTRIBUTE_TYPE_OPTIONS = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'boolean', label: 'Boolean' },
  { value: 'image', label: 'Image' },
  { value: 'file', label: 'File' },
  { value: 'date', label: 'Date' },
  { value: 'select', label: 'Select' }
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Aktif' },
  { value: 'passive', label: 'Pasif' }
];

type Props = {
  attributeGroups?: any;
  type: FormType;
};

const AttributeFormContainer = ({ attributeGroups, type }: Props) => {
  const router = useRouter();
  const languages = useLanguages();

  console.log('attributeGroups', JSON.stringify(attributeGroups.items));

  const nameShape: ZodRawShape = {};
  languages.forEach(lang => {
    nameShape[lang.code] = z.string().min(1, `${lang.label} ad zorunludur`);
  });

  const FormSchema = z.object({
    name: z.object(nameShape),
    alias: z.string().min(1, { message: 'Alias alanı zorunludur' }),
    status: z.enum(['active', 'passive'], {
      errorMap: () => ({ message: 'Statü alanı zorunludur' })
    }),
    attributeType: z
      .enum(['text', 'number', 'boolean', 'image', 'file', 'date', 'select'])
      .optional(),
    attributeGroupId: z.string().optional()
  });

  const defaultNameValues = languages.reduce(
    (acc, lang) => {
      acc[lang.code] = '';
      return acc;
    },
    {} as Record<string, string>
  );

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: defaultNameValues,
      alias: '',
      status: 'active',
      attributeType: undefined,
      attributeGroupId: undefined
    }
  });

  const onSubmit = (data: z.infer<typeof FormSchema>) => {
    const payload = {
      alias: data.alias,
      status: data.status,
      name: Object.entries(data.name).map(([locale, value]) => ({
        locale,
        value
      })),
      ...(data.attributeType ? { attributeType: data.attributeType } : {})
    };

    console.log('Payload:', payload);
  };

  async function fetchAttributeGroupOptions(query: string) {
    const result = await getAttributeGroupsWithNameAction(query);

    if (!result?.success || !result?.data?.items) {
      toast.error(
        result?.message || 'Nitelik grubu arama işlemi başarısız oldu'
      );
      return [];
    }
    return result.data.items.map((ag: any) => ({
      value: ag.id,
      label:
        ag.name?.find((n: any) => n.locale === selectedLanguage)?.value || ''
    }));
  }

  return (
    <>
      <Breadcrumb
        title={
          type === FormType.CREATE ? 'Nitelik Oluştur' : 'Nitelik Güncelle'
        }
        items={[
          { label: 'Nitelikler', href: '/attributes' },
          { label: 'Nitelik', href: '#' }
        ]}
      />

      <Card className="pt-4">
        <CardHeader>
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => router.push('/attributes')}>
              Geri
            </Button>
            {type === FormType.UPDATE && (
              <>
                <Button
                  variant="warning"
                  onClick={() => router.push('/attributes')}>
                  Düzenle
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    // handleDelete(user?.id);
                  }}>
                  Sil
                </Button>
              </>
            )}
          </div>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {languages.map(lang => (
                <FormField
                  key={lang.code}
                  control={form.control}
                  name={`name.${lang.code}` as const}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ad ({lang.label}) *</FormLabel>
                      <FormControl>
                        <input
                          type="text"
                          placeholder="Ad girin"
                          {...field}
                          className="w-full rounded border px-3 py-2"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}

              <InputField
                form={form}
                name="alias"
                label="Alias *"
                placeholder="Alias girin"
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Statü *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Statü" />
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
                name="attributeType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nitelik Tipi </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Tip seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ATTRIBUTE_TYPE_OPTIONS.map(option => (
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
                name="attributeGroupId"
                render={({ field }) => (
                  <FormItem>
                    <AutocompleteSelect
                      label="Nitelik Grubu"
                      name={field.name}
                      placeholder="Nitelik Grubu seçin"
                      fetchOptions={fetchAttributeGroupOptions}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="md:col-span-2 flex justify-end">
                <Button type="submit" className="mt-4">
                  Kaydet
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </>
  );
};

export default AttributeFormContainer;
