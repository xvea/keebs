import BuildDialog from '../builds/BuildDialog'
import { motion } from 'motion/react'

const inputClass =
  'w-full rounded-xs border border-input bg-background px-3.5 py-2 text-sm text-foreground transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25'
const labelClass = 'font-mono-tech mb-1.5 block text-[11px] font-medium tracking-wider text-muted-foreground uppercase'

export default function CommunityDialog({ open, onClose, form, setForm, error, isSubmitting, onSubmit }) {
  return (
    <BuildDialog open={open} onClose={onClose} labelledBy="community-form-title">
      <section className="p-6 sm:p-8">
        <div className="mb-6 border-b border-border pb-4 pr-10">
          <h2 id="community-form-title" className="text-xl font-semibold text-foreground">Share a build</h2>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cm-name" className={labelClass}>Build name</label>
              <input id="cm-name" value={form.buildName} onChange={(e) => setForm({ ...form, buildName: e.target.value })} placeholder="e.g. Kohaku Burgundy" className={inputClass} />
            </div>
            <div>
              <label htmlFor="cm-author" className={labelClass}>Author handle</label>
              <input id="cm-author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} placeholder="e.g. raihan.keebs" className={inputClass} />
            </div>
          </div>
          <div>
            <label htmlFor="cm-kit" className={labelClass}>Base kit</label>
            <input id="cm-kit" value={form.baseKit} onChange={(e) => setForm({ ...form, baseKit: e.target.value })} placeholder="e.g. SingaKBD Kohaku R2" className={inputClass} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="cm-layout" className={labelClass}>Layout</label>
              <select id="cm-layout" value={form.layoutSize} onChange={(e) => setForm({ ...form, layoutSize: e.target.value })} className={inputClass}>
                {['60%', '65%', '75%', 'TKL', 'Full-size'].map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="cm-mount" className={labelClass}>Mounting</label>
              <input id="cm-mount" value={form.mounting} onChange={(e) => setForm({ ...form, mounting: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label htmlFor="cm-sound" className={labelClass}>Sound</label>
              <select id="cm-sound" value={form.soundProfile} onChange={(e) => setForm({ ...form, soundProfile: e.target.value })} className={inputClass}>
                {['Thocky', 'Creamy', 'Clacky', 'Silent'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cm-sw" className={labelClass}>Switch model</label>
              <input id="cm-sw" value={form.switchModel} onChange={(e) => setForm({ ...form, switchModel: e.target.value })} placeholder="e.g. Cherry MX Black" className={inputClass} />
            </div>
            <div>
              <label htmlFor="cm-kc" className={labelClass}>Keycap set</label>
              <input id="cm-kc" value={form.keycapSet} onChange={(e) => setForm({ ...form, keycapSet: e.target.value })} placeholder="e.g. GMK Redacted" className={inputClass} />
            </div>
          </div>
          <div>
            <label htmlFor="cm-cost" className={labelClass}>Estimated cost (IDR)</label>
            <input id="cm-cost" type="number" min="0" step="50000" value={form.estimatedCost} onChange={(e) => setForm({ ...form, estimatedCost: e.target.value })} placeholder="4500000" className={inputClass} />
          </div>
          {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
          <div className="flex justify-end border-t border-border pt-5">
            <motion.button whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }} type="submit" disabled={isSubmitting} className="inline-flex h-10 items-center rounded-xs bg-accent px-6 text-sm font-semibold text-accent-foreground hover:opacity-90">
              {isSubmitting ? 'Sharing...' : 'Share build'}
            </motion.button>
          </div>
        </form>
      </section>
    </BuildDialog>
  )
}
