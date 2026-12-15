import { getLayoutGeometry } from '../lib/keyboardLayouts'
import {
  createAnodizedMetalTextures,
  createBrushedMetalTextures,
  createDetailedPcbTextures,
  createKeycapLegendTexture,
  createPbtGrainTextures,
  createPoronFoamTextures,
  createSwitchRibBumpTexture,
} from '../lib/keyboardTextures'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const formatIDR = (val) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
    Number(val) || 0
  )

const getStemColor = (switchType = 'Linear') => {
  const t = String(switchType).toLowerCase()
  if (t.includes('tactile')) return 0xd98a36
  if (t.includes('clicky')) return 0x7dd3fc
  return 0xc8526b
}

const getKeycapPalette = (keycapSet = '', isDark) => {
  const s = String(keycapSet).toLowerCase()
  if (s.includes('wob') || s.includes('white-on-black') || s.includes('redacted')) {
    return {
      alphaHex: 0x202026,
      alphaCss: '#202026',
      alphaLegend: '#f2f2f5',
      modHex: 0x15151a,
      modCss: '#15151a',
      modLegend: '#dcdce2',
    }
  }
  if (s.includes('matcha') || s.includes('osume')) {
    return {
      alphaHex: 0xd9e0d1,
      alphaCss: '#d9e0d1',
      alphaLegend: '#2d3728',
      modHex: 0x95a58b,
      modCss: '#95a58b',
      modLegend: '#1f261b',
    }
  }
  if (s.includes('x-ray') || s.includes('frost')) {
    return {
      alphaHex: 0xd5dae2,
      alphaCss: '#d5dae2',
      alphaLegend: '#232730',
      modHex: 0xa2aab6,
      modCss: '#a2aab6',
      modLegend: '#181b22',
    }
  }
  if (s.includes('tulip') || s.includes('crp') || s.includes('beige')) {
    return {
      alphaHex: 0xe3dcd0,
      alphaCss: '#e3dcd0',
      alphaLegend: '#2c2924',
      modHex: 0xc2b8a5,
      modCss: '#c2b8a5',
      modLegend: '#23201c',
    }
  }
  return isDark
    ? {
        alphaHex: 0x2b2b32,
        alphaCss: '#2b2b32',
        alphaLegend: '#ededf0',
        modHex: 0x1e1e24,
        modCss: '#1e1e24',
        modLegend: '#d4d4dc',
      }
    : {
        alphaHex: 0xe8e8ed,
        alphaCss: '#e8e8ed',
        alphaLegend: '#1c1c21',
        modHex: 0xcacbd3,
        modCss: '#cacbd3',
        modLegend: '#18181d',
      }
}

const getCaseFinish = (baseKit = '', isDark) => {
  const k = String(baseKit).toLowerCase()
  if (k.includes('silver') || k.includes('white') || k.includes('milk')) {
    return { color: 0xd2d4dc, roughness: 0.34, metalness: 0.8 }
  }
  if (k.includes('burgundy') || k.includes('red')) {
    return { color: 0x5c2230, roughness: 0.34, metalness: 0.82 }
  }
  if (k.includes('frost') || k.includes('ghost') || k.includes('polycarbonate')) {
    return { color: 0xcbd2dc, roughness: 0.28, metalness: 0.25 }
  }
  return isDark
    ? { color: 0x1e1e24, roughness: 0.34, metalness: 0.82 }
    : { color: 0x2b2b33, roughness: 0.34, metalness: 0.82 }
}

/**
 * Tapered Cherry/OEM-profile keycap geometry with a wider skirt base,
 * narrower dished top surface, and clean UV mapping on the top face (group 2).
 */
function createSculptedKeycapGeometry() {
  const geo = new THREE.BoxGeometry(1, 0.44, 1, 6, 4, 6)
  const pos = geo.attributes.position

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i)
    let y = pos.getY(i)
    let z = pos.getZ(i)

    const t = (y + 0.22) / 0.44
    const taperX = 1 - 0.22 * t
    const taperZ = 1 - 0.24 * t
    x *= taperX
    z *= taperZ

    if (t > 0.85) {
      const distX = Math.abs(x) / (0.5 * taperX)
      const distZ = Math.abs(z) / (0.5 * taperZ)
      const dish = (1 - Math.min(1, distX * distX)) * (1 - Math.min(1, distZ * distZ * 0.6)) * 0.045
      y -= dish
      const edgeBevel = Math.max(0, Math.max(distX, distZ) - 0.82) * 0.14
      y -= edgeBevel
    }

    pos.setXYZ(i, x, y, z)
  }

  geo.computeVertexNormals()
  return geo
}

