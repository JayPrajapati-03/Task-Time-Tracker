export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-cockpit-lg border border-dashed border-cockpit-border bg-cockpit-surface/60 px-6 py-10 text-center">
      {Icon && (
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-cockpit-lg bg-cockpit-raised text-cockpit-muted">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-cockpit-text">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-cockpit-muted">{description}</p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 min-h-[44px] rounded-cockpit bg-accent-violet px-4 py-2 text-sm font-semibold text-white transition-colors duration-cockpit hover:bg-accent-violet-hover sm:min-h-[38px]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
