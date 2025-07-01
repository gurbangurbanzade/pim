import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterXIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { Input } from '@/components/ui/input';

const RolesFilter = () => {
  const tCommon = useTranslations('common');
  const t = useTranslations('roles');
  const searchParams = useSearchParams();
  const router = useRouter();
  const form = useForm({
    defaultValues: {
      name: searchParams.get('name') || ''
    }
  });

  function onSubmit(data: any) {
    const params = new URLSearchParams();

    ['name'].forEach(param => {
      if (data[param]) {
        params.append(param, data[param]);
      }
    });

    router.push(`/roles?${params.toString()}`);
  }

  function handleReset() {
    form.reset();
    router.push('/roles');
  }

  return (
    <Card className="mb-4">
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="item-1">
          <AccordionTrigger className="px-6 !no-underline">
            {tCommon('filter')}
          </AccordionTrigger>
          <AccordionContent>
            <CardContent className="grid grid-cols-[1fr,164px] gap-x-6 items-end py-4">
              <Form {...form}>
                <form
                  id="filter-form"
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            placeholder={tCommon('placeholders.enter', {
                              field: t('name')
                            })}
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </form>
              </Form>
              <div className="flex gap-2 items-center">
                <Button variant="primary" form="filter-form" type="submit">
                  {tCommon('actions.filter')}
                </Button>
                <Button
                  type="button"
                  disabled={searchParams.size < 1}
                  variant="outline"
                  onClick={handleReset}>
                  <FilterXIcon className="!w-5 !h-5" />
                </Button>
              </div>
            </CardContent>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
};

export default RolesFilter;
