'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import { getOptions } from '@/constants/options';
import { FormType } from '@/types/enums/common';
import { TRole } from '@/types/role.type';
import { TUser } from '@/types/user.type';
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
  userCreateAction,
  userDeleteAction,
  userUpdateAction
} from '@/app/(protected)/(sidebar)/users/actions';

type Props = {
  type: FormType;
  user?: TUser | null;
};

const FormContainer = ({ type, user }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('merchants');
  const tMenu = useTranslations('menu');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');

  const MERCHANT_OPTIONS = [
    { value: 'supplier', name: t('supplier') },
    { value: 'producer', name: t('producer') }
  ];
  const FormSchema = z.object({
    name: z
      .string()
      .min(1, {
        message: tValidation('required', { field: t('firstName') })
      })
      .max(50, {
        message: tValidation('max', {
          field: t('name'),
          max: 50
        })
      }),
    type: z.enum(['supplier', 'producer'], {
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
          max: 11
        })
      }),
    email: z.string().min(1, {
      message: tValidation('required', { field: t('email') })
    }),
    address: z
      .string()
      .min(1, {
        message: tValidation('required', { field: t('address') })
      })
      .max(255, {
        message: tValidation('max', {
          field: t('address'),
          max: 255
        })
      }),
    firstName: z
      .string()
      .min(1, {
        message: tValidation('required', { field: t('firstName') })
      })
      .max(50, {
        message: tValidation('max', {
          field: t('firstName'),
          max: 30
        })
      }),
    lastName: z
      .string()
      .min(1, {
        message: tValidation('required', { field: t('lastName') })
      })
      .max(50, {
        message: tValidation('max', {
          field: t('lastName'),
          max: 30
        })
      }),
    username: z.string().min(1, {
      message: tValidation('required', { field: t('username') })
    }),
    phoneNumber: z
      .string()
      .min(1, {
        message: tValidation('required', { field: t('phoneNumber') })
      })
      .regex(/^[0-9+ ()-]+$/, {
        message: t('phoneValidationMessage', { field: t('phoneNumber') })
      })
      .min(15, {
        message: t('phoneErrorMessage', { field: t('phoneNumber') })
      })
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: user?.name || '',
      type: user?.type || 'supplier',
      taxNumber: user?.taxNumber || '',
      email: user?.email || '',
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      username: user?.username || ''
      // password: '',
      // status: user?.status || 'active'
      // roleId: user?.roleId ? String(user.roleId) : ''
    }
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const payload: TUser = {
        ...data
      };

      const isUpdate = type === FormType.UPDATE;
      const resultPromise = isUpdate
        ? userUpdateAction(Number(user?.id) || 0, payload)
        : userCreateAction(payload);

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
        if (!isUpdate) router.push('/users');
      }
    });
  };

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = userDeleteAction(Number(user?.id) ?? 0);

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
        router.push('/users');
      }
    });
  }
  const handlePhoneInput = (e: React.FormEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const value = input.value;

    const filtered = value.replace(/[^\d+ ()-]/g, '');
    // Fərq varsa, formdakı dəyəri yenilə
    if (filtered !== value) {
      form.setValue('phoneNumber', filtered, { shouldValidate: true });
    }
  };

  return (
    <>
      <Breadcrumb
        title={
          type === FormType.CREATE
            ? tCommon('actions.create', { field: t('title') })
            : tCommon('actions.update', { field: t('title') })
        }
        items={[
          { label: tMenu('userManagement'), href: '/users' },
          { label: t('list'), href: '/users' },
          {
            label:
              type === FormType.CREATE
                ? tCommon('actions.create', { field: t('title') })
                : `${user?.firstName || ''} ${user?.lastName || ''}`,
            href: '#'
          }
        ]}
      />

      <Card className="pt-4">
        <CardHeader>
          <div className="flex items-center justify-end gap-3">
            {type === FormType.UPDATE && (
              <Button
                variant="destructive"
                onClick={() => setIsDeleteConfirmOpen(true)}>
                {tCommon('actions.delete', {
                  field: t('title')
                })}
              </Button>
            )}
            <Button variant="outline" onClick={router.back}>
              {tCommon('actions.back')}
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form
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
                name="type"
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

              <FormField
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
              />

              <div className="md:col-span-2 flex justify-end">
                <Button disabled={isLoading} type="submit" className="mt-4">
                  {tCommon('actions.save')}
                </Button>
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
