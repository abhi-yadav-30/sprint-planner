import React from 'react';
import { clsx } from 'clsx';
import { Loader2 } from 'lucide-react';

interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'white';
}

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  variant = 'primary',
  className,
  ...props
}) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  const variants = {
    primary: 'text-primary-500',
    secondary: 'text-gray-400 dark:text-gray-500',
    white: 'text-white',
  };

  return (
    <div
      className={clsx('flex items-center justify-center', className)}
      role="status"
      {...props}
    >
      <Loader2 className={clsx('animate-spin', sizes[size], variants[variant])} />
      <span className="sr-only">Loading...</span>
    </div>
  );
};
