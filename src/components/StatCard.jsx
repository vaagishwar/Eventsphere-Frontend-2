import React from 'react';

export default function StatCard({ label, value, subtext, icon: Icon }) {
  return (
    <div className="border border-outline rounded-2xl p-6 bg-panel shadow-sm flex-1 min-w-[200px] flex items-center justify-between transition-all hover:border-zinc-400 dark:hover:border-zinc-600">
      <div>
        <p className="text-xs sm:text-sm font-medium text-muted mb-1">
          {label}
        </p>
        <p className="text-3xl font-bold tracking-tight text-ink font-montserrat">
          {value}
        </p>
        {subtext && (
          <p className="text-xs text-subtle dark:text-muted mt-1">{subtext}</p>
        )}
      </div>
      {Icon && (
        <div className="p-3 bg-panel-muted rounded-xl text-muted dark:text-muted">
          <Icon className="w-6 h-6" />
        </div>
      )}
    </div>
  );
}
