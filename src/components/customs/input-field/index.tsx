import React from 'react';

import { PageMode } from '@/types/enums/common';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';

interface InputFieldProps {
  form?: any;
  name: string;
  label?: string;
  placeholder?: string;
  mode?: PageMode;
  type?: string;
}

const InputField: React.FC<InputFieldProps> = ({
  form,
  name,
  label,
  placeholder,
  mode,
  type = 'text'
}) => {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input
              type={type}
              readOnly={mode === PageMode.DETAIL}
              placeholder={placeholder}
              {...field}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default InputField;
