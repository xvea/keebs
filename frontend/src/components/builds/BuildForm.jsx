import { motion } from 'motion/react'
import { useEffect, useState } from 'react'

const INITIAL_FORM_STATE = {
  buildName: '',
  baseKit: '',
  layoutSize: '65%',
  mountingStyle: 'Gasket Mount',
  switchModel: '',
  switchType: 'Linear',
  keycapSet: '',
  soundProfile: 'Thocky',
  estimatedCost: '',
  isPublic: false,
}

export default function BuildForm({ onAddBuild, initialData = null, switchInventory = [], keycapInventory = [] }) {
  const [formData, setFormData] = useState(INITIAL_FORM_STATE)
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (initialData) {
      setFormData({
        buildName: initialData.buildName ?? '',
        baseKit: initialData.baseKit ?? '',
        layoutSize: initialData.layoutSize ?? '65%',
        mountingStyle: initialData.mountingStyle ?? 'Gasket Mount',
        switchModel: initialData.switchModel ?? '',
        switchType: initialData.switchType ?? 'Linear',
        keycapSet: initialData.keycapSet ?? '',
        soundProfile: initialData.soundProfile ?? 'Thocky',
        estimatedCost: initialData.estimatedCost ?? '',
        isPublic: Boolean(initialData.isPublic),
      })
    } else {
      setFormData(INITIAL_FORM_STATE)
    }
    setErrorMessage('')
  }, [initialData])

  const handleInputChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    if (errorMessage) setErrorMessage('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (
      !formData.buildName.trim() ||
      !formData.baseKit.trim() ||
      !formData.switchModel.trim() ||
      !formData.keycapSet.trim() ||
      !formData.estimatedCost
    ) {
      setErrorMessage('Please complete all technical specification fields.')
      return
    }

    const newBuildItem = {
      buildName: formData.buildName.trim(),
      baseKit: formData.baseKit.trim(),
      layoutSize: formData.layoutSize,
      mountingStyle: formData.mountingStyle,
      switchModel: formData.switchModel.trim(),
      switchType: formData.switchType,
      keycapSet: formData.keycapSet.trim(),
      soundProfile: formData.soundProfile,
      estimatedCost: Number(formData.estimatedCost),
      isPublic: Boolean(formData.isPublic),
    }

    try {
      setIsSubmitting(true)
      await onAddBuild(newBuildItem)
      setFormData(INITIAL_FORM_STATE)
    } catch (error) {
      setErrorMessage(error.message || 'Failed to save keyboard build.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputBaseClass =
    'w-full rounded-xs border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 transition-colors hover:border-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25'
  const labelBaseClass = 'font-mono-tech mb-1.5 block text-[11px] font-medium tracking-wider text-muted-foreground uppercase'

  return (
    <section aria-labelledby="build-form-title" className="p-6 sm:p-8">
      <div className="mb-6 border-b border-border pb-5 pr-12">
        <h2 id="build-form-title" className="text-xl font-semibold tracking-tight text-foreground">
          {initialData ? 'Edit build' : 'Add a build'}
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Note the kit, switches and keycaps that make it yours. Every field is needed.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="buildName" className={labelBaseClass}>
            Build name
          </label>
          <input
            id="buildName"
            name="buildName"
            type="text"
            value={formData.buildName}
            onChange={handleInputChange}
            placeholder="e.g. Obsidian Nocturne 65"
            className={inputBaseClass}
          />
        </div>

        <div>
          <label htmlFor="baseKit" className={labelBaseClass}>
            Base kit
          </label>
          <input
            id="baseKit"
            name="baseKit"
            type="text"
            value={formData.baseKit}
            onChange={handleInputChange}
            placeholder="e.g. Mode Envoy / Neo65"
            className={inputBaseClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
          <div>
            <label htmlFor="layoutSize" className={labelBaseClass}>
              Layout size
            </label>
            <select
              id="layoutSize"
              name="layoutSize"
              value={formData.layoutSize}
              onChange={handleInputChange}
              className={`${inputBaseClass} cursor-pointer`}
            >
              <option value="60%">60% Compact</option>
              <option value="65%">65% Standard</option>
              <option value="75%">75% Exploded</option>
              <option value="TKL">80% TKL</option>
              <option value="Alice">Arisu / Alice</option>
            </select>
          </div>

          <div>
            <label htmlFor="mountingStyle" className={labelBaseClass}>
              Mounting
            </label>
            <select
              id="mountingStyle"
              name="mountingStyle"
              value={formData.mountingStyle}
              onChange={handleInputChange}
              className={`${inputBaseClass} cursor-pointer`}
            >
              <option value="Gasket Mount">Gasket Mount</option>
              <option value="Top Mount">Top Mount</option>
              <option value="Lattice Block">Lattice Block</option>
              <option value="O-Ring Burger">O-Ring Mount</option>
              <option value="Tray Mount">Tray Mount</option>
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor="switchModel" className={labelBaseClass}>
              Switch model
            </label>
            {switchInventory.length > 0 && (
              <select
                aria-label="Quick-fill from switch stash"
                value=""
                onChange={(e) => {
                  const picked = switchInventory.find((s) => s.id === e.target.value)
                  if (picked) {
                    setFormData((prev) => ({
                      ...prev,
                      switchModel: picked.name,
                      switchType: picked.type,
                    }))
                  }
                }}
                className="font-mono-tech mb-1.5 rounded-xs border border-border bg-surface px-2 py-0.5 text-[10px] text-muted-foreground hover:text-foreground"
              >
                <option value="">From stash...</option>
                {switchInventory.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.type})
                  </option>
                ))}
              </select>
            )}
          </div>
          <input
            id="switchModel"
            name="switchModel"
            type="text"
            value={formData.switchModel}
            onChange={handleInputChange}
            placeholder="e.g. Gateron Oil King (Lubed 205g0)"
            className={inputBaseClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
          <div>
            <label htmlFor="switchType" className={labelBaseClass}>
              Switch type
            </label>
            <select
              id="switchType"
              name="switchType"
              value={formData.switchType}
              onChange={handleInputChange}
              className={`${inputBaseClass} cursor-pointer`}
            >
              <option value="Linear">Linear</option>
              <option value="Tactile">Tactile</option>
              <option value="Clicky">Clicky</option>
            </select>
          </div>

          <div>
            <label htmlFor="soundProfile" className={labelBaseClass}>
              Sound profile
            </label>
            <select
              id="soundProfile"
              name="soundProfile"
              value={formData.soundProfile}
              onChange={handleInputChange}
              className={`${inputBaseClass} cursor-pointer`}
            >
              <option value="Thocky">Deep Thock</option>
              <option value="Clacky">Bright Clack</option>
              <option value="Creamy">Marbly / Creamy</option>
              <option value="Silent">Muted / Silent</option>
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor="keycapSet" className={labelBaseClass}>
              Keycap set
            </label>
            {keycapInventory.length > 0 && (
              <select
                aria-label="Quick-fill from keycap vault"
                value=""
                onChange={(e) => {
                  const picked = keycapInventory.find((k) => k.id === e.target.value)
                  if (picked) {
                    setFormData((prev) => ({
                      ...prev,
                      keycapSet: picked.name,
                    }))
                  }
                }}
                className="font-mono-tech mb-1.5 rounded-xs border border-border bg-surface px-2 py-0.5 text-[10px] text-muted-foreground hover:text-foreground"
              >
                <option value="">From vault...</option>
                {keycapInventory.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name}
                  </option>
                ))}
              </select>
            )}
          </div>
          <input
            id="keycapSet"
            name="keycapSet"
            type="text"
            value={formData.keycapSet}
            onChange={handleInputChange}
            placeholder="e.g. GMK WoB ABS Double-Shot"
            className={inputBaseClass}
          />
        </div>

        <div>
          <label htmlFor="estimatedCost" className={labelBaseClass}>
            Estimated cost <span className="font-normal text-muted-foreground">(IDR)</span>
          </label>
          <input
            id="estimatedCost"
            name="estimatedCost"
            type="number"
            min="0"
            step="50000"
            value={formData.estimatedCost}
            onChange={handleInputChange}
            placeholder="e.g. 3250000"
            className={`${inputBaseClass} tabular-nums`}
          />
        </div>

        <div className="rounded-xs border border-border bg-surface p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-mono-tech text-[11px] font-medium tracking-wider text-foreground uppercase">
                Visibility
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {formData.isPublic
                  ? 'Public — visible in the Community showcase for others to browse and clone.'
                  : 'Private — only visible in your personal builds vault.'}
              </p>
            </div>
            <div className="inline-flex shrink-0 divide-x divide-border rounded-xs border border-border bg-background">
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, isPublic: false }))}
                className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                  !formData.isPublic
                    ? 'bg-surface-hover text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Private
              </button>
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, isPublic: true }))}
                className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                  formData.isPublic
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Public
              </button>
            </div>
          </div>
        </div>

        {errorMessage && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {errorMessage}
          </p>
        )}

        <div className="flex flex-col-reverse gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">New builds appear first in your collection.</p>
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-10 w-full items-center justify-center rounded-xs bg-accent px-6 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:w-auto"
          >
            {isSubmitting ? 'Saving...' : initialData ? 'Save changes' : 'Tambah'}
          </motion.button>
        </div>
      </form>
    </section>
  )
}
