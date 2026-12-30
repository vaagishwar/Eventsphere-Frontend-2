export default function StatCard({ label, value, subtext, icon: Icon }) {
  return (
    <div className="min-w-0">
      <div className="flex min-h-6 items-center gap-2">
        <p className="text-sm font-medium text-muted">{label}</p>
        {Icon && (
          <span className="order-first hidden shrink-0 text-brand sm:inline-flex">
            <Icon size={20} />
          </span>
        )}
      </div>
      <p className="mt-1.5 text-2xl font-bold tracking-tight break-words tabular-nums sm:text-3xl">{value}</p>
      {subtext && <p className="mt-1 text-xs text-subtle">{subtext}</p>}
    </div>
  );
}
