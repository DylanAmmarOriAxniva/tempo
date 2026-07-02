import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef } from 'react';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-tempo font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tempo-lavender disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default: 'bg-tempo-lavender text-white hover:bg-tempo-lavender/90 shadow-soft',
        secondary: 'bg-tempo-sand text-tempo-dusk hover:bg-tempo-sand/80',
        outline: 'border-2 border-tempo-lavender text-tempo-lavender hover:bg-tempo-lavender/10',
        ghost: 'hover:bg-tempo-sand text-tempo-dusk',
        danger: 'bg-tempo-danger text-white hover:bg-tempo-danger/90',
        coral: 'bg-tempo-coral text-white hover:bg-tempo-coral/90 shadow-soft',
      },
      size: {
        default: 'h-11 px-5 py-2 text-sm',
        sm: 'h-9 px-3 text-xs',
        lg: 'h-13 px-8 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
  ),
);
Button.displayName = 'Button';
