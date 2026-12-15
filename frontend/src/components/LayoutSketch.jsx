import { ALICE_LEFT, ALICE_RIGHT, LAYOUTS, computeKeys } from '../lib/keyboardLayouts'

/**
 * Presentation-only illustration of a keyboard layout.
 * It is a schematic derived solely from `layoutSize` — not a picture of any saved build.
 */

const U = 12 // one key unit in viewBox coordinates
const GAP = 1.8
const PAD = 0.45 // case padding, in units

function KeyGroup({ rows, empty, accentFirst, transform }) {
  const { keys, width, height } = computeKeys(rows)
  return (
    <g transform={transform}>
      <rect
        x={-PAD * U}
        y={-PAD * U}
        width={(width + PAD * 2) * U}
        height={(height + PAD * 2) * U}
        rx={5}
        fill={empty ? 'none' : 'var(--key-case)'}
        stroke="var(--key-stroke)"
        strokeWidth={0.9}
      />
      {keys.map((key, index) => {
        const isAccent = accentFirst && !empty && index === 0
        return (
          <rect
            key={`${key.x}-${key.y}`}
            x={key.x * U + GAP / 2}
            y={key.y * U + GAP / 2}
            width={key.w * U - GAP}
            height={U - GAP}
            rx={2}
            fill={isAccent ? 'var(--accent)' : empty ? 'none' : 'var(--key)'}
            stroke={isAccent ? 'var(--accent)' : 'var(--key-stroke)'}
            strokeWidth={0.7}
            strokeDasharray={empty ? '2 2' : undefined}
            opacity={empty ? 0.8 : 1}
            className={isAccent ? 'transition-opacity duration-200 group-hover:opacity-85' : undefined}
          />
        )
      })}
    </g>
  )
}

export default function LayoutSketch({ layoutSize, empty = false, className = '' }) {
  if (layoutSize === 'Alice') {
    const left = computeKeys(ALICE_LEFT)
    const right = computeKeys(ALICE_RIGHT)
    const split = 1.6
    const totalW = (left.width + split + right.width) * U
    const h = left.height * U
    const rightX = (left.width + split) * U
    const margin = 2.2 * U
    return (
      <svg
        viewBox={`${-margin} ${-margin} ${totalW + margin * 2} ${h + margin * 2}`}
        className={className}
        aria-hidden="true"
        focusable="false"
      >
        <KeyGroup
          rows={ALICE_LEFT}
          empty={empty}
          accentFirst
          transform={`rotate(-7 ${(left.width * U) / 2} ${h / 2})`}
        />
        <KeyGroup
          rows={ALICE_RIGHT}
          empty={empty}
          transform={`translate(${rightX} 0) rotate(7 ${(right.width * U) / 2} ${h / 2})`}
        />
      </svg>
    )
  }

  const rows = LAYOUTS[layoutSize] || LAYOUTS['65%']
  const { width, height } = computeKeys(rows)
  const margin = (PAD + 0.1) * U
  return (
    <svg
      viewBox={`${-margin} ${-margin} ${width * U + margin * 2} ${height * U + margin * 2}`}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <KeyGroup rows={rows} empty={empty} accentFirst />
    </svg>
  )
}
