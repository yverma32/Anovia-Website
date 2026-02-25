import React from 'react';
import clsx from 'clsx';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'accent' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      fullWidth = false,
      icon,
      iconPosition = 'left',
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const variantClasses = {
      primary: 'bg-primary-900 text-white hover:bg-primary-800 shadow-sm hover:shadow-md',
      secondary: 'bg-warm-100 text-primary-900 border border-primary-200 hover:bg-warm-200 hover:border-primary-300',
      ghost: 'bg-transparent text-primary-700 hover:bg-warm-100',
      accent: 'bg-accent-500 text-primary-950 hover:bg-accent-400 shadow-sm hover:shadow-md',
      danger: 'bg-red-600 text-white hover:bg-red-700',
    };

    const sizeClasses = {
      sm: 'px-4 py-1.5 text-sm',
      md: 'px-6 py-2.5 text-sm tracking-wide',
      lg: 'px-8 py-3.5 text-base tracking-wide',
    };

    return (
      <button
        ref={ref}
        className={clsx(
          'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed uppercase',
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && 'w-full',
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : icon && iconPosition === 'left' ? (
          icon
        ) : null}
        {children}
        {icon && iconPosition === 'right' && !isLoading ? icon : null}
      </button>
    );
  }
);

Button.displayName = 'Button';
