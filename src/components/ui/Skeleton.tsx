import { HTMLAttributes } from 'react';

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
}

export function Skeleton({
  variant = 'rectangular',
  width,
  height,
  className = '',
  ...props
}: SkeletonProps) {
  const baseClasses = 'animate-pulse bg-slate-200';

  const variantClasses = {
    text: 'rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  };

  const style = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
  };

  return (
    <div
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      style={style}
      aria-hidden="true"
      {...props}
    />
  );
}

// Pre-built skeleton components for common patterns
export function SkeletonCard() {
  return (
    <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton variant="circular" width={40} height={40} />
        <div className="flex-1 space-y-2">
          <Skeleton height={16} width="60%" />
          <Skeleton height={12} width="40%" />
        </div>
      </div>
      <Skeleton height={12} />
      <Skeleton height={12} width="80%" />
    </div>
  );
}

export function SkeletonStats() {
  return (
    <div className="p-4 bg-white rounded-xl border border-slate-200 text-center space-y-2">
      <Skeleton variant="circular" width={40} height={40} className="mx-auto" />
      <Skeleton height={24} width="50%" className="mx-auto" />
      <Skeleton height={12} width="70%" className="mx-auto" />
    </div>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
          <Skeleton variant="circular" width={8} height={8} />
          <div className="flex-1 space-y-1">
            <Skeleton height={14} width="70%" />
            <Skeleton height={10} width="40%" />
          </div>
          <Skeleton height={20} width={60} className="rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
          <Skeleton width={100} height={14} />
          <Skeleton width={150} height={14} />
          <Skeleton width={80} height={14} />
          <Skeleton width={60} height={24} className="rounded-full ml-auto" />
        </div>
      ))}
    </div>
  );
}
