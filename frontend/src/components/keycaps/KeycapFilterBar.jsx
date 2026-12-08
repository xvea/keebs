const PROFILES = ['All', 'Cherry', 'OEM', 'SA', 'MT3', 'XDA']

export default function KeycapFilterBar({ filterProfile, onFilterChange, count }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-3.5 sm:px-8">
      <div className="flex flex-wrap items-center gap-1.5">
        {PROFILES.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onFilterChange(p)}
            className={`rounded-xs border px-3 py-1 text-xs font-medium transition-colors ${
              filterProfile === p
                ? 'border-accent bg-accent text-accent-foreground'
                : 'border-border bg-surface text-muted-foreground hover:bg-surface-hover hover:text-foreground'
            }`}
          >
            {p}
          </button>
        ))}
      </div>
      <p className="font-mono-tech text-xs text-muted-foreground tabular-nums">
        {count} {count === 1 ? 'set' : 'sets'}
      </p>
    </div>
  )
}
