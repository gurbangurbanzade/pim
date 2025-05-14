'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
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

const FormSchema = z.object({
  email: z.string().email({ message: 'Geçerli E-Posta giriniz.' }),
  password: z
    .string()
    .min(6, { message: 'Parola en az 6 karakter olmalıdır.' })
    .max(20, { message: 'Parola en fazla 20 karakter olmalıdır.' })
});

const LoginContainer = () => {
  const router = useRouter();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    try {
      const response = await login(data);
      if (response?.success) {
        toast.success('Giriş başarılı!');
        router.push('/');
      } else {
        toast.error('Giriş başarısız!');
      }
    } catch (error: any) {
      console.error('Giriş hatası:', error);
      toast.error(
        `Giriş sırasında bir hata oluştu: ${error?.data?.message || error.message}`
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
              noValidate
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex flex-col gap-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-Posta</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        maxLength={20}
                        type="email"
                        placeholder="E-posta"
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
                      <FormLabel>Parola</FormLabel>
                      <a
                        href="/auth/forgot-password"
                        className="ml-auto inline-block text-sm underline-offset-4 hover:underline">
                        Şifremi Unuttum
                      </a>
                    </div>
                    <FormControl>
                      <Input
                        maxLength={20}
                        {...field}
                        type="password"
                        placeholder="Parola"
                        required
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button variant={'success'} type="submit" className="w-full">
                Giriş
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginContainer;
