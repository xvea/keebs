import BuildDialog from '../builds/BuildDialog'
import { motion } from 'motion/react'

const inputClass =
  'w-full rounded-xs border border-input bg-background px-3.5 py-2 text-sm text-foreground transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25'
const labelClass = 'font-mono-tech mb-1.5 block text-[11px] font-medium tracking-wider text-muted-foreground uppercase'

export default function KeycapDialog({ open, onClose, editing, form, setForm, error, isSubmitting, onSubmit }) {
  return (
    <BuildDialog open={open} onClose={onClose} labelledBy="keycap-form-title">
      <section className="p-6 sm:p-8">
        <div className="mb-6 border-b border-border pb-4 pr-10">
          <h2 id="keycap-form-title" className="text-xl font-semibold text-foreground">
            {editing ? 'Edit keycap set' : 'Add keycap set'}
          </h2>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="kc-name" className={labelClass}>Set name</label>
            <input id="kc-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. GMK White-on-Black" className={inputClass} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="kc-profile" className={labelClass}>Profile</label>
              <select id="kc-profile" value={form.profile} onChange={(e) => setForm({ ...form, profile: e.target.value })} className={inputClass}>
                {['Cherry', 'OEM', 'SA', 'MT3', 'XDA'].map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="kc-material" className={labelClass}>Material</label>
              <select id="kc-material" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} className={inputClass}>
                {['ABS Double-Shot', 'PBT Double-Shot', 'PBT Dye-Sub'].map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="kc-kitting" className={labelClass}>Kitting</label>
              <input id="kc-kitting" value={form.kitting} onChange={(e) => setForm({ ...form, kitting: e.target.value })} placeholder="e.g. Base Kit + Spacebars" className={inputClass} />
            </div>
            <div>
              <label htmlFor="kc-price" className={labelClass}>Price (IDR)</label>
              <input id="kc-price" type="number" min="0" step="10000" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="1850000" className={inputClass} />
            </div>
          </div>
          <div>
            <label htmlFor="kc-notes" className={labelClass}>Notes (optional)</label>
            <input id="kc-notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="e.g. Mounted on Mode Envoy" className={inputClass} />
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
            <input type="checkbox" checked={form.isMounted} onChange={(e) => setForm({ ...form, isMounted: e.target.checked })} className="size-4 accent-accent" />
            Currently mounted on a board
          </label>
          {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
          <div className="flex justify-end border-t border-border pt-5">
            <motion.button whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }} type="submit" disabled={isSubmitting} className="inline-flex h-10 items-center rounded-xs bg-accent px-6 text-sm font-semibold text-accent-foreground hover:opacity-90">
              {isSubmitting ? 'Saving...' : editing ? 'Save changes' : 'Add keycap'}
            </motion.button>
          </div>
        </form>
      </section>
    </BuildDialog>
  )
}
