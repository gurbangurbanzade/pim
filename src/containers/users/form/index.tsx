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
import Breadcrumb from '@/components/shared/breadcrumb';
import {
  userCreateAction,
  userDeleteAction,
  userUpdateAction
} from '@/app/(protected)/(sidebar)/users/actions';

type Props = {
  type: FormType;
  user?: TUser | null;
  roles: TRole[];
};

const FormContainer = ({ type, user, roles }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('users');
  const tMenu = useTranslations('menu');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const STATUS_OPTIONS = getOptions(t, ['active', 'inactive']);

  const FormSchema = z.object({
    firstName: z.string().min(1, {
      message: tValidation('required', { field: t('first_name') })
    }),
    lastName: z.string().min(1, {
      message: tValidation('required', { field: t('last_name') })
    }),
    username: z.string().min(1, {
      message: tValidation('required', { field: t('username') })
    }),
    email: z.string().min(1, {
      message: tValidation('required', { field: t('email') })
    }),
    password:
      type === FormType.CREATE
        ? z.string().min(1, {
            message: tValidation('required', { field: t('password') })
          })
        : z.string().optional(),
    status: z.enum(['active', 'inactive'], {
      errorMap: () => ({
        message: tValidation('required', { field: t('status') })
      })
    }),
    roleId: z.string().min(1, {
      message: tValidation('required', { field: t('role') })
    })
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      username: user?.username || '',
      email: user?.email || '',
      password: user?.password || '',
      status: user?.status || 'active',
      roleId: user?.roleId ? String(user.roleId) : ''
    }
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const payload: TUser = {
        ...data,
        roleId: Number(data.roleId)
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
        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" onClick={router.back}>
            {tCommon('actions.back')}
          </Button>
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
            variant="primary"
            form="user-form">
            {tCommon('actions.save')}
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader></CardHeader>

        <CardContent>
          <Form {...form}>
            <form
              id="user-form"
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                disabled={isLoading}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('first_name')} *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('first_name')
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
                    <FormLabel>{t('last_name')} *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('last_name')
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
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('username')} *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tCommon('placeholders.enter', {
                          field: t('username')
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
              {!user && (
                <FormField
                  control={form.control}
                  disabled={isLoading}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('password')} *</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder={tCommon('placeholders.enter', {
                            field: t('password')
                          })}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                disabled={isLoading}
                name="roleId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('role')} *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue
                            placeholder={tCommon('placeholders.select', {
                              field: t('role')
                            })}
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {roles?.map(option => (
                          <SelectItem key={option.id} value={`${option.id}`}>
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
