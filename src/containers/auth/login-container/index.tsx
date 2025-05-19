'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import { login } from '@/services/auth';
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
import { Input } from '@/components/ui/input';

import logo from '/public/machinarium-logo.png';

const LoginContainer = () => {
  const t = useTranslations('login-page');
  const router = useRouter();

  const form = useForm({
    resolver: zodResolver(
      z.object({
        email: z.string().email({ message: t('invalidEmail') }),
        password: z
          .string()
          .min(6, { message: t('passwordMin') })
          .max(20, { message: t('passwordMax') })
      })
    ),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  async function onSubmit(data: any) {
    try {
      const response = await login(data);
      if (response?.success) {
        toast.success(t('loginSuccess'));
        router.push('/');
      } else {
        toast.error(t('loginFail'));
      }
    } catch (error: any) {
      toast.error(
        `${t('loginError')}: ${error?.data?.message || error.message}`
      );
    }
  }

  return (
    <div
      className="flex items-center justify-center p-2"
      style={{ minHeight: '100dvh' }}>
      <Card className="w-[350px]">
        <CardHeader className="flex items-center justify-center pt-[35px]">
          <Image src={logo} alt="logo" width={200} height={100} />
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex flex-col gap-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('email')}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        maxLength={20}
                        type="email"
                        placeholder={t('emailPlaceholder')}
                        required
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>{t('password')}</FormLabel>
                      <a
                        href="/auth/forgot-password"
                        className="ml-auto inline-block text-sm underline-offset-4 hover:underline">
                        {t('forgotPassword')}
                      </a>
                    </div>
                    <FormControl>
                      <Input
                        maxLength={20}
                        {...field}
                        type="password"
                        placeholder={t('passwordPlaceholder')}
                        required
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button variant={'success'} type="submit" className="w-full">
                {t('login')}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginContainer;
