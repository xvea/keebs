import * as THREE from 'three'

// Fast deterministic PRNG so procedural textures look consistent without flicker
function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Sandblasted PBT keycap micro-grain bumpMap & roughnessMap (0.58–0.82 range).
 */
export function createPbtGrainTextures(anisotropy = 4) {
  const size = 256
  const rand = mulberry32(4109)

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = size
  bumpCanvas.height = size
  const bCtx = bumpCanvas.getContext('2d')
  const bImg = bCtx.createImageData(size, size)

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = size
  roughCanvas.height = size
  const rCtx = roughCanvas.getContext('2d')
  const rImg = rCtx.createImageData(size, size)

  for (let i = 0; i < size * size; i++) {
    const n = rand()
    const bVal = Math.floor(110 + n * 48)
    // Roughness 0.58 (148) to 0.82 (209)
    const rVal = Math.floor(148 + n * 61)
    const idx = i * 4
    bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bVal
    bImg.data[idx + 3] = 255

    rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = rVal
    rImg.data[idx + 3] = 255
  }

  bCtx.putImageData(bImg, 0, 0)
  rCtx.putImageData(rImg, 0, 0)

  const bumpMap = new THREE.CanvasTexture(bumpCanvas)
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping
  bumpMap.repeat.set(2, 2)
  bumpMap.anisotropy = anisotropy

  const roughnessMap = new THREE.CanvasTexture(roughCanvas)
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping
  roughnessMap.repeat.set(2, 2)
  roughnessMap.anisotropy = anisotropy

  return { bumpMap, roughnessMap }
}

/**
 * Crisp per-key top-face legend texture (Cherry/GMK top-left & icon styling).
 */
