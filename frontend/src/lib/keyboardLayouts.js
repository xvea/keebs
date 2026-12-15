const rep = (count, width = 1) => Array(count).fill(width)

// Rows of key widths in units. Negative numbers are horizontal gaps; `null` is a small vertical gap.
export const ROWS_65 = [
  [...rep(13), 2, 1],
  [1.5, ...rep(12), 1.5, 1],
  [1.75, ...rep(11), 2.25, 1],
  [2.25, ...rep(10), 1.75, 1, 1],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, -0.5, 1, 1, 1],
]

const ROWS_100 = [
  [1, -1, ...rep(4), -0.5, ...rep(4), -0.5, ...rep(4), -0.25, 1, 1, 1],
  null,
  [...rep(13), 2, -0.25, 1, 1, 1, -0.25, 1, 1, 1, 1],
  [1.5, ...rep(12), 1.5, -0.25, 1, 1, 1, -0.25, 1, 1, 1, 1],
  [1.75, ...rep(11), 2.25, -3.5, 1, 1, 1, 1],
  [2.25, ...rep(10), 2.75, -1.25, 1, -1.25, 1, 1, 1, 1],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25, -0.25, 1, 1, 1, -0.25, 2, 1, 1],
]

export const LAYOUTS = {
  '40%': [
    [1, ...rep(10), 1.75],
    [1.25, ...rep(10), 1.5],
    [1.75, ...rep(9), 2],
    [1.25, 1.25, 1.25, 2.25, 2.75, 1.25, 1.25, 1.5],
  ],
  '60%': [
    [...rep(13), 2],
    [1.5, ...rep(12), 1.5],
    [1.75, ...rep(11), 2.25],
    [2.25, ...rep(10), 2.75],
    [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
  ],
  '65%': ROWS_65,
  '75%': [[1, -0.25, ...rep(4), -0.25, ...rep(4), -0.25, ...rep(4), -0.25, 1, 1], null, ...ROWS_65],
  TKL: [
    [1, -1, ...rep(4), -0.5, ...rep(4), -0.5, ...rep(4), -0.25, 1, 1, 1],
    null,
    [...rep(13), 2, -0.25, 1, 1, 1],
    [1.5, ...rep(12), 1.5, -0.25, 1, 1, 1],
    [1.75, ...rep(11), 2.25],
    [2.25, ...rep(10), 2.75, -1.25, 1],
    [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25, -0.25, 1, 1, 1],
  ],
  '100%': ROWS_100,
  'Full-size': ROWS_100,
}

const NUM_ROW = ['ESC', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'BKSP']
const NUM_ROW_TILDE = ['~', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'BKSP']
const Q_ROW = ['TAB', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\']
const A_ROW = ['CAPS', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'ENTER']
const Z_ROW = ['SHIFT', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'SHIFT']
const MOD_60 = ['CTRL', 'WIN', 'ALT', '', 'ALT', 'FN', 'MENU', 'CTRL']
const MOD_65 = ['CTRL', 'WIN', 'ALT', '', 'ALT', 'FN', '←', '↓', '→']
const F_ROW_75 = ['ESC', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'DEL', 'KNOB']
const F_ROW_TKL = ['ESC', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'PRT', 'SCR', 'PAU']

const LABELS = {
  '40%': [
    ['ESC', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'BKSP'],
    ['TAB', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', 'ENTER'],
    ['SHIFT', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', 'SHIFT'],
    ['CTRL', 'WIN', 'ALT', '', '', 'ALT', 'FN', 'CTRL'],
  ],
  '60%': [NUM_ROW, Q_ROW, A_ROW, Z_ROW, MOD_60],
  '65%': [
    [...NUM_ROW, 'DEL'],
    [...Q_ROW, 'PGUP'],
    [...A_ROW, 'PGDN'],
    [...Z_ROW, '↑', 'END'],
    MOD_65,
  ],
  '75%': [
    F_ROW_75,
    [...NUM_ROW_TILDE, 'HOME'],
    [...Q_ROW, 'PGUP'],
    [...A_ROW, 'PGDN'],
    [...Z_ROW, '↑', 'END'],
    MOD_65,
  ],
  TKL: [
    F_ROW_TKL,
    [...NUM_ROW_TILDE, 'INS', 'HOME', 'PGUP'],
    [...Q_ROW, 'DEL', 'END', 'PGDN'],
    A_ROW,
    [...Z_ROW, '↑'],
    [...MOD_60, '←', '↓', '→'],
  ],
  '100%': [
    F_ROW_TKL,
    [...NUM_ROW_TILDE, 'INS', 'HOME', 'PGUP', 'NUM', '/', '*', '-'],
    [...Q_ROW, 'DEL', 'END', 'PGDN', '7', '8', '9', '+'],
    [...A_ROW, '4', '5', '6', '+'],
    [...Z_ROW, '↑', '1', '2', '3', 'ENT'],
    [...MOD_60, '←', '↓', '→', '0', '.', 'ENT'],
  ],
}
LABELS['Full-size'] = LABELS['100%']

export const ALICE_LEFT = [
  [1, ...rep(6)],
  [1.5, ...rep(5)],
  [1.75, ...rep(5)],
  [2.25, ...rep(5)],
  [1.5, -1, 1.5, 2.25],
]

export const ALICE_RIGHT = [
  [...rep(6), 2],
  [...rep(6), 1.5],
  [...rep(5), 2.25],
  [...rep(5), 1.75, 1],
  [2.75, -1.25, 1.5],
]

const ALICE_LEFT_LABELS = [
  ['ESC', '1', '2', '3', '4', '5', '6'],
  ['TAB', 'Q', 'W', 'E', 'R', 'T'],
  ['CAPS', 'A', 'S', 'D', 'F', 'G'],
  ['SHIFT', 'Z', 'X', 'C', 'V', 'B'],
  ['CTRL', 'ALT', ''],
]

const ALICE_RIGHT_LABELS = [
  ['7', '8', '9', '0', '-', '=', 'BKSP'],
  ['Y', 'U', 'I', 'O', 'P', '\\'],
  ['H', 'J', 'K', 'L', ';', 'ENTER'],
  ['N', 'M', ',', '.', '/', 'SHIFT', 'FN'],
  ['', 'CTRL'],
]

export function computeKeys(rows, labelRows = null) {
  const keys = []
  let y = 0
  let width = 0
  let rowIdx = 0
  rows.forEach((row) => {
    if (row === null) {
      y += 0.35
      return
    }
    let x = 0
    let colIdx = 0
    const rowLabels = labelRows?.[rowIdx] || []
    row.forEach((w) => {
      if (w < 0) {
        x += -w
        return
      }
      keys.push({
        x,
        y,
        w,
        h: 1,
        label: rowLabels[colIdx] ?? '',
      })
      x += w
      colIdx += 1
    })
    width = Math.max(width, x)
    y += 1
    rowIdx += 1
  })
  return { keys, width, height: y }
}

export function getLayoutGeometry(layoutSize) {
  if (layoutSize === 'Alice') {
    const left = computeKeys(ALICE_LEFT, ALICE_LEFT_LABELS)
    const right = computeKeys(ALICE_RIGHT, ALICE_RIGHT_LABELS)
    const split = 1.2
    const keys = [
      ...left.keys.map((k, idx) => ({ ...k, isAccent: idx === 0 })),
      ...right.keys.map((k) => ({ ...k, x: k.x + left.width + split, isAccent: false })),
    ]
    return {
      keys,
      width: left.width + split + right.width,
      height: Math.max(left.height, right.height),
    }
  }

  const rows = LAYOUTS[layoutSize] || LAYOUTS['65%']
  const labelRows = LABELS[layoutSize] || LABELS['65%']
  const { keys, width, height } = computeKeys(rows, labelRows)
  return {
    keys: keys.map((k, idx) => ({ ...k, isAccent: idx === 0 })),
    width,
    height,
  }
}
