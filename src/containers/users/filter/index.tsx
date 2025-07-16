'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterXIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import { TRole } from '@/types/role.type';
import { useDebounce } from '@/hooks/use-debounce';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import FilterClearIcon from '@/components/icons/filter-clear-icon';

type TProps = {
  roles: TRole[];
};

const UsersFilter = ({ roles }: TProps) => {
  const tCommon = useTranslations('common');
  const t = useTranslations('users');
  const searchParams = useSearchParams();
  const router = useRouter();

  const form = useForm({
    defaultValues: {
      username: searchParams.get('username') || '',
      firstName: searchParams.get('firstName') || '',
      lastName: searchParams.get('lastName') || '',
      email: searchParams.get('email') || '',
      roleId: searchParams.get('roleId') || ''
    }
  });

  const { control, register, setValue, reset } = form;

  const username = useWatch({ control, name: 'username' });
  const firstName = useWatch({ control, name: 'firstName' });
  const lastName = useWatch({ control, name: 'lastName' });
  const email = useWatch({ control, name: 'email' });
  const roleId = useWatch({ control, name: 'roleId' });

  const debouncedUsername = useDebounce(username, 300);
  const debouncedFirstName = useDebounce(firstName, 300);
  const debouncedLastName = useDebounce(lastName, 300);
  const debouncedEmail = useDebounce(email, 300);

  const updateQuery = (key: string, value?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    if (value && value !== '') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.replace(`/users?${params.toString()}`);
  };

  useEffect(() => {
    if (debouncedUsername && debouncedUsername.length >= 2) {
      updateQuery('username', debouncedUsername);
    } else if (!debouncedUsername) {
      updateQuery('username', '');
    }
  }, [debouncedUsername]);

  useEffect(() => {
    if (debouncedFirstName && debouncedFirstName.length >= 2) {
      updateQuery('firstName', debouncedFirstName);
    } else if (!debouncedFirstName) {
      updateQuery('firstName', '');
    }
  }, [debouncedFirstName]);

  useEffect(() => {
    if (debouncedLastName && debouncedLastName.length >= 2) {
      updateQuery('lastName', debouncedLastName);
    } else if (!debouncedLastName) {
      updateQuery('lastName', '');
    }
  }, [debouncedLastName]);

  useEffect(() => {
    if (debouncedEmail && debouncedEmail.length >= 2) {
      updateQuery('email', debouncedEmail);
    } else if (!debouncedEmail) {
      updateQuery('email', '');
    }
  }, [debouncedEmail]);

  useEffect(() => {
    updateQuery('roleId', roleId);
  }, [roleId]);

  const handleReset = () => {
    reset({
      username: '',
      firstName: '',
      lastName: '',
      email: '',
      roleId: ''
    });
    router.replace('/users');
  };

  return (
    <FormProvider {...form}>
      <div className="grid sm:grid-cols-[repeat(2,1fr),30px] md:grid-cols-[repeat(3,1fr),30px] lg:grid-cols-[repeat(4,1fr),30px] xl:grid-cols-[repeat(5,1fr),30px] gap-4">
        {/* Username */}
        <Input
          placeholder={tCommon('placeholders.enter', {
            field: t('username')
          })}
          {...register('username')}
        />

        {/* First Name */}
        <Input
          placeholder={tCommon('placeholders.enter', {
            field: t('first_name')
          })}
          {...register('firstName')}
        />

        {/* Last Name */}
        <Input
          placeholder={tCommon('placeholders.enter', {
            field: t('last_name')
          })}
          {...register('lastName')}
        />

        {/* Email */}
        <Input
          placeholder={tCommon('placeholders.enter', {
            field: t('email')
          })}
          {...register('email')}
        />

        {/* Role */}
        <Select value={roleId} onValueChange={val => setValue('roleId', val)}>
          <SelectTrigger>
            <SelectValue
              placeholder={tCommon('placeholders.select', {
                field: t('role')
              })}
            />
          </SelectTrigger>
          <SelectContent>
            {roles.map(role => (
              <SelectItem key={role.id} value={`${role.id}`}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          disabled={searchParams.size < 1}
          variant="ghost"
          className="w-fit hover:bg-transparent p-0"
          onClick={handleReset}>
          <FilterClearIcon className="scale-[1.20]" />
        </Button>
      </div>
    </FormProvider>
  );
};

export default UsersFilter;
