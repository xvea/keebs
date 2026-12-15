import LayoutSketch from '../LayoutSketch'
import { motion } from 'motion/react'

export default function BuildCard({
  indexNumber,
  buildName,
  baseKit,
  layoutSize,
  mountingStyle,
  switchModel,
  switchType,
  keycapSet,
  soundProfile,
  estimatedCost,
  isPublic = false,
  onToggleVisibility,
  onPreview3D,
  onEdit,
  onDelete,
}) {
  const formattedPrice = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(estimatedCost) || 0)

  const details = [
    { label: 'Switches', value: switchModel, note: `${switchType} switch` },
    { label: 'Keycaps', value: keycapSet },
    { label: 'Mounting', value: mountingStyle },
    { label: 'Sound profile', value: soundProfile },
  ]

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="group grid gap-6 px-5 py-8 transition-colors duration-200 hover:bg-surface/40 sm:px-8 md:grid-cols-12 md:gap-10 lg:py-10"
    >
      {/* Illustrative layout sketch — click to open 3D exploded view */}
      <figure className="md:col-span-5 lg:col-span-4">
        <button
          type="button"
          onClick={onPreview3D}
          aria-label={`Open 3D exploded view for ${buildName}`}
          className="relative block w-full cursor-pointer rounded-xs border border-border bg-surface px-6 py-8 text-left transition-colors duration-200 group-hover:border-muted-foreground/40 group-hover:bg-surface-hover sm:px-8"
        >
          <span className="font-mono-tech pointer-events-none absolute top-2.5 right-2.5 rounded-xs border border-border bg-background/90 px-2 py-0.5 text-[10px] tracking-wider text-muted-foreground uppercase opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            3D Exploded View
          </span>
          <LayoutSketch
            layoutSize={layoutSize}
            className="h-auto w-full transition-transform duration-300 ease-out group-hover:-translate-y-0.5"
          />
        </button>
        <figcaption className="font-mono-tech mt-2.5 flex items-baseline justify-between text-[11px] text-muted-foreground">
          <span>
            <span className="font-medium text-foreground">{layoutSize}</span> layout
          </span>
          <span>Schematic</span>
        </figcaption>
      </figure>

      <div className="min-w-0 md:col-span-7 lg:col-span-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-mono-tech text-xs text-muted-foreground">
                No. {String(indexNumber).padStart(2, '0')}
              </p>
              <span
                className={`font-mono-tech rounded-xs border px-2 py-0.5 text-[10px] tracking-wider uppercase ${
                  isPublic
                    ? 'border-accent/50 bg-accent/10 text-accent'
                    : 'border-border bg-surface text-muted-foreground'
                }`}
              >
                {isPublic ? 'Public' : 'Private'}
              </span>
            </div>
            <h3 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-balance text-foreground sm:text-[1.85rem] sm:leading-tight">
              {buildName}
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{baseKit}</p>
          </div>

          <p className="shrink-0 lg:pt-5 lg:text-right">
            <span className="font-mono-tech block text-[11px] tracking-wider text-muted-foreground uppercase">
              Estimated value
            </span>
            <span className="font-mono-tech mt-1 block text-lg font-semibold text-foreground tabular-nums">
              {formattedPrice}
            </span>
          </p>
        </div>

        <dl className="mt-7 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-border pt-5 sm:grid-cols-2 xl:grid-cols-4">
          {details.map((detail) => (
            <div key={detail.label} className="min-w-0">
              <dt className="font-mono-tech text-[11px] tracking-wider text-muted-foreground uppercase">
                {detail.label}
              </dt>
              <dd className="mt-1 text-sm leading-snug font-medium break-words text-foreground">{detail.value}</dd>
              {detail.note && <dd className="mt-0.5 text-xs text-muted-foreground">{detail.note}</dd>}
            </div>
          ))}
        </dl>

        {(onEdit || onDelete || onToggleVisibility) && (
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {onToggleVisibility && (
              <motion.button
                type="button"
                onClick={onToggleVisibility}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="rounded-xs border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:bg-surface-hover"
              >
                {isPublic ? 'Set Private' : 'Publish to Community'}
              </motion.button>
            )}
            {onEdit && (
              <motion.button
                type="button"
                onClick={onEdit}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="rounded-xs border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-muted-foreground/50 hover:bg-surface-hover"
              >
                Edit
              </motion.button>
            )}
            {onDelete && (
              <motion.button
                type="button"
                onClick={onDelete}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="rounded-xs border border-border px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:border-destructive/40 hover:bg-destructive/10"
              >
                Delete
              </motion.button>
            )}
          </div>
        )}
      </div>
    </motion.article>
  )
}
