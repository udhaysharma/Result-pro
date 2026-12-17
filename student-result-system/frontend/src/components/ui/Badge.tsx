import React, { HTMLAttributes, forwardRef } from 'react';
import { cn } from '../../utils/helpers';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'danger' | 'warning' | 'info' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', dot = false, children, ...props }, ref) => {
    const variants = {
      default: 'bg-gold/20 text-gold border border-gold/30',
      success: 'bg-green-500/20 text-green-400 border border-green-500/30',
      danger: 'bg-red-500/20 text-red-400 border border-red-500/30',
      warning: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
      info: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
      outline: 'bg-transparent text-white/80 border border-white/20',
    };

    const sizes = {
      sm: 'px-2 py-0.5 text-xs gap-1',
      md: 'px-2.5 py-1 text-xs gap-1.5',
      lg: 'px-3 py-1.5 text-sm gap-2',
    };

    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center font-semibold rounded-full border',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span
            className={cn(
              'w-1.5 h-1.5 rounded-full',
              variant === 'success' && 'bg-green-400',
              variant === 'danger' && 'bg-red-400',
              variant === 'warning' && 'bg-yellow-400',
              variant === 'info' && 'bg-blue-400',
              variant === 'default' && 'bg-gold',
              variant === 'outline' && 'bg-white/50'
            )}
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';