export function createKeycapLegendTexture(label, bgCss, fgCss, widthUnits = 1, anisotropy = 4) {
  const h = 192
  const w = Math.max(192, Math.round(h * Math.min(widthUnits, 3.2)))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  // Base PBT fill
  ctx.fillStyle = bgCss
  ctx.fillRect(0, 0, w, h)

  // Subtle top dish shading vignette
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.08, w * 0.5, h * 0.5, Math.max(w, h) * 0.65)
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.06)')
  grad.addColorStop(0.75, 'rgba(255, 255, 255, 0.02)')
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.14)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  // Crisp legend
  if (label) {
    ctx.fillStyle = fgCss
    ctx.textBaseline = 'middle'
    const isShort = label.length <= 1
    const isArrow = ['←', '↓', '↑', '→'].includes(label)

    if (isArrow) {
      ctx.font = '600 66px ui-monospace, SFMono-Regular, Menlo, monospace'
      ctx.textAlign = 'center'
      ctx.fillText(label, w / 2, h / 2)
    } else if (isShort) {
      ctx.font = '600 62px Inter, system-ui, -apple-system, sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(label, 34, 62)
    } else {
      const fontSize = label.length >= 5 ? 36 : label.length === 4 ? 40 : 44
      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`
      ctx.textAlign = 'left'
      ctx.fillText(label, 30, 62)
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = anisotropy
  return tex
}

/**
 * Directional horizontal brushed aluminum/brass texture for switch plate & weight bar.
 */
export function createBrushedMetalTextures(anisotropy = 4) {
  const w = 512
  const h = 256
  const rand = mulberry32(9917)

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = w
  bumpCanvas.height = h
  const bCtx = bumpCanvas.getContext('2d')

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = w
  roughCanvas.height = h
  const rCtx = roughCanvas.getContext('2d')

  bCtx.fillStyle = '#808080'
  bCtx.fillRect(0, 0, w, h)
  rCtx.fillStyle = '#4a4a4a'
  rCtx.fillRect(0, 0, w, h)

  for (let y = 0; y < h; y++) {
    const streak = Math.floor(110 + rand() * 38)
    bCtx.fillStyle = `rgb(${streak},${streak},${streak})`
    bCtx.fillRect(0, y, w, 1)

    const rStreak = Math.floor(60 + rand() * 44)
    rCtx.fillStyle = `rgb(${rStreak},${rStreak},${rStreak})`
    rCtx.fillRect(0, y, w, 1)
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas)
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping
  bumpMap.repeat.set(2, 2)
  bumpMap.anisotropy = anisotropy

  const roughnessMap = new THREE.CanvasTexture(roughCanvas)
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping
  roughnessMap.repeat.set(2, 2)
  roughnessMap.anisotropy = anisotropy

  return { bumpMap, roughnessMap }
}

/**
 * Bead-blasted anodized aluminum texture with subtle CNC step lines for the case.
 */
export function createAnodizedMetalTextures(anisotropy = 4) {
  const size = 256
  const rand = mulberry32(2026)

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = size
  bumpCanvas.height = size
  const bCtx = bumpCanvas.getContext('2d')
  const bImg = bCtx.createImageData(size, size)

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = size
  roughCanvas.height = size
  const rCtx = roughCanvas.getContext('2d')
  const rImg = rCtx.createImageData(size, size)

  for (let y = 0; y < size; y++) {
    const millStep = y % 16 === 0 ? -8 : 0
    for (let x = 0; x < size; x++) {
      const n = rand()
      const bVal = Math.max(0, Math.min(255, Math.floor(118 + n * 28 + millStep)))
      const rVal = Math.floor(78 + n * 28) // ~0.31 - 0.42
      const idx = (y * size + x) * 4
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bVal
      bImg.data[idx + 3] = 255
      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = rVal
      rImg.data[idx + 3] = 255
    }
  }

  bCtx.putImageData(bImg, 0, 0)
  rCtx.putImageData(rImg, 0, 0)

  const bumpMap = new THREE.CanvasTexture(bumpCanvas)
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping
  bumpMap.repeat.set(4, 4)
  bumpMap.anisotropy = anisotropy

  const roughnessMap = new THREE.CanvasTexture(roughCanvas)
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping
  roughnessMap.repeat.set(4, 4)
  roughnessMap.anisotropy = anisotropy

  return { bumpMap, roughnessMap }
}

/**
 * Cellular micro-pore dark Poron acoustic foam texture.
 */
export function createPoronFoamTextures(anisotropy = 4) {
  const size = 256
  const rand = mulberry32(7731)

  const mapCanvas = document.createElement('canvas')
  mapCanvas.width = size
  mapCanvas.height = size
  const mCtx = mapCanvas.getContext('2d')
  const mImg = mCtx.createImageData(size, size)

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = size
  bumpCanvas.height = size
  const bCtx = bumpCanvas.getContext('2d')
  const bImg = bCtx.createImageData(size, size)

  for (let i = 0; i < size * size; i++) {
    const n = rand()
    const pore = n < 0.18 ? -12 : n * 16
    const mVal = Math.max(10, Math.min(48, Math.floor(22 + pore)))
    const bVal = Math.max(0, Math.min(255, Math.floor(128 + pore * 4)))
    const idx = i * 4
    mImg.data[idx] = mImg.data[idx + 1] = mImg.data[idx + 2] = mVal
    mImg.data[idx + 3] = 255
    bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bVal
    bImg.data[idx + 3] = 255
  }

  mCtx.putImageData(mImg, 0, 0)
  bCtx.putImageData(bImg, 0, 0)

  const map = new THREE.CanvasTexture(mapCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.repeat.set(6, 3)
  map.anisotropy = anisotropy

  const bumpMap = new THREE.CanvasTexture(bumpCanvas)
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping
  bumpMap.repeat.set(6, 3)
  bumpMap.anisotropy = anisotropy

  return { map, bumpMap }
}

/**
 * Vertical-ribbed mold bumpMap for MX switch polycarbonate housings.
 */
export function createSwitchRibBumpTexture(anisotropy = 4) {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, size, size)

  for (let x = 0; x < size; x += 8) {
    ctx.fillStyle = '#a8a8a8'
    ctx.fillRect(x, 0, 3, size)
    ctx.fillStyle = '#626262'
    ctx.fillRect(x + 3, 0, 2, size)
  }

  const bumpMap = new THREE.CanvasTexture(canvas)
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping
  bumpMap.anisotropy = anisotropy
  return bumpMap
}

/**
 * High-resolution 1024x512 FR4 PCB map, bumpMap & roughnessMap with fiberglass weave,
 * routed copper/gold traces, white silkscreen markings (KEEBS ARCHIVE, REV 2.4, USB-C, SW/D),
 * and gold hotswap pad rings.
 */
export function createDetailedPcbTextures(isDark, layout, anisotropy = 4) {
  const w = 1024
  const h = 512

  const mapCanvas = document.createElement('canvas')
  mapCanvas.width = w
  mapCanvas.height = h
  const ctx = mapCanvas.getContext('2d')

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = w
  bumpCanvas.height = h
  const bCtx = bumpCanvas.getContext('2d')

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = w
  roughCanvas.height = h
  const rCtx = roughCanvas.getContext('2d')

  // Matte FR4 base
  ctx.fillStyle = isDark ? '#11151d' : '#161b24'
  ctx.fillRect(0, 0, w, h)
  bCtx.fillStyle = '#707070'
  bCtx.fillRect(0, 0, w, h)
  rCtx.fillStyle = '#8c8c8c' // ~0.55 matte solder mask
  rCtx.fillRect(0, 0, w, h)

  // Subtle FR4 fiberglass cross-weave
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.028)'
  ctx.lineWidth = 1
  for (let x = 0; x < w; x += 8) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  for (let y = 0; y < h; y += 8) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }

  // Routed copper/gold traces connecting switch matrix
  ctx.strokeStyle = 'rgba(212, 163, 89, 0.34)'
  bCtx.strokeStyle = '#9e9e9e'
  rCtx.strokeStyle = '#555555'
  ctx.lineWidth = 2.2
  bCtx.lineWidth = 2.2
  rCtx.lineWidth = 2.2

  for (let y = 42; y < h - 30; y += 34) {
    ;[ctx, bCtx, rCtx].forEach((c) => {
      c.beginPath()
      c.moveTo(26, y)
      c.lineTo(w * 0.34, y)
      c.lineTo(w * 0.37, y + 12)
      c.lineTo(w - 26, y + 12)
      c.stroke()
    })
  }

  // Per-switch footprints, gold vias, and SW/D silkscreen labels
  const padX = 44
  const padY = 44
  const innerW = w - padX * 2
  const innerH = h - padY * 2

  layout.keys.forEach((k, idx) => {
    const px = padX + ((k.x + k.w / 2) / layout.width) * innerW
    const py = padY + ((k.y + 0.5) / layout.height) * innerH

    // Copper pad rings
    ctx.fillStyle = '#d4a359'
    rCtx.fillStyle = '#333333' // glossy gold ~0.2 roughness
    bCtx.fillStyle = '#c8c8c8'
    ;[
      [px - 10, py - 4],
      [px + 10, py + 4],
    ].forEach(([vx, vy]) => {
      ;[ctx, rCtx, bCtx].forEach((c) => {
        c.beginPath()
        c.arc(vx, vy, 4.2, 0, Math.PI * 2)
        c.fill()
      })
    })

    // White silkscreen switch/diode designators
    ctx.fillStyle = 'rgba(237, 237, 240, 0.72)'
    ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.textAlign = 'center'
    ctx.fillText(`SW${idx + 1}`, px, py - 14)
    ctx.fillStyle = 'rgba(237, 237, 240, 0.5)'
    ctx.fillText(`D${idx + 1}`, px, py + 19)
  })

  // White silkscreen board branding & revision markings
  ctx.fillStyle = 'rgba(237, 237, 240, 0.85)'
  ctx.font = '700 18px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.textAlign = 'left'
  ctx.fillText('KEEBS ARCHIVE · HOTSWAP PCBA', 32, h - 18)

  ctx.textAlign = 'right'
  ctx.font = '600 14px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillText('REV 2.4 // FR4-TG170', w - 32, h - 18)

  ctx.textAlign = 'left'
  ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillText('USB-C', 110, 24)

  // Gold edge alignment pads
  ctx.fillStyle = '#d4a359'
  rCtx.fillStyle = '#333333'
  for (let x = 44; x < w - 44; x += 28) {
    ctx.fillRect(x, 6, 12, 5)
    rCtx.fillRect(x, 6, 12, 5)
  }

  const map = new THREE.CanvasTexture(mapCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = anisotropy

  const bumpMap = new THREE.CanvasTexture(bumpCanvas)
  bumpMap.anisotropy = anisotropy

  const roughnessMap = new THREE.CanvasTexture(roughCanvas)
  roughnessMap.anisotropy = anisotropy

  return { map, bumpMap, roughnessMap }
}
