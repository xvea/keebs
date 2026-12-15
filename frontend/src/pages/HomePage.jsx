import LayoutSketch from '../components/LayoutSketch'
import { useAuth } from '../context/AuthContext'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

const formatIDR = (val) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
    Number(val) || 0
  )

const PILLARS = [
  {
    to: '/builds',
    code: '01 / BUILDS',
    title: 'Personal Builds',
    desc: 'Archive every custom keyboard with its base kit, mounting style, switches, keycaps, sound profile, and valuation.',
  },
  {
    to: '/switches',
    code: '02 / SWITCHES',
    title: 'Switch Stash',
    desc: 'Track linear, tactile, and clicky switch packs—spring weights, lube status, unit counts, and stash value.',
  },
  {
    to: '/keycaps',
    code: '03 / KEYCAPS',
    title: 'Keycap Vault',
    desc: 'Catalog Cherry, OEM, SA, MT3, and XDA sets by material, kitting, and whether they are mounted or stored.',
  },
  {
    to: '/community',
    code: '04 / COMMUNITY',
    title: 'Community Showcase',
    desc: 'Explore builds shared by fellow enthusiasts, upvote favorites, or clone any configuration into your own archive.',
  },
]

export default function HomePage() {
  const { isAuthenticated, authFetch } = useAuth()
  const [stats, setStats] = useState({
    buildsCount: 0,
    switchesCount: 0,
    keycapsCount: 0,
    communityCount: 0,
    totalValue: 0,
  })

  useEffect(() => {
    const loadOverview = async () => {
      try {
        if (!isAuthenticated) {
          const cRes = await fetch('http://localhost:3001/community')
          const community = cRes.ok ? await cRes.json() : []
          setStats({
            buildsCount: 0,
            switchesCount: 0,
            keycapsCount: 0,
            communityCount: community.length,
            totalValue: 0,
          })
          return
        }

        const [bRes, sRes, kRes, cRes] = await Promise.all([
          authFetch('http://localhost:3001/builds'),
          authFetch('http://localhost:3001/switches'),
          authFetch('http://localhost:3001/keycaps'),
          fetch('http://localhost:3001/community'),
        ])
        const builds = bRes.ok ? await bRes.json() : []
        const switches = sRes.ok ? await sRes.json() : []
        const keycaps = kRes.ok ? await kRes.json() : []
        const community = cRes.ok ? await cRes.json() : []

        const totalValue =
          builds.reduce((sum, b) => sum + (Number(b.estimatedCost) || 0), 0) +
          switches.reduce((sum, s) => sum + (Number(s.price) || 0), 0) +
          keycaps.reduce((sum, k) => sum + (Number(k.price) || 0), 0)

        setStats({
          buildsCount: builds.length,
          switchesCount: switches.length,
          keycapsCount: keycaps.length,
          communityCount: community.length,
          totalValue,
        })
      } catch (err) {
        console.error('Error loading overview:', err)
      }
    }
    loadOverview()
  }, [isAuthenticated, authFetch])

  const overviewMetrics = isAuthenticated
    ? [
        { label: 'Personal Builds', value: String(stats.buildsCount), sub: 'Archived boards' },
        { label: 'Switch Sets', value: String(stats.switchesCount), sub: 'In stash' },
        { label: 'Keycap Sets', value: String(stats.keycapsCount), sub: 'In vault' },
        { label: 'Total Vault Value', value: formatIDR(stats.totalValue), sub: `${stats.communityCount} community shared` },
      ]
    : [
        { label: 'Personal Builds', value: '—', sub: 'Sign in to track' },
        { label: 'Switch Sets', value: '—', sub: 'Sign in to track' },
        { label: 'Keycap Sets', value: '—', sub: 'Sign in to track' },
        { label: 'Community Shared', value: String(stats.communityCount), sub: 'Public showcase builds' },
      ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* 1. Editorial Hero + Interactive LayoutSketch */}
      <section className="grid border-b border-border lg:grid-cols-12">
        <div className="px-5 py-12 sm:px-8 sm:py-16 lg:col-span-7 lg:border-r lg:border-border lg:py-20">
          <p className="font-mono-tech mb-4 text-xs tracking-wider text-muted-foreground uppercase">
            Keebs — Mechanical Keyboard Archive
          </p>
          <h1 className="text-[2.4rem] leading-[1.06] font-semibold tracking-[-0.035em] text-balance text-foreground sm:text-5xl lg:text-[3.75rem]">
            Every board, switch &amp; keycap <span className="text-muted-foreground">in one precision grid.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
            Keebs is a personal custom mechanical keyboard archive, switch and keycap stash tracker, and community
            showcase built for enthusiasts who care about every detail.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
              <Link
                to={isAuthenticated ? '/builds' : '/login'}
                className="inline-flex h-10 items-center rounded-xs bg-accent px-5 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90"
              >
                {isAuthenticated ? 'Explore Builds' : 'Sign in to Vault'}
              </Link>
            </motion.div>
            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/community"
                className="inline-flex h-10 items-center rounded-xs border border-border bg-surface px-5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover"
              >
                Browse Community
              </Link>
            </motion.div>
          </div>
        </div>

        <div className="group flex flex-col justify-between border-t border-border bg-surface/50 p-6 sm:p-10 lg:col-span-5 lg:border-t-0">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-[11px] tracking-wider text-muted-foreground uppercase">
              65% Schematic
            </span>
            <span className="font-mono-tech text-[11px] text-accent">ESC Accent</span>
          </div>
          <div className="my-8 rounded-xs border border-border bg-surface p-6 transition-colors group-hover:border-muted-foreground/40 group-hover:bg-surface-hover">
            <LayoutSketch layoutSize="65%" className="h-auto w-full transition-transform duration-300 group-hover:-translate-y-0.5" />
          </div>
          <p className="font-mono-tech text-[11px] text-muted-foreground">
            Monochrome Hairline-Grid UI · Soft Burgundy Accent
          </p>
        </div>
      </section>

      {/* 2. Live 4-Cell Vault Overview Grid */}
      <section aria-label="Vault overview" className="border-b border-border">
        <div className="border-b border-border px-5 py-3.5 sm:px-8">
          <h2 className="font-mono-tech text-xs font-semibold tracking-wider text-foreground uppercase">
            Vault Overview
          </h2>
        </div>
        <dl className="grid grid-cols-2 divide-x divide-y divide-border lg:grid-cols-4 lg:divide-y-0">
          {overviewMetrics.map((m) => (
            <div key={m.label} className="flex flex-col justify-between p-5 sm:p-6">
              <dt className="font-mono-tech text-[11px] tracking-wider text-muted-foreground uppercase">{m.label}</dt>
              <div className="mt-4">
                <dd className="font-mono-tech text-xl font-semibold text-foreground tabular-nums sm:text-2xl">
                  {m.value}
                </dd>
                <dd className="mt-1 text-xs text-muted-foreground">{m.sub}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      {/* 3. 4-Column Feature Pillars Grid */}
      <section aria-label="Feature pillars">
        <div className="border-b border-border px-5 py-3.5 sm:px-8">
          <h2 className="font-mono-tech text-xs font-semibold tracking-wider text-foreground uppercase">
            Core Modules
          </h2>
        </div>
        <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
          {PILLARS.map((p) => {
            const isPrivate = p.to !== '/community'
            const target = !isAuthenticated && isPrivate ? '/login' : p.to
            return (
              <Link
                key={p.to}
                to={target}
                state={!isAuthenticated && isPrivate ? { from: { pathname: p.to } } : undefined}
                className="group flex flex-col justify-between p-6 transition-colors hover:bg-surface/60"
              >
                <div>
                  <p className="font-mono-tech text-[11px] text-accent">{p.code}</p>
                  <h3 className="mt-2 text-lg font-semibold tracking-tight text-foreground">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
                </div>
                <span className="font-mono-tech mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-foreground group-hover:text-accent">
                  {!isAuthenticated && isPrivate ? 'Sign in to access' : 'Open module'}{' '}
                  <span aria-hidden="true">→</span>
                </span>
              </Link>
            )
          })}
        </div>
      </section>
    </motion.div>
  )
}
