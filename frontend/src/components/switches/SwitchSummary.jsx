const formatIDR = (val) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
    Number(val) || 0
  )

export default function SwitchSummary({ switches }) {
  const totalSwitches = switches.reduce((sum, s) => sum + (Number(s.quantity) || 0), 0)
  const lubedCount = switches.filter((s) => s.isLubed).length
  const stashValue = switches.reduce((sum, s) => sum + (Number(s.price) || 0), 0)

  const metrics = [
    { label: 'Total Sets', value: String(switches.length), sub: 'In stash' },
    { label: 'Total Switches', value: `${totalSwitches}x`, sub: 'Individual units' },
    { label: 'Lubed Count', value: `${lubedCount} / ${switches.length}`, sub: 'Hand-lubed sets' },
    { label: 'Stash Value', value: formatIDR(stashValue), sub: 'Estimated total' },
  ]

  return (
    <dl className="grid grid-cols-2 divide-x divide-y divide-border border-t border-border lg:border-t-0">
      {metrics.map((m) => (
        <div key={m.label} className="flex flex-col justify-between p-5 sm:p-6">
          <dt className="font-mono-tech text-[11px] tracking-wider text-muted-foreground uppercase">{m.label}</dt>
          <div className="mt-4">
            <dd className="font-mono-tech text-lg font-semibold text-foreground tabular-nums sm:text-xl">{m.value}</dd>
            <dd className="mt-1 text-xs text-muted-foreground">{m.sub}</dd>
          </div>
        </div>
      ))}
    </dl>
  )
}
