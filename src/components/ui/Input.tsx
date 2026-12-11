import React from 'react';
import { cn } from './Button';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          'flex h-(--joy-control) w-full min-w-0 rounded-md border border-joy-border-strong bg-joy-surface px-2 text-(length:--joy-input-font) text-joy-fg transition-colors placeholder:text-joy-faint selection:bg-joy-accent selection:text-joy-on-accent file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-joy-fg focus-visible:border-joy-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-joy-focus disabled:cursor-not-allowed disabled:opacity-45',
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';
