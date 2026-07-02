import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => (
  <input
    className={cn(
      'flex h-11 w-full rounded-tempo border-2 border-tempo-sand bg-white px-4 text-sm text-tempo-night placeholder:text-tempo-dusk/40 focus:border-tempo-lavender focus:outline-none focus:ring-2 focus:ring-tempo-lavender/20',
      className,
    )}
    ref={ref}
    {...props}
  />
));
Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      className={cn(
        'flex min-h-[80px] w-full rounded-tempo border-2 border-tempo-sand bg-white px-4 py-3 text-sm text-tempo-night placeholder:text-tempo-dusk/40 focus:border-tempo-lavender focus:outline-none focus:ring-2 focus:ring-tempo-lavender/20',
        className,
      )}
      ref={ref}
      {...props}
    />
  ),
);
Textarea.displayName = 'Textarea';

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {}

export function Label({ className, children, ...props }: LabelProps) {
  return (
    <label className={cn('text-sm font-medium text-tempo-dusk', className)} {...props}>
      {children}
    </label>
  );
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({ className, children, ...props }, ref) => (
  <select
    className={cn(
      'flex h-11 w-full rounded-tempo border-2 border-tempo-sand bg-white px-4 text-sm text-tempo-night focus:border-tempo-lavender focus:outline-none focus:ring-2 focus:ring-tempo-lavender/20',
      className,
    )}
    ref={ref}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = 'Select';
