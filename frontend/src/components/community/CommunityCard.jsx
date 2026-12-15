import { motion } from 'motion/react'
import LayoutSketch from '../LayoutSketch'

const formatIDR = (val) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
    Number(val) || 0
  )

export default function CommunityCard({ item, onLike, onClone, onPreview3D }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25 }}
      className="group grid gap-6 px-5 py-8 transition-colors hover:bg-surface/40 sm:px-8 md:grid-cols-12 md:gap-10"
    >
      <figure className="md:col-span-5 lg:col-span-4">
        <button
          type="button"
          onClick={() => onPreview3D?.(item)}
          aria-label={`Open 3D exploded view for ${item.buildName}`}
          className="relative block w-full cursor-pointer rounded-xs border border-border bg-surface px-6 py-8 text-left transition-colors group-hover:border-muted-foreground/40 group-hover:bg-surface-hover sm:px-8"
        >
          <span className="font-mono-tech pointer-events-none absolute top-2.5 right-2.5 rounded-xs border border-border bg-background/90 px-2 py-0.5 text-[10px] tracking-wider text-muted-foreground uppercase opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            3D Exploded View
          </span>
          <LayoutSketch layoutSize={item.layoutSize} className="h-auto w-full" />
        </button>
        <figcaption className="font-mono-tech mt-2.5 flex items-baseline justify-between text-[11px] text-muted-foreground">
          <span>@{item.author}</span>
          <span>{item.layoutSize}</span>
        </figcaption>
      </figure>

      <div className="min-w-0 md:col-span-7 lg:col-span-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h3 className="text-2xl font-semibold tracking-tight text-foreground">{item.buildName}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{item.baseKit}</p>
          </div>
          <p className="font-mono-tech text-lg font-semibold text-foreground tabular-nums">
            {formatIDR(item.estimatedCost)}
          </p>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-5 sm:grid-cols-4">
          <div>
            <dt className="font-mono-tech text-[10px] tracking-wider text-muted-foreground uppercase">Switches</dt>
            <dd className="mt-1 text-sm font-medium text-foreground">{item.switchModel}</dd>
          </div>
          <div>
            <dt className="font-mono-tech text-[10px] tracking-wider text-muted-foreground uppercase">Keycaps</dt>
            <dd className="mt-1 text-sm font-medium text-foreground">{item.keycapSet}</dd>
          </div>
          <div>
            <dt className="font-mono-tech text-[10px] tracking-wider text-muted-foreground uppercase">Mounting</dt>
            <dd className="mt-1 text-sm font-medium text-foreground">{item.mounting}</dd>
          </div>
          <div>
            <dt className="font-mono-tech text-[10px] tracking-wider text-muted-foreground uppercase">Sound</dt>
            <dd className="mt-1 text-sm font-medium text-foreground">{item.soundProfile}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onLike(item.id)}
            className="inline-flex items-center gap-1.5 rounded-xs border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent/50 hover:bg-surface-hover"
          >
            <span className="text-accent">♥</span>
            <span className="font-mono-tech tabular-nums">{item.likes}</span>
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onClone(item)}
            className="rounded-xs border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface-hover"
          >
            Clone to My Builds
          </motion.button>
        </div>
      </div>
    </motion.article>
  )
}
