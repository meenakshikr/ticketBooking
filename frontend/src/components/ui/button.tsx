import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const buttonVariants = (
  props?: {
    variant?: 'primary' | 'outline' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    class?: string;
  },
) => {
  const { variant = 'primary', size = 'md', class: className } = props ?? {};
  return cn(
    'inline-flex items-center justify-center rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
    {
      primary:
        'bg-[#7C3AED] text-white shadow-[0_0_15px_rgba(124,58,237,0.25)] hover:bg-[#8B5CF6] hover:shadow-[0_0_20px_rgba(124,58,237,0.4)]',
      outline:
        'border border-[#7C3AED]/50 text-[#A78BFA] hover:bg-[#7C3AED]/10',
      danger:
        'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
      ghost: 'hover:bg-zinc-800/60 hover:text-zinc-200',
    }[variant],
    {
      sm: 'h-9 px-3',
      md: 'h-10 px-4 py-2',
      lg: 'h-11 px-8',
    }[size],
    className,
  );
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      type="button"
      ref={ref}
      className={cn(buttonVariants({ variant, size, class: className }))}
      {...props}
    />
  ),
);
Button.displayName = 'Button';
