const SOUNDS = ['All', 'Thocky', 'Creamy', 'Clacky', 'Silent']

export default function CommunityFilterBar({ soundFilter, onFilterChange, count, toast }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-3.5 sm:px-8">
      <div className="flex flex-wrap items-center gap-1.5">
        {SOUNDS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onFilterChange(s)}
            className={`rounded-xs border px-3 py-1 text-xs font-medium transition-colors ${
              soundFilter === s
                ? 'border-accent bg-accent text-accent-foreground'
                : 'border-border bg-surface text-muted-foreground hover:bg-surface-hover hover:text-foreground'
            }`}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-4">
        {toast && (
          <span className="font-mono-tech rounded-xs border border-accent/40 bg-accent/10 px-2.5 py-1 text-xs text-accent">
            {toast}
          </span>
        )}
        <p className="font-mono-tech text-xs text-muted-foreground tabular-nums">
          {count} {count === 1 ? 'build' : 'builds'}
        </p>
      </div>
    </div>
  )
}
