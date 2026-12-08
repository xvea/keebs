const formatIDR = (val) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
    Number(val) || 0
  )

export default function CommunitySummary({ builds }) {
  const totalLikes = builds.reduce((sum, b) => sum + (Number(b.likes) || 0), 0)
  const avgCost = builds.length
    ? builds.reduce((sum, b) => sum + (Number(b.estimatedCost) || 0), 0) / builds.length
    : 0

  const layoutCounts = builds.reduce((acc, b) => {
    acc[b.layoutSize] = (acc[b.layoutSize] || 0) + 1
    return acc
  }, {})
  const popularLayout = Object.entries(layoutCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'

  const metrics = [
    { label: 'Shared Builds', value: String(builds.length), sub: 'Community showcase' },
    { label: 'Total Likes', value: String(totalLikes), sub: 'Across all boards' },
    { label: 'Popular Layout', value: popularLayout, sub: 'Most shared form factor' },
    { label: 'Avg. Build Cost', value: formatIDR(avgCost), sub: 'Estimated average' },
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
