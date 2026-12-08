import { motion } from 'motion/react'

const formatIDR = (val) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
    Number(val) || 0
  )

export default function KeycapCard({ item, indexNumber, onEdit, onDelete }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25 }}
      className="grid items-center gap-4 px-5 py-6 transition-colors hover:bg-surface/40 sm:px-8 md:grid-cols-12"
    >
      <div className="md:col-span-4">
        <p className="font-mono-tech text-[11px] text-muted-foreground">
          No. {String(indexNumber).padStart(2, '0')} · {item.isMounted ? 'Mounted' : 'Stored'}
        </p>
        <h3 className="mt-1 text-lg font-semibold tracking-tight text-foreground">{item.name}</h3>
        {item.notes && <p className="mt-1 text-xs text-muted-foreground">{item.notes}</p>}
      </div>

      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:col-span-6">
        <div>
          <dt className="font-mono-tech text-[10px] tracking-wider text-muted-foreground uppercase">Profile</dt>
          <dd className="mt-0.5 text-sm font-medium text-foreground">{item.profile}</dd>
        </div>
        <div>
          <dt className="font-mono-tech text-[10px] tracking-wider text-muted-foreground uppercase">Material</dt>
          <dd className="mt-0.5 text-sm font-medium text-foreground">{item.material}</dd>
        </div>
        <div>
          <dt className="font-mono-tech text-[10px] tracking-wider text-muted-foreground uppercase">Kitting</dt>
          <dd className="mt-0.5 text-sm font-medium text-foreground">{item.kitting}</dd>
        </div>
        <div>
          <dt className="font-mono-tech text-[10px] tracking-wider text-muted-foreground uppercase">Price</dt>
          <dd className="font-mono-tech mt-0.5 text-sm font-medium text-foreground tabular-nums">
            {formatIDR(item.price)}
          </dd>
        </div>
      </dl>

      <div className="flex items-center gap-2 md:col-span-2 md:justify-end">
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onEdit(item)}
          className="rounded-xs border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface-hover"
        >
          Edit
        </motion.button>
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onDelete(item.id)}
          className="rounded-xs border border-border px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10"
        >
          Delete
        </motion.button>
      </div>
    </motion.article>
  )
}
