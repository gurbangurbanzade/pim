'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDateWithTime } from '@/helper/date';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import { FormType } from '@/types/enums/common';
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
import Breadcrumb from '@/components/shared/breadcrumb';
import { ViewList } from '@/components/shared/view-list';
import {
  priceListCreateAction,
  priceListDeleteAction,
  priceListUpdateAction
} from '@/app/(protected)/(sidebar)/price-lists/actions';
import {
  roleCreateAction,
  roleDeleteAction,
  roleUpdateAction
} from '@/app/(protected)/(sidebar)/roles/actions';

type Props = {
  role: TRole;
};

const RoleFormContainer = ({ role }: Props) => {
  const [isLoading, startTransition] = useTransition();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('roles');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');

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
  const userData = {
    'full name': 'Alex Thompson',
    address: '123 Main Street, City, Country',
    'email address': 'alex@example.com',
    'phone number': '+1 234 567 890',
    about:
      'A motivated professional with 5+ years of experience in software development'
  };

  const data = [
    {
      label: 'ID',
      value: role?.id
    },
    {
      label: t('name'),
      value: role?.name
    },
    {
      label: t('description'),
      value: role?.description
    },
    {
      label: t('createdAt'),
      value: role?.createdAt && formatDateWithTime(role?.createdAt)
    }
  ];

  return (
    <>
      <Breadcrumb
        title={tCommon('actions.viewField', { field: t('title') })}
        items={[
          { label: t('list'), href: '/roles' },
          { label: t('title'), href: '#' }
        ]}
      />

      <Card className="pt-4">
        <CardHeader>
          <div className="flex items-center justify-end gap-3">
            <Link href={`/roles/${role?.id}/edit`}>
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
            <Link href={`/roles`}>
              <Button variant="outline">
                {tCommon('actions.returnToList', {
                  field: t('title')
                })}
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent>
          <ViewList data={data} />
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
