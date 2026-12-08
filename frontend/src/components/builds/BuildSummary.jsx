import { motion } from 'motion/react'

export default function BuildSummary({ builds }) {
  const totalBuilds = builds.length

  const totalValuation = builds.reduce((sum, item) => sum + (Number(item.estimatedCost) || 0), 0)

  const linearCount = builds.filter((b) => b.switchType === 'Linear').length
  const tactileCount = builds.filter((b) => b.switchType === 'Tactile').length
  const clickyCount = builds.filter((b) => b.switchType === 'Clicky').length

  const formattedCurrency = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(totalValuation)

  const metrics = [
    {
      id: 'builds',
      label: 'Builds',
      value: String(totalBuilds),
      subtext: 'In your collection',
    },
    {
      id: 'value',
      label: 'Estimated value',
      value: formattedCurrency,
      subtext: 'Across every build',
    },
    {
      id: 'switches',
      label: 'Switch mix',
      value: `${linearCount} · ${tactileCount} · ${clickyCount}`,
      subtext: 'Linear, tactile and clicky',
    },
    {
      id: 'mounting',
      label: 'Latest mounting',
      value: totalBuilds > 0 ? builds[0].mountingStyle.replace(' Mount', '') : '—',
      subtext: 'From the most recent build',
    },
  ]

  return (
    <section aria-label="Collection summary" className="h-full">
      <dl className="grid h-full grid-cols-2 divide-x divide-y divide-border">
        {metrics.map((metric, idx) => (
          <motion.div
            key={metric.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.06 * idx, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-between p-5 sm:p-6"
          >
            <dt className="font-mono-tech text-[11px] tracking-wider text-muted-foreground uppercase">{metric.label}</dt>
            <div className="mt-4">
              <dd className="font-mono-tech text-lg font-semibold tracking-tight text-foreground tabular-nums sm:text-xl">
                {metric.value}
              </dd>
              <dd className="mt-1 text-xs text-muted-foreground">{metric.subtext}</dd>
            </div>
          </motion.div>
        ))}
      </dl>
    </section>
  )
}
