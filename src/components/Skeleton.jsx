import React from 'react';

export function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse bg-zinc-200 dark:bg-panel-muted rounded ${className}`}
    />
  );
}

export function EventCardSkeleton() {
  return (
    <div className="border border-outline rounded-xl overflow-hidden bg-panel shadow-sm flex flex-col h-[320px] w-full max-w-[272px]">
      <Skeleton className="h-[127px] w-full rounded-none" />
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <Skeleton className="h-5 w-3/4 mb-2" />
          <Skeleton className="h-4 w-1/2 mb-3" />
          <Skeleton className="h-3 w-4/5 mb-1.5" />
          <Skeleton className="h-3 w-2/3" />
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-outline">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-7 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="border border-outline rounded-2xl p-6 bg-panel shadow-sm flex-1 min-w-[220px]">
      <Skeleton className="h-4 w-28 mb-3" />
      <Skeleton className="h-9 w-20" />
    </div>
  );
}

export function TableRowSkeleton() {
  return (
    <tr className="border-b border-outline">
      <td className="p-4">
        <Skeleton className="h-4 w-36 mb-1" />
        <Skeleton className="h-3 w-20" />
      </td>
      <td className="p-4">
        <Skeleton className="h-4 w-28" />
      </td>
      <td className="p-4">
        <Skeleton className="h-4 w-24" />
      </td>
      <td className="p-4 text-right">
        <Skeleton className="h-6 w-16 ml-auto rounded" />
      </td>
    </tr>
  );
}

export function EventDetailSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Skeleton className="h-[360px] w-full rounded-3xl mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-24 w-full" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
