const TYPES = ['All', 'Linear', 'Tactile', 'Clicky']

export default function SwitchFilterBar({ filterType, onFilterChange, count }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-3.5 sm:px-8">
      <div className="flex flex-wrap items-center gap-1.5">
        {TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onFilterChange(t)}
            className={`rounded-xs border px-3 py-1 text-xs font-medium transition-colors ${
              filterType === t
                ? 'border-accent bg-accent text-accent-foreground'
                : 'border-border bg-surface text-muted-foreground hover:bg-surface-hover hover:text-foreground'
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <p className="font-mono-tech text-xs text-muted-foreground tabular-nums">
        {count} {count === 1 ? 'set' : 'sets'}
      </p>
    </div>
  )
}
