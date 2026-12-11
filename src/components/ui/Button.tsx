import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-joy-focus disabled:pointer-events-none disabled:opacity-45',
          {
            'bg-joy-accent text-joy-on-accent hover:bg-joy-accent-hover': variant === 'primary',
            'border border-joy-border-strong bg-joy-surface text-joy-fg hover:bg-joy-hover': variant === 'secondary',
            'text-joy-fg-secondary hover:bg-joy-hover hover:text-joy-fg': variant === 'ghost',
            'bg-joy-err-fill text-joy-on-err hover:opacity-90': variant === 'danger',
            'h-(--joy-control-sm) gap-1 px-2 text-xs': size === 'sm',
            'h-(--joy-control) px-3 text-sm': size === 'md',
            'h-(--joy-control-lg) px-4 text-md': size === 'lg',
          },
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'ghost' | 'secondary' | 'danger';
  size?: 'sm' | 'md';
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, variant = 'ghost', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex shrink-0 items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-joy-focus disabled:pointer-events-none disabled:opacity-45',
          {
            'text-joy-muted hover:bg-joy-hover hover:text-joy-fg': variant === 'ghost',
            'border border-joy-border-strong bg-joy-surface text-joy-fg hover:bg-joy-hover': variant === 'secondary',
            'border border-joy-err text-joy-err hover:border-joy-err-fill hover:bg-joy-err-fill hover:text-joy-on-err': variant === 'danger',
            'size-(--joy-control-sm)': size === 'sm',
            'size-(--joy-control)': size === 'md',
          },
          className
        )}
        {...props}
      />
    );
  }
);
IconButton.displayName = 'IconButton';