function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = -height / 2
  const r = Math.min(radius, width / 2, height / 2)

  shape.moveTo(x + r, y)
  shape.lineTo(x + width - r, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + r)
  shape.lineTo(x + width, y + height - r)
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  shape.lineTo(x + r, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - r)
  shape.lineTo(x, y + r)
  shape.quadraticCurveTo(x, y, x + r, y)
  return shape
}

function createContactShadowTexture(isDark) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 245)
  grad.addColorStop(0, isDark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(12, 12, 16, 0.2)')
  grad.addColorStop(0.55, isDark ? 'rgba(0, 0, 0, 0.22)' : 'rgba(12, 12, 16, 0.08)')
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 512)
  return new THREE.CanvasTexture(canvas)
}

const DEFAULT_CAM_POS = [13.5, 11.2, 14.5]

export default function Build3DPreviewDialog({ open, build, onClose }) {
  const dialogRef = useRef(null)
  const mountRef = useRef(null)
  const controlsRef = useRef(null)
  const cameraRef = useRef(null)
  const explodedRef = useRef(true)
  const hoveredLayerRef = useRef(null)

  const [isExploded, setIsExploded] = useState(true)
  const [hoveredLayer, setHoveredLayer] = useState(null)

  explodedRef.current = isExploded
  hoveredLayerRef.current = hoveredLayer

  const mountingLabel = build?.mountingStyle || build?.mounting || 'Gasket Mount'
  const switchTypeLabel = build?.switchType || 'Linear'

  const legendItems = useMemo(() => {
    if (!build) return []
    return [
      { id: 0, code: '01', title: 'Keycaps', value: build.keycapSet || 'Custom Keycap Set' },
      {
        id: 1,
        code: '02',
        title: 'Switches',
        value: `${build.switchModel || 'Mechanical Switches'} (${switchTypeLabel})`,
      },
      { id: 2, code: '03', title: 'Plate & Mounting', value: mountingLabel },
      {
        id: 3,
        code: '04',
        title: 'PCB & Dampening',
        value: `Hotswap PCBA · ${build.soundProfile || 'Thocky'} Tuned`,
      },
      {
        id: 4,
        code: '05',
        title: 'Base Case',
        value: `${build.baseKit || 'CNC Case'} (${build.layoutSize || '65%'})`,
      },
    ]
  }, [build, mountingLabel, switchTypeLabel])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && build) {
      setIsExploded(true)
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open, build])

  useEffect(() => {
    if (!open || !build || !mountRef.current) return

    const container = mountRef.current
    const isDark = document.documentElement.classList.contains('dark')
    const bgHex = isDark ? 0x0c0c0e : 0xfafafa
    const accentHex = isDark ? 0xc8526b : 0x8b2c40
    const accentCss = isDark ? '#c8526b' : '#8b2c40'

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(bgHex)

    const width = container.clientWidth || 720
    const height = container.clientHeight || 500

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 120)
    camera.position.set(...DEFAULT_CAM_POS)
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 4)

    // Studio PMREM reflections via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04)
    scene.environment = envRT.texture
    scene.environmentIntensity = isDark ? 0.65 : 0.72

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enablePan = true
    controls.minDistance = 8
    controls.maxDistance = 36
    controls.target.set(0, 0.55, 0)
    controls.update()
    controlsRef.current = controls

    // Studio Lighting + Soft Inter-Layer Shadows
    const ambient = new THREE.AmbientLight(0xffffff, isDark ? 0.3 : 0.48)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xffffff, isDark ? 1.5 : 1.25)
    keyLight.position.set(10, 20, 12)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.width = 2048
    keyLight.shadow.mapSize.height = 2048
    keyLight.shadow.camera.near = 4
    keyLight.shadow.camera.far = 48
    keyLight.shadow.camera.left = -14
    keyLight.shadow.camera.right = 14
    keyLight.shadow.camera.top = 14
    keyLight.shadow.camera.bottom = -14
    keyLight.shadow.bias = -0.0005
    keyLight.shadow.radius = 3
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(isDark ? 0xb4c6e7 : 0xfff5eb, 0.55)
    fillLight.position.set(-14, 10, -10)
    scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight(accentHex, isDark ? 0.42 : 0.22)
    rimLight.position.set(0, -8, -14)
    scene.add(rimLight)

    const disposables = []
    const track = (obj) => {
      disposables.push(obj)
      return obj
    }

    // Generate shared PBR texture sets
    const pbtGrain = createPbtGrainTextures(maxAnisotropy)
    track(pbtGrain.bumpMap)
    track(pbtGrain.roughnessMap)

    const brushedMetal = createBrushedMetalTextures(maxAnisotropy)
    track(brushedMetal.bumpMap)
    track(brushedMetal.roughnessMap)

    const anodizedMetal = createAnodizedMetalTextures(maxAnisotropy)
    track(anodizedMetal.bumpMap)
    track(anodizedMetal.roughnessMap)

    const poronFoam = createPoronFoamTextures(maxAnisotropy)
    track(poronFoam.map)
    track(poronFoam.bumpMap)

    const switchRibBump = track(createSwitchRibBumpTexture(maxAnisotropy))

    // Layout geometry
    const layout = getLayoutGeometry(build.layoutSize || '65%')
    const unitScale = 0.92
    const boardW = layout.width * unitScale
    const boardH = layout.height * unitScale
    const plateW = boardW + 0.52
    const plateH = boardH + 0.52
    const caseW = boardW + 1.2
    const caseH = boardH + 1.2

    const pcbTextures = createDetailedPcbTextures(isDark, layout, maxAnisotropy)
    track(pcbTextures.map)
    track(pcbTextures.bumpMap)
    track(pcbTextures.roughnessMap)

    // Soft contact shadow plane below the keyboard
    const shadowTex = track(createContactShadowTexture(isDark))
    const shadowGeo = track(new THREE.PlaneGeometry(caseW * 1.45, caseH * 1.65))
    const shadowMat = track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    )
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat)
    shadowMesh.rotation.x = -Math.PI / 2
    shadowMesh.position.y = -2.65
    scene.add(shadowMesh)

    // Root assembly tilted at realistic 6° typing angle
    const rootGroup = new THREE.Group()
    rootGroup.rotation.x = THREE.MathUtils.degToRad(6)
    scene.add(rootGroup)

    const dummy = new THREE.Object3D()

    // =========================================================================
    // LAYER 0 (01): Sculpted PBT Keycaps with Sandblasted Grain + Crisp Legends
    // =========================================================================
    const keycapGroup = new THREE.Group()
    const keycapGeo = track(createSculptedKeycapGeometry())
    const palette = getKeycapPalette(build.keycapSet, isDark)

    const makeSideMat = (hex) =>
      track(
        new THREE.MeshStandardMaterial({
          color: hex,
          roughness: 1.0,
          roughnessMap: pbtGrain.roughnessMap,
          bumpMap: pbtGrain.bumpMap,
          bumpScale: 0.008,
          metalness: 0.03,
        })
      )

    const alphaSideMat = makeSideMat(palette.alphaHex)
    const modSideMat = makeSideMat(palette.modHex)
    const accentSideMat = makeSideMat(accentHex)
    const underSkirtMat = track(new THREE.MeshStandardMaterial({ color: 0x0e0e12, roughness: 0.9, metalness: 0.0 }))

    const legendMatCache = new Map()
    const getTopLegendMat = (label, bgCss, fgCss, wUnits) => {
      const cacheKey = `${label}|${bgCss}|${fgCss}|${Math.round(wUnits * 4)}`
      if (legendMatCache.has(cacheKey)) return legendMatCache.get(cacheKey)
      const tex = track(createKeycapLegendTexture(label, bgCss, fgCss, wUnits, maxAnisotropy))
      const mat = track(
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 1.0,
          roughnessMap: pbtGrain.roughnessMap,
          bumpMap: pbtGrain.bumpMap,
          bumpScale: 0.007,
          metalness: 0.03,
        })
      )
      legendMatCache.set(cacheKey, mat)
      return mat
    }

    layout.keys.forEach((k) => {
      const cx = (k.x + k.w / 2 - layout.width / 2) * unitScale
      const cz = (k.y + 0.5 - layout.height / 2) * unitScale
      const rowScaleY = k.y < 1 ? 1.14 : k.y < 2 ? 1.02 : k.y < 3.2 ? 0.94 : 1.04

      const isMod = !k.isAccent && k.w > 1.2
      const sideMat = k.isAccent ? accentSideMat : isMod ? modSideMat : alphaSideMat
      const bgCss = k.isAccent ? accentCss : isMod ? palette.modCss : palette.alphaCss
      const fgCss = k.isAccent ? '#ffffff' : isMod ? palette.modLegend : palette.alphaLegend
      const topMat = getTopLegendMat(k.label || '', bgCss, fgCss, k.w)

      // BoxGeometry material groups: [+x, -x, +y (top), -y (bottom), +z, -z]
      const mesh = new THREE.Mesh(keycapGeo, [sideMat, sideMat, topMat, underSkirtMat, sideMat, sideMat])
      mesh.position.set(cx, (rowScaleY - 1) * 0.22, cz)
      // Physical 1.1mm gap between keys so light keycaps separate cleanly
      mesh.scale.set(k.w * unitScale - 0.125, rowScaleY, unitScale - 0.125)
      mesh.castShadow = true
      mesh.receiveShadow = true
      keycapGroup.add(mesh)
    })
    rootGroup.add(keycapGroup)

    // =========================================================================
    // LAYER 1 (02): Detailed MX Switches (Frosted PC Top, Ribbed Walls, + Stem, Gold Leaf)
    // =========================================================================
    const switchGroup = new THREE.Group()
    const count = layout.keys.length

    const bottomHousingGeo = track(new THREE.BoxGeometry(0.56, 0.2, 0.56))
    const bottomHousingMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1b1b22,
        roughness: 0.58,
        metalness: 0.12,
        bumpMap: switchRibBump,
        bumpScale: 0.008,
      })
    )
    const bottomHousingMesh = new THREE.InstancedMesh(bottomHousingGeo, bottomHousingMat, count)
    bottomHousingMesh.castShadow = true
    bottomHousingMesh.receiveShadow = true

    const topHousingGeo = track(new THREE.BoxGeometry(0.52, 0.19, 0.52))
    const topHousingMat = track(
      new THREE.MeshPhysicalMaterial({
        color: isDark ? 0xdbe2ef : 0xf4f6fa,
        roughness: 0.22,
        metalness: 0.05,
        transparent: true,
        opacity: 0.56,
        clearcoat: 0.6,
        clearcoatRoughness: 0.18,
        bumpMap: switchRibBump,
        bumpScale: 0.006,
      })
    )
    const topHousingMesh = new THREE.InstancedMesh(topHousingGeo, topHousingMat, count)
    topHousingMesh.receiveShadow = true

    // Internal brass spring & contact leaf core visible through frosted polycarbonate
    const leafGeo = track(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 10))
    const leafMat = track(new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.28, metalness: 0.88 }))
    const leafMesh = new THREE.InstancedMesh(leafGeo, leafMat, count)

    // Cruciform "+" stem
    const stemMat = track(
      new THREE.MeshStandardMaterial({
        color: getStemColor(switchTypeLabel),
        roughness: 0.4,
        metalness: 0.08,
      })
    )
    const stemBarAGeo = track(new THREE.BoxGeometry(0.24, 0.2, 0.07))
    const stemBarBGeo = track(new THREE.BoxGeometry(0.07, 0.2, 0.24))
    const stemBarAMesh = new THREE.InstancedMesh(stemBarAGeo, stemMat, count)
    const stemBarBMesh = new THREE.InstancedMesh(stemBarBGeo, stemMat, count)

    // Gold contact pins underneath
    const pinGeo = track(new THREE.BoxGeometry(0.05, 0.16, 0.05))
    const pinMat = track(new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.22, metalness: 0.92 }))
    const pinMesh = new THREE.InstancedMesh(pinGeo, pinMat, count)

    layout.keys.forEach((k, i) => {
      const cx = (k.x + k.w / 2 - layout.width / 2) * unitScale
      const cz = (k.y + 0.5 - layout.height / 2) * unitScale
      dummy.scale.set(1, 1, 1)

      dummy.position.set(cx, -0.02, cz)
      dummy.updateMatrix()
      bottomHousingMesh.setMatrixAt(i, dummy.matrix)

      dummy.position.set(cx, 0.14, cz)
      dummy.updateMatrix()
      topHousingMesh.setMatrixAt(i, dummy.matrix)

      dummy.position.set(cx, 0.11, cz)
      dummy.updateMatrix()
      leafMesh.setMatrixAt(i, dummy.matrix)

      dummy.position.set(cx, 0.27, cz)
      dummy.updateMatrix()
      stemBarAMesh.setMatrixAt(i, dummy.matrix)
      stemBarBMesh.setMatrixAt(i, dummy.matrix)

      dummy.position.set(cx + 0.12, -0.16, cz - 0.08)
      dummy.updateMatrix()
      pinMesh.setMatrixAt(i, dummy.matrix)
    })
    bottomHousingMesh.instanceMatrix.needsUpdate = true
    topHousingMesh.instanceMatrix.needsUpdate = true
    leafMesh.instanceMatrix.needsUpdate = true
    stemBarAMesh.instanceMatrix.needsUpdate = true
    stemBarBMesh.instanceMatrix.needsUpdate = true
    pinMesh.instanceMatrix.needsUpdate = true
    switchGroup.add(bottomHousingMesh, leafMesh, topHousingMesh, stemBarAMesh, stemBarBMesh, pinMesh)
    rootGroup.add(switchGroup)

    // =========================================================================
    // LAYER 2 (03): Brushed Metallic Perforated Switch Plate + Cellular Poron Foam
    // =========================================================================
    const plateGroup = new THREE.Group()
    const plateShape = createRoundedRectShape(plateW, plateH, 0.18)

    const cutoutHalf = 0.29
    layout.keys.forEach((k) => {
      const cx = (k.x + k.w / 2 - layout.width / 2) * unitScale
      const cy = -(k.y + 0.5 - layout.height / 2) * unitScale
      const hole = new THREE.Path()
      hole.moveTo(cx - cutoutHalf, cy - cutoutHalf)
      hole.lineTo(cx + cutoutHalf, cy - cutoutHalf)
      hole.lineTo(cx + cutoutHalf, cy + cutoutHalf)
      hole.lineTo(cx - cutoutHalf, cy + cutoutHalf)
      hole.closePath()
      plateShape.holes.push(hole)
    })

    const plateGeo = track(
      new THREE.ExtrudeGeometry(plateShape, {
        depth: 0.075,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 2,
      })
    )
    plateGeo.rotateX(-Math.PI / 2)

    const plateMat = track(
      new THREE.MeshStandardMaterial({
        color: isDark ? 0xa3a5b0 : 0xc2c5cf,
        roughness: 0.32,
        roughnessMap: brushedMetal.roughnessMap,
        bumpMap: brushedMetal.bumpMap,
        bumpScale: 0.012,
        metalness: 0.85,
      })
    )
    const plateMesh = new THREE.Mesh(plateGeo, plateMat)
    plateMesh.castShadow = true
    plateMesh.receiveShadow = true
    plateGroup.add(plateMesh)

    const foamGeo = track(new THREE.BoxGeometry(plateW - 0.16, 0.065, plateH - 0.16))
    const foamMat = track(
      new THREE.MeshStandardMaterial({
        map: poronFoam.map,
        bumpMap: poronFoam.bumpMap,
        bumpScale: 0.018,
        roughness: 0.94,
        metalness: 0.0,
      })
    )
    const foamMesh = new THREE.Mesh(foamGeo, foamMat)
    foamMesh.position.y = -0.14
    foamMesh.castShadow = true
    foamMesh.receiveShadow = true
    plateGroup.add(foamMesh)
    rootGroup.add(plateGroup)

    // =========================================================================
    // LAYER 3 (04): High-Res FR4 Hotswap PCBA (Weave, Traces, Silkscreen, Sockets)
    // =========================================================================
    const pcbGroup = new THREE.Group()
    const pcbGeo = track(new THREE.BoxGeometry(plateW - 0.1, 0.09, plateH - 0.1))
    const pcbSideMat = track(new THREE.MeshStandardMaterial({ color: 0x12161d, roughness: 0.55, metalness: 0.25 }))
    const pcbTopMat = track(
      new THREE.MeshStandardMaterial({
        map: pcbTextures.map,
        bumpMap: pcbTextures.bumpMap,
        bumpScale: 0.01,
        roughness: 0.8,
        roughnessMap: pcbTextures.roughnessMap,
        metalness: 0.28,
      })
    )
    const pcbMesh = new THREE.Mesh(pcbGeo, [pcbSideMat, pcbSideMat, pcbTopMat, pcbTopMat, pcbSideMat, pcbSideMat])
    pcbMesh.castShadow = true
    pcbMesh.receiveShadow = true
    pcbGroup.add(pcbMesh)

    const padGeo = track(new THREE.BoxGeometry(0.18, 0.02, 0.07))
    const padMat = track(new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.2, metalness: 0.9 }))
    const padMesh = new THREE.InstancedMesh(padGeo, padMat, count)

    const diodeGeo = track(new THREE.BoxGeometry(0.1, 0.03, 0.06))
    const diodeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf4f4f6,
        emissive: accentHex,
        emissiveIntensity: 0.35,
        roughness: 0.3,
      })
    )
    const diodeMesh = new THREE.InstancedMesh(diodeGeo, diodeMat, count)

    const socketGeo = track(new THREE.BoxGeometry(0.32, 0.08, 0.16))
    const socketMat = track(new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65, metalness: 0.1 }))
    const socketMesh = new THREE.InstancedMesh(socketGeo, socketMat, count)

    layout.keys.forEach((k, i) => {
      const cx = (k.x + k.w / 2 - layout.width / 2) * unitScale
      const cz = (k.y + 0.5 - layout.height / 2) * unitScale
      dummy.scale.set(1, 1, 1)

      dummy.position.set(cx, 0.055, cz)
      dummy.updateMatrix()
      padMesh.setMatrixAt(i, dummy.matrix)

      dummy.position.set(cx, 0.06, cz + 0.2)
      dummy.updateMatrix()
      diodeMesh.setMatrixAt(i, dummy.matrix)

      dummy.position.set(cx, -0.07, cz)
      dummy.updateMatrix()
      socketMesh.setMatrixAt(i, dummy.matrix)
    })
    padMesh.instanceMatrix.needsUpdate = true
    diodeMesh.instanceMatrix.needsUpdate = true
    socketMesh.instanceMatrix.needsUpdate = true
    pcbGroup.add(padMesh, diodeMesh, socketMesh)

    // Metallic USB-C Port on top-left rear edge
    const usbOuterGeo = track(new THREE.BoxGeometry(0.76, 0.24, 0.52))
    const usbOuterMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xb4b8c2,
        roughness: 0.26,
        metalness: 0.88,
        bumpMap: brushedMetal.bumpMap,
        bumpScale: 0.008,
      })
    )
    const usbOuter = new THREE.Mesh(usbOuterGeo, usbOuterMat)
    usbOuter.position.set(-plateW * 0.34, 0.14, -plateH / 2 + 0.18)
    pcbGroup.add(usbOuter)

    const usbPortHoleGeo = track(new THREE.BoxGeometry(0.56, 0.12, 0.06))
    const usbPortHoleMat = track(new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.8 }))
    const usbPortHole = new THREE.Mesh(usbPortHoleGeo, usbPortHoleMat)
    usbPortHole.position.set(-plateW * 0.34, 0.14, -plateH / 2 - 0.07)
    pcbGroup.add(usbPortHole)
    rootGroup.add(pcbGroup)

    // =========================================================================
    // LAYER 4 (05): Bead-Blasted Anodized CNC Aluminum Case + Brass Weight + Rubber Feet
    // =========================================================================
    const caseGroup = new THREE.Group()
    const caseFinish = getCaseFinish(build.baseKit, isDark)
    const caseMat = track(
      new THREE.MeshStandardMaterial({
        color: caseFinish.color,
        roughness: caseFinish.roughness,
        roughnessMap: anodizedMetal.roughnessMap,
        bumpMap: anodizedMetal.bumpMap,
        bumpScale: 0.01,
        metalness: caseFinish.metalness,
      })
    )

    const outerShape = createRoundedRectShape(caseW, caseH, 0.28)
    const wallThickness = 0.38
    const innerHole = new THREE.Path()
    const iw = caseW - wallThickness * 2
    const ih = caseH - wallThickness * 2
    innerHole.moveTo(-iw / 2, -ih / 2)
    innerHole.lineTo(iw / 2, -ih / 2)
    innerHole.lineTo(iw / 2, ih / 2)
    innerHole.lineTo(-iw / 2, ih / 2)
    innerHole.closePath()
    outerShape.holes.push(innerHole)

    const wallGeo = track(
      new THREE.ExtrudeGeometry(outerShape, {
        depth: 0.52,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.05,
        bevelSegments: 3,
      })
    )
    wallGeo.rotateX(-Math.PI / 2)
    const wallMesh = new THREE.Mesh(wallGeo, caseMat)
    wallMesh.position.y = -0.18
    wallMesh.castShadow = true
    wallMesh.receiveShadow = true
    caseGroup.add(wallMesh)

    const floorShape = createRoundedRectShape(caseW - 0.08, caseH - 0.08, 0.24)
    const floorGeo = track(
      new THREE.ExtrudeGeometry(floorShape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 2,
      })
    )
    floorGeo.rotateX(-Math.PI / 2)
    const floorMesh = new THREE.Mesh(floorGeo, caseMat)
    floorMesh.position.y = -0.34
    floorMesh.receiveShadow = true
    caseGroup.add(floorMesh)

    // Brushed brass bottom weight bar
    const weightGeo = track(new THREE.BoxGeometry(caseW * 0.56, 0.07, caseH * 0.38))
    const weightMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xc59b48,
        roughness: 0.26,
        roughnessMap: brushedMetal.roughnessMap,
        bumpMap: brushedMetal.bumpMap,
        bumpScale: 0.01,
        metalness: 0.92,
      })
    )
    const weightMesh = new THREE.Mesh(weightGeo, weightMat)
    weightMesh.position.y = -0.36
    caseGroup.add(weightMesh)

    // 4 rubber feet pads underneath the case
    const footGeo = track(new THREE.BoxGeometry(0.9, 0.06, 0.28))
    const footMat = track(new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.92, metalness: 0.0 }))
    const footOffsets = [
      [-caseW * 0.38, -0.39, -caseH * 0.36],
      [caseW * 0.38, -0.39, -caseH * 0.36],
      [-caseW * 0.38, -0.39, caseH * 0.36],
      [caseW * 0.38, -0.39, caseH * 0.36],
    ]
    footOffsets.forEach(([fx, fy, fz]) => {
      const foot = new THREE.Mesh(footGeo, footMat)
      foot.position.set(fx, fy, fz)
      caseGroup.add(foot)
    })

    // Mounting details (Gasket strips vs Top Mount standoffs)
    const isGasket = mountingLabel.toLowerCase().includes('gasket') || mountingLabel.toLowerCase().includes('lattice')
    const mountMat = track(
      new THREE.MeshStandardMaterial({
        color: isGasket ? accentHex : 0xd4a359,
        roughness: isGasket ? 0.85 : 0.26,
        metalness: isGasket ? 0.05 : 0.88,
      })
    )
    const mountGeo = track(
      isGasket ? new THREE.BoxGeometry(0.95, 0.08, 0.16) : new THREE.CylinderGeometry(0.11, 0.11, 0.16, 16)
    )
    const mountPositions = [
      [-caseW * 0.32, 0.38, -caseH / 2 + 0.22],
      [0, 0.38, -caseH / 2 + 0.22],
      [caseW * 0.32, 0.38, -caseH / 2 + 0.22],
      [-caseW * 0.32, 0.38, caseH / 2 - 0.22],
      [0, 0.38, caseH / 2 - 0.22],
      [caseW * 0.32, 0.38, caseH / 2 - 0.22],
    ]
    mountPositions.forEach(([mx, my, mz]) => {
      const m = new THREE.Mesh(mountGeo, mountMat)
      m.position.set(mx, my, mz)
      caseGroup.add(m)
    })
    rootGroup.add(caseGroup)

    const layers = [keycapGroup, switchGroup, plateGroup, pcbGroup, caseGroup]
    const assembledY = [0.76, 0.36, 0.22, 0.02, -0.26]
    const explodedY = [3.75, 2.35, 1.05, -0.25, -1.65]

    let explodeProgress = 1
    let frameId = 0

    const animate = () => {
      frameId = window.requestAnimationFrame(animate)
      const targetProgress = explodedRef.current ? 1 : 0
      explodeProgress += (targetProgress - explodeProgress) * 0.12

      const activeIdx = hoveredLayerRef.current
      layers.forEach((group, idx) => {
        const baseTarget = assembledY[idx] + (explodedY[idx] - assembledY[idx]) * explodeProgress
        const hoverBoost = activeIdx === idx ? 0.36 : 0
        group.position.y += (baseTarget + hoverBoost - group.position.y) * 0.16
      })

      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect
        if (w > 0 && h > 0) {
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          renderer.setSize(w, h)
        }
      }
    })
    resizeObserver.observe(container)

    return () => {
      window.cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      controls.dispose()
      disposables.forEach((d) => d.dispose?.())
      envRT.dispose()
      roomEnv.dispose()
      pmremGenerator.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [open, build, mountingLabel, switchTypeLabel])

  const handleResetView = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(...DEFAULT_CAM_POS)
      controlsRef.current.target.set(0, 0.55, 0)
      controlsRef.current.update()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
      className="build-dialog m-auto max-h-none w-[min(72rem,calc(100%-1.5rem))] max-w-none overflow-visible bg-transparent p-0 text-foreground"
    >
      {open && build && (
        <div className="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-xs border border-border bg-background">
          {/* Header */}
          <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
            <h2 className="min-w-0 truncate text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              {build.buildName}
            </h2>
            <div className="flex items-center gap-4">
              <span className="font-mono-tech hidden text-sm font-semibold text-foreground tabular-nums sm:inline">
                {formatIDR(build.estimatedCost)}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close 3D preview"
                className="grid size-9 place-items-center rounded-xs border border-border text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </div>

          {/* Main Grid: 3D Viewport + Numbered Callout Legend */}
          <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-12">
            {/* 3D Canvas Column */}
            <div className="relative flex flex-col border-b border-border lg:col-span-8 lg:border-r lg:border-b-0">
              <div
                ref={mountRef}
                className="h-[360px] w-full cursor-grab active:cursor-grabbing sm:h-[460px] lg:h-[540px]"
              />

              {/* Minimal Bottom Controls Bar */}
              <div className="flex items-center justify-end gap-2 border-t border-border bg-surface px-5 py-3">
                <button
                  type="button"
                  onClick={() => setIsExploded((v) => !v)}
                  className="rounded-xs border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover"
                >
                  {isExploded ? 'Assemble' : 'Explode'}
                </button>
                <button
                  type="button"
                  onClick={handleResetView}
                  className="rounded-xs border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
                >
                  Reset View
                </button>
              </div>
            </div>

            {/* Numbered Spec Callout Legend */}
            <aside className="flex flex-col bg-background lg:col-span-4">
              <div className="border-b border-border px-5 py-3.5">
                <p className="font-mono-tech text-[11px] font-semibold tracking-wider text-foreground uppercase">
                  Layer Breakdown
                </p>
              </div>
              <ol className="divide-y divide-border">
                {legendItems.map((item) => {
                  const isHovered = hoveredLayer === item.id
                  return (
                    <li
                      key={item.code}
                      onMouseEnter={() => setHoveredLayer(item.id)}
                      onMouseLeave={() => setHoveredLayer(null)}
                      className={`cursor-default px-5 py-4 transition-colors ${
                        isHovered ? 'bg-surface-hover' : 'hover:bg-surface/60'
                      }`}
                    >
                      <div className="flex items-baseline gap-2.5">
                        <span
                          className={`font-mono-tech text-[11px] font-semibold ${
                            isHovered ? 'text-accent' : 'text-muted-foreground'
                          }`}
                        >
                          {item.code}.
                        </span>
                        <div className="min-w-0">
                          <p className="font-mono-tech text-[11px] tracking-wider text-muted-foreground uppercase">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-sm font-medium text-foreground">{item.value}</p>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </aside>
          </div>
        </div>
      )}
    </dialog>
  )
}
