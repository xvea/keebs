import BuildDialog from '../builds/BuildDialog'
import { motion } from 'motion/react'

const inputClass =
  'w-full rounded-xs border border-input bg-background px-3.5 py-2 text-sm text-foreground transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25'
const labelClass = 'font-mono-tech mb-1.5 block text-[11px] font-medium tracking-wider text-muted-foreground uppercase'

export default function SwitchDialog({ open, onClose, editing, form, setForm, error, isSubmitting, onSubmit }) {
  return (
    <BuildDialog open={open} onClose={onClose} labelledBy="switch-form-title">
      <section className="p-6 sm:p-8">
        <div className="mb-6 border-b border-border pb-4 pr-10">
          <h2 id="switch-form-title" className="text-xl font-semibold text-foreground">
            {editing ? 'Edit switch' : 'Add switch'}
          </h2>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sw-name" className={labelClass}>Name</label>
              <input id="sw-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Gateron Oil King" className={inputClass} />
            </div>
            <div>
              <label htmlFor="sw-mfg" className={labelClass}>Manufacturer</label>
              <input id="sw-mfg" value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} placeholder="e.g. Gateron" className={inputClass} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="sw-type" className={labelClass}>Type</label>
              <select id="sw-type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={inputClass}>
                <option value="Linear">Linear</option>
                <option value="Tactile">Tactile</option>
                <option value="Clicky">Clicky</option>
              </select>
            </div>
            <div>
              <label htmlFor="sw-weight" className={labelClass}>Spring (g)</label>
              <input id="sw-weight" type="number" min="1" value={form.springWeight} onChange={(e) => setForm({ ...form, springWeight: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label htmlFor="sw-qty" className={labelClass}>Quantity</label>
              <input id="sw-qty" type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className={inputClass} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sw-price" className={labelClass}>Price (IDR)</label>
              <input id="sw-price" type="number" min="0" step="10000" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="650000" className={inputClass} />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                <input type="checkbox" checked={form.isLubed} onChange={(e) => setForm({ ...form, isLubed: e.target.checked })} className="size-4 accent-accent" />
                Hand-lubed / Filmed
              </label>
            </div>
          </div>
          {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
          <div className="flex justify-end border-t border-border pt-5">
            <motion.button whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }} type="submit" disabled={isSubmitting} className="inline-flex h-10 items-center rounded-xs bg-accent px-6 text-sm font-semibold text-accent-foreground hover:opacity-90">
              {isSubmitting ? 'Saving...' : editing ? 'Save changes' : 'Add switch'}
            </motion.button>
          </div>
        </form>
      </section>
    </BuildDialog>
  )
}
