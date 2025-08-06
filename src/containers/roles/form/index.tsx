'use client';

import React, { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import { FormType } from '@/types/enums/common';
import { TPermission } from '@/types/permission.type';
import { TRole } from '@/types/role.type';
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
import { Textarea } from '@/components/ui/textarea';
import CheckboxField from '@/components/customs/checkbox-field';
import Breadcrumb from '@/components/shared/breadcrumb';
import {
  roleCreateAction,
  roleDeleteAction,
  roleUpdateAction
} from '@/app/(protected)/(sidebar)/roles/actions';

type Props = {
  type: FormType;
  role?: TRole | null;
  permissions?: TPermission[];
  rolePermissions?: {
    roleId: string;
    permissionId: string;
  }[];
};

const RoleFormContainer = ({
  type,
  role,
  permissions,
  rolePermissions
}: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('roles');
  const tMenu = useTranslations('menu');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  const FormSchema = z.object({
    name: z.string().min(1, {
      message: tValidation('required', { field: t('name') })
    }),
    description: z.string()
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: role?.name || '',
      description: role?.description || ''
    }
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const payload: TRole = {
        description: data.description,
        name: data.name,
        permissions: selectedPermissions?.map(permissionId =>
          Number(permissionId)
        )
      };

      const isUpdate = type === FormType.UPDATE;
      const resultPromise = isUpdate
        ? roleUpdateAction(role?.id || 0, payload)
        : roleCreateAction(payload);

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
        if (!isUpdate) router.push('/roles');
      }
    });
  };

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = roleDeleteAction(role?.id ?? 0);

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
        router.push('/roles');
      }
    });
  }
  const handleCheckboxChange = (permissionAlias: string, checked: boolean) => {
    setSelectedPermissions(prev =>
      checked
        ? [...prev, permissionAlias]
        : prev.filter(alias => alias !== permissionAlias)
    );
  };

  const handleSelectAll = () => {
    if (permissions) {
      setSelectedPermissions(permissions.map(p => `${p.id}`));
    }
  };

  const handleClearAll = () => {
    setSelectedPermissions([]);
  };

  useEffect(() => {
    if (rolePermissions) {
      setSelectedPermissions(rolePermissions?.map(p => p.permissionId));
    }
  }, [role]);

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
            { label: tMenu('userManagement'), href: '/roles' },
            { label: t('list'), href: '/roles' },
            {
              label:
                type === FormType.CREATE
                  ? tCommon('actions.create', { field: t('title') })
                  : role?.name || '',
              href: '#'
            }
          ]}
        />
        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" onClick={() => router.push('/roles')}>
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
            form="role-form">
            {tCommon('actions.save')}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader></CardHeader>

        <CardContent>
          <Form {...form}>
            <form
              id="role-form"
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
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('description')} *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={tCommon('placeholders.enter', {
                          field: t('description')
                        })}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="md:col-span-2">
                <div className="flex items-center justify-between mb-2">
                  <FormLabel>{t('permissions')} *</FormLabel>
                  <div>
                    <CheckboxField
                      name="toggleAll"
                      label={
                        selectedPermissions.length === permissions?.length
                          ? tCommon('actions.clearAll')
                          : tCommon('actions.selectAll')
                      }
                      checked={
                        permissions?.length === selectedPermissions.length &&
                        permissions?.length > 0
                      }
                      onChange={checked =>
                        checked ? handleSelectAll() : handleClearAll()
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-12 gap-4 mt-2">
                  {permissions &&
                    permissions?.map(permission => (
                      <div key={permission.id} className="col-span-4">
                        <CheckboxField
                          // isDisabled={mode === PageMode.DETAIL}
                          name={permission.name}
                          label={permission.description}
                          checked={selectedPermissions.includes(
                            `${permission.id}`
                          )}
                          onChange={checked =>
                            handleCheckboxChange(`${permission.id}`, checked)
                          }
                        />
                      </div>
                    ))}
                </div>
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

export default RoleFormContainer;
