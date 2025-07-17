'use client';

import React, { useState, useTransition } from 'react';
import { ST } from 'next/dist/shared/lib/utils';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import { getOptions } from '@/constants/options';
import { FormType } from '@/types/enums/common';
import { TMerchant } from '@/types/merchant.type';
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
import { Textarea } from '@/components/ui/textarea';
import Breadcrumb from '@/components/shared/breadcrumb';
import {
  merchantCreateAction,
  merchantDeleteAction,
  merchantUpdateAction
} from '@/app/(protected)/(sidebar)/merchants/actions';

type Props = {
  type: FormType;
  merchant?: TMerchant | null;
};

const FormContainer = ({ type, merchant }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('merchants');
  const tMenu = useTranslations('menu');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const STATUS_OPTIONS = getOptions(t, ['active', 'inactive']);
  const MERCHANT_OPTIONS = [
    { value: 'supplier', name: t('supplier') },
    { value: 'producer', name: t('producer') }
  ];

  const FormSchema = z
    .object({
      name: z
        .string()
        .min(1, {
          message: tValidation('required', { field: t('name') })
        })
        .max(50, {
          message: tValidation('max', {
            field: t('name'),
            value: 50
          })
        }),
      merchantType: z.enum(['supplier', 'producer'], {
        errorMap: () => ({
          message: tValidation('required', { field: t('type') })
        })
      }),
      taxNumber: z
        .string()
        .min(10, {
          message: tValidation('required', { field: t('taxNumber') })
        })
        .max(11, {
          message: tValidation('max', {
            field: t('taxNumber'),
            value: 11
          })
        }),
      email: z
        .string()
        .min(1, {
          message: tValidation('required', { field: t('email') })
        })
        .max(255, {
          message: tValidation('max', {
            field: t('email'),
            value: 255
          })
        }),
      status: z.enum(['active', 'inactive'], {
        errorMap: () => ({
          message: tValidation('required', { field: t('status') })
        })
      }),
      address: z
        .string()
        .min(1, {
          message: tValidation('required', { field: t('address') })
        })
        .max(255, {
          message: tValidation('max', {
            field: t('address'),
            value: 255
          })
        }),
      firstName: z
        .string()
        .min(1, {
          message: tValidation('required', { field: t('firstName') })
        })
        .max(30, {
          message: tValidation('max', {
            field: t('firstName'),
            value: 30
          })
        }),

      lastName: z
        .string()
        .min(1, {
          message: tValidation('required', { field: t('lastName') })
        })
        .max(30, {
          message: tValidation('max', {
            field: t('lastName'),
            value: 30
          })
        }),
      phoneCode: z
        .string()
        .startsWith('+', {
          message: tValidation('phoneCodeStartWithPlus')
        })
        .min(3, {
          // + və ən azı 2 rəqəm
          message: tValidation('min', { field: t('phoneCode'), value: 2 })
        })
        .max(5, {
          // + və ən çoxu 4 rəqəm
          message: tValidation('max', { field: t('phoneCode'), value: 4 })
        })
        .regex(/^\+\d{2,4}$/, {
          message: tValidation('phoneCodeValidationMessage')
        }),

      phoneNumber: z
        .string()
        .min(4, {
          message: tValidation('min', { field: t('phoneNumber'), value: 4 })
        })
        .max(14, {
          message: tValidation('max', { field: t('phoneNumber'), value: 14 })
        })
        .regex(/^\d+$/, {
          message: tValidation('phoneNumberOnlyDigits')
        })
    })
    .refine(
      data => {
        const totalLength =
          (data.phoneCode?.length || 0) + (data.phoneNumber?.length || 0);
        return totalLength <= 15;
      },
      {
        message: tValidation('phoneTotalLengthError'),
        path: ['phoneNumber']
      }
    );

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      taxNumber: merchant?.taxNumber || '',
      email: merchant?.email || '',
      firstName: merchant?.authorizedPerson?.firstName || '',
      lastName: merchant?.authorizedPerson?.lastName || '',
      phoneCode: merchant?.phoneCode || '+',
      phoneNumber: merchant?.phoneNumber || '',
      status: merchant?.status || 'active',
      name: merchant?.name || '',
      address: merchant?.address || '',
      merchantType: merchant?.merchantType || 'supplier'
    }
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const payload: TMerchant = {
        ...data,
        merchantType: data.merchantType,
        phoneCode: data.phoneCode,
        phoneNumber: data.phoneNumber,
        authorizedPerson: {
          firstName: data.firstName,
          lastName: data.lastName
        },
        products: null
      };

      const isUpdate = type === FormType.UPDATE;
      const resultPromise = isUpdate
        ? merchantUpdateAction(Number(merchant?.id) || 0, payload)
        : merchantCreateAction(payload);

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
        if (!isUpdate) router.push('/merchants');
      }
    });
  };

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = merchantDeleteAction(Number(merchant?.id) ?? 0);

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
        router.push('/merchants');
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
            { label: tMenu('userManagement'), href: '/merchants' },
            { label: t('list'), href: '/merchants' },
            {
              label:
                type === FormType.CREATE
                  ? tCommon('actions.create', { field: t('title') })
                  : `${merchant?.authorizedPerson?.firstName || ''} ${merchant?.authorizedPerson?.lastName || ''}`,
              href: '#'
            }
          ]}
        />

        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" onClick={router.back}>
            {tCommon('actions.back')}
          </Button>{' '}
          {type === FormType.UPDATE && (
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
            form="merchant-form"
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
              id="merchant-form"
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
                name="merchantType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('type')} *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue
                            placeholder={tCommon('placeholders.select', {
                              field: t('type')
                            })}
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {MERCHANT_OPTIONS.map(option => (
                          <SelectItem
                            key={option.value}
                            value={`${option.value}`}>
                            {option.name}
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
                name="taxNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('taxNumber')} *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder={tCommon('placeholders.enter', {
                          field: t('taxNumber')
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
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('email')} *</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder={tCommon('placeholders.enter', {
                          field: t('email')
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
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('address')} *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={tCommon('placeholders.enter', {
                          field: t('address')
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
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('firstName')} *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('firstName')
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
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('lastName')} *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('lastName')
                        })}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('phoneNumber')} *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('phoneNumber')
                        })}
                        {...field}
                        onInput={handlePhoneInput}
                        onKeyPress={e => {
                          const validChars = /[0-9+ ()-]/;
                          if (!validChars.test(e.key)) {
                            e.preventDefault();
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              /> */}
              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-3">
                  <FormField
                    control={form.control}
                    name="phoneCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('phoneCode')} *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="+994"
                            {...field}
                            onChange={e => {
                              // Sadəcə + və rəqəmlərə icazə ver
                              const value = e.target.value;
                              if (value === '' || value === '+') {
                                field.onChange('+');
                              } else if (
                                /^\+\d*$/.test(value) &&
                                value.length <= 5
                              ) {
                                field.onChange(value);
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="col-span-9">
                  <FormField
                    control={form.control}
                    name="phoneNumber"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>{t('phoneNumber')} *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="123456789"
                            {...field}
                            onChange={e => {
                              // Sadəcə rəqəmlərə icazə ver
                              const value = e.target.value.replace(/\D/g, '');
                              field.onChange(value);
                            }}
                            maxLength={14}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              {/* <FormField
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
              /> */}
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
