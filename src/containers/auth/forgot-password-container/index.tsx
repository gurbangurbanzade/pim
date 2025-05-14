'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import { resetPassword } from '@/services/auth';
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

const FormSchema = z.object({
  email: z.string().email({ message: 'Geçerli bir e-posta adresi girin.' })
});

const ForgotPasswordContainer = () => {
  const router = useRouter();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: ''
    }
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    try {
      const response = await resetPassword(data);
      if (response) {
        toast.success('Şifre sıfırlama bağlantısı gönderildi!');
      } else {
        toast.error('Şifre sıfırlama bağlantısı gönderilemedi!');
      }
    } catch (error: any) {
      console.error('Şifre sıfırlama hatası:', error);
      toast.error(
        `Şifre sıfırlama sırasında bir hata oluştu: ${error?.data?.message || error.message}`
      );
    }
  }

  return (
    <div
      className="flex items-center justify-center p-2"
      style={{ minHeight: '100dvh' }}>
      <Card className="w-[350px]">
        <CardHeader className="flex items-center justify-center">
          <Image
            src="/images/static/choose-project/SiparisYonetimi.png"
            alt="logo"
            width={100}
            height={100}
          />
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
                    <FormLabel>E-posta</FormLabel>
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
              <Button variant={'success'} type="submit" className="w-full">
                Gönder
              </Button>
            </form>
          </Form>
          <div className="mt-5 text-center text-sm mb-3">
            <a href="/auth/login" className="underline underline-offset-4 ">
              Giriş yap ekranına geri dön
            </a>
          </div>
          {/* <h3 className="text-center">© 2021 Machinarium</h3> */}
        </CardContent>
      </Card>
    </div>
  );
};

export default ForgotPasswordContainer;
