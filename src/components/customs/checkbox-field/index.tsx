'use client';

import { Checkbox } from '@/components/ui/checkbox';

interface IProps {
  isDisabled?: boolean;
  label?: string;
  name?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}

const CheckboxField = ({
  label,
  name,
  onChange,
  checked,
  isDisabled
}: IProps) => {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox
        disabled={isDisabled}
        id={name}
        checked={checked}
        onCheckedChange={checked => onChange?.(!!checked)}
      />{' '}
      <label
        htmlFor={name}
        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
        {label}
      </label>
    </div>
  );
};

export default CheckboxField;
