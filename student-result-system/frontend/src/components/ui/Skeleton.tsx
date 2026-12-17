import React, { HTMLAttributes } from 'react';
import { cn } from '../../utils/helpers';

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string | number;
  height?: string | number;
  lines?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className,
  variant = 'text',
  width,
  height,
  lines = 1,
  ...props
}) => {
  const baseStyles = 'animate-pulse bg-white/10 rounded';

  const variants = {
    text: 'h-4',
    circular: 'rounded-full',
    rectangular: '',
    card: '',
  };

  if (variant === 'card') {
    return (
      <div
        className={cn('rounded-xl border border-white/5 bg-navy-card p-6', className)}
        style={{ width, height }}
        {...props}
      >
        <div className="flex items-center gap-4">
          <div className={cn(baseStyles, variants.circular, 'w-12 h-12')} />
          <div className="space-y-3">
            <div className={cn(baseStyles, variants.text, 'w-3/4 h-6')} />
            <div className={cn(baseStyles, variants.text, 'w-1/2 h-4')} />
          </div>
        </div>
        <div className="mt-6 space-y-3">
          {Array.from({ length: lines }).map((_, i) => (
            <div key={i} className={cn(baseStyles, variants.text, 'h-4')} style={{ width: `${60 + Math.random() * 30}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'circular') {
    const size = width || height || 40;
    return (
      <div
        className={cn(baseStyles, variants[variant])}
        style={{ width: size, height: size }}
        {...props}
      />
    );
  }

  return (
    <div
      className={cn(baseStyles, variants[variant])}
      style={{ width: width || '100%', height: height || (variant === 'text' ? 16 : 100) }}
      {...props}
    />
  );
};

export const SkeletonTable: React.FC<{ columns: number; rows?: number }> = ({
  columns,
  rows = 5,
}) => (
  <div className="overflow-x-auto rounded-xl border border-white/5 bg-navy-card">
    <table className="w-full">
      <thead>
        <tr className="bg-white/5 border-b border-white/10">
          {Array.from({ length: columns }).map((_, i) => (
            <th key={i} className="px-4 py-3">
              <Skeleton variant="text" width="60%" />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <tr key={rowIndex} className="border-b border-white/5">
            {Array.from({ length: columns }).map((_, colIndex) => (
              <td key={colIndex} className="px-4 py-3">
                <Skeleton variant="text" width={`${60 + Math.random() * 30}%`} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const SkeletonCard: React.FC = () => (
  <Skeleton variant="card" lines={3} />
);

export const SkeletonDashboard: React.FC = () => (
  <div className="space-y-6 animate-fade-in">
    <div className="flex items-center justify-between">
      <div>
        <Skeleton variant="text" width="40%" height="32" />
        <Skeleton variant="text" width="60%" height="16" className="mt-2" />
      </div>
      <div className="flex gap-3">
        <Skeleton variant="rectangular" width="120" height="44" />
        <Skeleton variant="rectangular" width="120" height="44" />
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <SkeletonCard />
      <SkeletonCard />
    </div>

    <SkeletonTable columns={6} rows={5} />
  </div>
);