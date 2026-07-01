import React from 'react';
import { Spinner } from './Spinner.tsx';

interface LoadingStateProps {
  label?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  label = 'Loading details...',
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center h-64">
      <Spinner size="lg" variant="primary" className="mb-4" />
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400 animate-pulse">
        {label}
      </p>
    </div>
  );
};

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'rect' | 'circle';
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'rect',
  className,
  ...props
}) => {
  const baseClasses = 'animate-pulse bg-gray-200 dark:bg-surface-800';
  
  const variants = {
    text: 'h-4 w-full rounded',
    rect: 'h-24 w-full rounded-2xl',
    circle: 'h-12 w-12 rounded-full',
  };

  return (
    <div
      className={`${baseClasses} ${variants[variant]} ${className}`}
      {...props}
    />
  );
};
