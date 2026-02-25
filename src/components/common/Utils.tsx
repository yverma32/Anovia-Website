import React from 'react';
import clsx from 'clsx';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';
  size?: 'sm' | 'md' | 'lg';
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const variantClasses = {
      primary: 'bg-primary-100 text-primary-800',
      secondary: 'bg-gray-100 text-gray-800',
      success: 'bg-green-100 text-green-800',
      danger: 'bg-red-100 text-red-800',
      warning: 'bg-yellow-100 text-yellow-800',
      info: 'bg-blue-100 text-blue-800',
    };

    const sizeClasses = {
      sm: 'px-2 py-1 text-xs',
      md: 'px-3 py-1.5 text-sm',
      lg: 'px-4 py-2 text-base',
    };

    return (
      <span
        ref={ref}
        className={clsx(
          'inline-block rounded-full font-medium',
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);

Badge.displayName = 'Badge';

export const Skeleton = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={clsx('animate-pulse-soft bg-gray-200 rounded', className)}
    {...props}
  />
);

// Specific skeleton components
export const SkeletonText = () => <Skeleton className="h-4 w-full" />;
export const SkeletonImage = () => <Skeleton className="h-48 w-full" />;
export const SkeletonCard = () => (
  <div className="space-y-4">
    <Skeleton className="h-48 w-full" />
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-4 w-1/2" />
  </div>
);

interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg';
}

export const Spinner = ({ size = 'md', className, ...props }: SpinnerProps) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-7 w-7',
    lg: 'h-10 w-10',
  };

  return (
    <div
      className={clsx(
        'inline-block animate-spin rounded-full border-2 border-current border-t-transparent',
        sizeClasses[size],
        className
      )}
      {...props}
    />
  );
};

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'success' | 'danger' | 'warning' | 'info';
  title?: string;
  closeable?: boolean;
  onClose?: () => void;
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      className,
      variant = 'info',
      title,
      closeable = false,
      onClose,
      children,
      ...props
    },
    ref
  ) => {
    const [isVisible, setIsVisible] = React.useState(true);

    const variantClasses = {
      success: 'bg-green-50 border-green-200 text-green-800',
      danger: 'bg-red-50 border-red-200 text-red-800',
      warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
      info: 'bg-blue-50 border-blue-200 text-blue-800',
    };

    const handleClose = () => {
      setIsVisible(false);
      onClose?.();
    };

    if (!isVisible) return null;

    return (
      <div
        ref={ref}
        className={clsx(
          'rounded-lg border p-4',
          variantClasses[variant],
          className
        )}
        {...props}
      >
        {title && <h3 className="mb-2 font-semibold">{title}</h3>}
        <div className="text-sm">{children}</div>
        {closeable && (
          <button
            onClick={handleClose}
            className="mt-2 text-sm font-medium hover:underline"
          >
            Dismiss
          </button>
        )}
      </div>
    );
  }
);

Alert.displayName = 'Alert';

interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  onRemove?: () => void;
}

export const Tag = React.forwardRef<HTMLSpanElement, TagProps>(
  ({ className, onRemove, children, ...props }, ref) => (
    <span
      ref={ref}
      className={clsx(
        'inline-flex items-center gap-2 rounded-full bg-primary-100 px-3 py-1 text-sm text-primary-800',
        className
      )}
      {...props}
    >
      {children}
      {onRemove && (
        <button
          onClick={onRemove}
          className="font-semibold hover:text-primary-900"
          aria-label="Remove tag"
        >
          ×
        </button>
      )}
    </span>
  )
);

Tag.displayName = 'Tag';

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  showLabel?: boolean;
}

export const Progress = ({
  className,
  value,
  max = 100,
  showLabel = false,
  ...props
}: ProgressProps) => {
  const percentage = (value / max) * 100;

  return (
    <div className={clsx('w-full', className)} {...props}>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className="h-full bg-primary-600 transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <p className="mt-2 text-sm font-medium text-gray-600">
          {Math.round(percentage)}%
        </p>
      )}
    </div>
  );
};

export const Divider = ({ className, ...props }: React.HTMLAttributes<HTMLHRElement>) => (
  <hr className={clsx('border-gray-200', className)} {...props} />
);

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState = ({
  className,
  icon,
  title,
  description,
  action,
  ...props
}: EmptyStateProps) => (
  <div className={clsx('text-center py-12', className)} {...props}>
    {icon && <div className="mb-4 flex justify-center text-4xl text-gray-400">{icon}</div>}
    <h3 className="mb-2 text-lg font-semibold text-gray-900">{title}</h3>
    {description && <p className="mb-6 text-gray-600">{description}</p>}
    {action && <div className="flex justify-center">{action}</div>}
  </div>
);
