import React, { useEffect, useRef } from "react"
import * as THREE from "three"
import { sampleAccurateLogoRelief } from "@/lib/particleSculptures"
import { soundEngine } from "@/lib/soundEngine"

interface MutantUniverseCanvasProps {
  /** Normalized document scroll progress (0 = Hero top, 1 = bottom of page). */
  scrollProgressRef: React.MutableRefObject<number>
  theme: "dark" | "light"
  introDone?: boolean
}

const HERO_PARTICLE_TARGET = 52000
const AMBIENT_DUST_COUNT = 6500
const INTRO_SECONDS = 2.2

/**
 * Spatial 3D Camera Flight driven by scrolling down the main sections:
 * 0.00 (Hero): Front-and-center framing with 3D Mutant MMA Logo anchored strictly on the right half
 * 0.16 (Fly Inside): Camera flies straight THROUGH the parting Hero Logo
 * 0.36 (Bank Left): Camera sweeps LEFT through the glowing Hex-Light arena
 * 0.62 (Dive Deeper): Camera dives DEEPER down the architectural corridor
 * 0.85 (Sweep Right): Camera sweeps RIGHT over the Dehradun Sanctum
 * 1.00 (Bottom): Poised to loop cleanly back to Hero
 */
const CAMERA_WAYPOINTS = [
  new THREE.Vector3(0.0, 0.12, 8.4),
  new THREE.Vector3(1.4, 0.12, -8.0),
  new THREE.Vector3(-18.0, 0.3, -34.0),
  new THREE.Vector3(-2.0, 0.22, -68.0),
  new THREE.Vector3(18.5, 0.32, -46.0),
  new THREE.Vector3(12.0, 0.25, -18.0),
]

const LOOK_WAYPOINTS = [
  new THREE.Vector3(0.0, 0.05, 0.0),
  new THREE.Vector3(-4.0, 0.08, -26.0),
  new THREE.Vector3(-16.0, 0.05, -56.0),
  new THREE.Vector3(4.0, 0.05, -88.0),
  new THREE.Vector3(16.0, 0.05, -62.0),
  new THREE.Vector3(4.0, 0.08, -28.0),
]

const LOGO_VERTEX_SHADER = /* glsl */ `
  attribute float aLum;
  attribute float aSeed;

  uniform float uTime;
  uniform float uIntro;
  uniform float uScrollOut;
  uniform float uScale;
  uniform float uPointerTiltX;
  uniform float uPointerTiltY;
  uniform vec3 uAnchor;
  uniform vec3 uRayOrigin;
  uniform vec3 uRayDir;
  uniform float uPointerActive;
  uniform float uHoverRadius;
  uniform vec3 uShockOrigin;
  uniform float uShockRadius;
  uniform float uShockStrength;
  uniform float uPixelRatio;

  varying float vLum;
  varying float vDisplace;
  varying float vFade;

  void main() {
    vLum = aLum;

    vec3 p = position * uScale;

    // Slow, gentle sculptural tilt toward pointer
    float ry = sin(uTime * 0.32) * 0.05 + uPointerTiltX * 0.14;
    float rx = cos(uTime * 0.26) * 0.025 - uPointerTiltY * 0.09;
    float cy = cos(ry);
    float sy = sin(ry);
    float cx = cos(rx);
    float sx = sin(rx);

    // Rotate Y then X
    p = vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
    p = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx);

    // Subtle slow chalk shimmer (keeps lettering crisp)
    float phase = uTime * 0.9 + aSeed * 6.2831;
    p += vec3(sin(phase), cos(phase * 0.85), sin(phase * 0.95)) * 0.006;

    // Ignite intro: chalk vortex condenses into the exact Gorilla + M emblem
    float ie = 1.0 - pow(1.0 - clamp(uIntro, 0.0, 1.0), 3.0);
    float scatter = 1.0 - ie;
    if (scatter > 0.0005) {
      float tw = scatter * scatter * (5.5 + aSeed * 4.0);
      float ct = cos(tw);
      float st = sin(tw);
      p = vec3(p.x * ct - p.z * st, p.y, p.x * st + p.z * ct);
      vec3 burst = normalize(vec3(
        sin(aSeed * 41.3 + 1.1),
        cos(aSeed * 27.7) * 0.75,
        cos(aSeed * 53.1 + 0.5)
      ));
      p += burst * scatter * (6.5 + aSeed * 11.0);
    }

    // Stage 2 Scroll-Out: once zoomed & centered, particles explode/scatter radially outward into the universe
    float sOut = clamp(uScrollOut, 0.0, 1.0);
    if (sOut > 0.001) {
      float twist = sOut * sOut * (2.6 + aSeed * 3.8);
      float ct = cos(twist);
      float st = sin(twist);
      p = vec3(p.x * ct - p.y * st, p.x * st + p.y * ct, p.z);
      vec3 radial = normalize(vec3(
        p.x + sin(aSeed * 37.1) * 0.85,
        p.y + cos(aSeed * 29.3) * 0.85,
        0.45 + aSeed * 0.55
      ) + 0.0001);
      p += radial * (sOut * sOut * (7.5 + aSeed * 9.5));
      p.z += sOut * (4.2 + aSeed * 5.0);
    }
    vFade = (1.0 - smoothstep(0.28, 0.94, sOut)) * smoothstep(0.0, 0.25, uIntro);

    vec3 worldPos = uAnchor + p;

    // Slow, weightless cursor hover parting
    float displaceMag = 0.0;
    if (uPointerActive > 0.001 && sOut < 0.5) {
      vec3 toP = worldPos - uRayOrigin;
      float proj = dot(toP, uRayDir);
      if (proj > 0.5) {
        vec3 closest = uRayOrigin + uRayDir * proj;
        vec3 perp = worldPos - closest;
        float dist = length(perp);
        if (dist < uHoverRadius) {
          float falloff = smoothstep(uHoverRadius, 0.04, dist);
          float push = pow(falloff, 1.35) * (uHoverRadius * 0.58) * uPointerActive;
          vec3 radialDir = dist > 0.0001 ? normalize(perp) : vec3(0.0, 1.0, 0.0);
          vec3 swirl = normalize(cross(uRayDir, radialDir) + 0.0001);
          worldPos += radialDir * push + swirl * (falloff * 0.09 * uPointerActive);
          displaceMag = falloff * uPointerActive;
        }
      }
    }

    // Strike shockwave on swipe / click
    if (uShockStrength > 0.005 && sOut < 0.5) {
      vec3 sVec = worldPos - uShockOrigin;
      float sDist = length(sVec);
      float ring = exp(-pow((sDist - uShockRadius) * 2.2, 2.0));
      vec3 sDir = sDist > 0.001 ? normalize(sVec) : vec3(0.0, 0.0, 1.0);
      worldPos += sDir * (ring * uShockStrength * (0.55 + aSeed * 0.65));
      displaceMag = max(displaceMag, ring * uShockStrength);
    }
    vDisplace = clamp(displaceMag, 0.0, 1.0);

    vec4 mvPosition = viewMatrix * vec4(worldPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depthScale = clamp(10.8 / max(1.6, -mvPosition.z), 0.55, 2.1);
    float brightBoost = mix(0.88, 1.18, smoothstep(0.5, 0.92, aLum));
    gl_PointSize = (1.15 + aSeed * 0.45) * depthScale * brightBoost * (1.0 + vDisplace * 0.85) * uPixelRatio;
  }
`

const LOGO_FRAGMENT_SHADER = /* glsl */ `
  uniform float uLightMode;
  varying float vLum;
  varying float vDisplace;
  varying float vFade;

  void main() {
    if (vFade < 0.01) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float softDot = smoothstep(0.5, 0.14, d);
    // Subtle backlit silver-grey mist halo radiating ONLY from hover-displaced particles
    float hoverHalo = exp(-d * d * 7.2) * vDisplace * 0.55;
    float shape = clamp(softDot + hoverHalo, 0.0, 1.0);

    // Crisp contrast between Silverback Gorilla (mid lum) and stark Lightning M / lettering (high lum)
    float tier = smoothstep(0.32, 0.88, vLum);

    // Dark Mode: Silverback Stone Gorilla (#9E9A90) + Stark Hex-White M + Subtle Silver-Grey Hover Luminescence
    vec3 darkGorilla = vec3(0.56, 0.55, 0.53);
    vec3 darkBright  = vec3(0.97, 0.97, 0.96);
    vec3 darkCol     = mix(darkGorilla, darkBright, tier);
    vec3 silverMist  = vec3(0.84, 0.88, 0.93);
    vec3 silverCore  = vec3(0.96, 0.98, 1.0);
    vec3 darkGlowCol = mix(silverMist, silverCore, smoothstep(0.35, 0.05, d));
    darkCol = mix(darkCol, darkGlowCol, vDisplace * 0.68);

    // Light Mode: Warm Graphite Gorilla + Deep Pad Ink M + Subtle Luminous Silver-Ash Hover Rim
    vec3 lightGorilla = vec3(0.45, 0.43, 0.39);
    vec3 lightBright  = vec3(0.04, 0.04, 0.05);
    vec3 lightCol     = mix(lightGorilla, lightBright, tier);
    vec3 lightGlowCol = vec3(0.62, 0.66, 0.72);
    lightCol = mix(lightCol, lightGlowCol, vDisplace * 0.56);

    vec3 finalCol = mix(darkCol, lightCol, uLightMode);
    float baseAlpha = mix(0.62, 0.96, tier);
    float glowBoost = vDisplace * 0.22;
    float alpha = shape * clamp(baseAlpha + glowBoost, 0.0, 1.0) * vFade;
    gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 0.98));
  }
`

const AMBIENT_DUST_VERTEX_SHADER = /* glsl */ `
  attribute float aPhase;
  attribute float aScale;
  uniform float uTime;
  uniform float uVelocity;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying float vWarmth;

  void main() {
    // Infinitely tile dust volume around the moving camera so the vacuum never empties
    vec3 box = vec3(64.0, 28.0, 90.0);
    vec3 drifted = position;
    drifted.x += sin(uTime * 0.2 + aPhase * 6.283) * 1.6;
    drifted.y += uTime * (0.16 + aScale * 0.2) + aPhase * 24.0;
    drifted.z += cos(uTime * 0.18 + aPhase * 9.42) * 1.6;

    vec3 rel = mod(drifted - cameraPosition + box * 0.5, box) - box * 0.5;
    vec3 worldPos = cameraPosition + rel;

    vec4 mv = viewMatrix * vec4(worldPos, 1.0);
    gl_Position = projectionMatrix * mv;

    float radial = length(rel.xz);
    float distFade = smoothstep(42.0, 6.0, radial) * smoothstep(0.8, 3.2, -mv.z);
    vAlpha = distFade * (0.18 + aScale * 0.28);
    vWarmth = aPhase;

    float speedBoost = 1.0 + min(1.2, abs(uVelocity) * 14.0);
    gl_PointSize = (1.0 + aScale * 1.5) * (13.0 / max(2.0, -mv.z)) * speedBoost * uPixelRatio;
  }
`

const AMBIENT_DUST_FRAGMENT_SHADER = /* glsl */ `
  uniform float uLightMode;
  varying float vAlpha;
  varying float vWarmth;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float mask = smoothstep(0.5, 0.05, d);
    vec3 darkDust = mix(vec3(0.722, 0.698, 0.651), vec3(0.95, 0.95, 0.94), step(0.45, vWarmth));
    vec3 lightDust = mix(vec3(0.42, 0.39, 0.34), vec3(0.11, 0.11, 0.13), step(0.45, vWarmth));
    vec3 col = mix(darkDust, lightDust, uLightMode);
    gl_FragColor = vec4(col, mask * vAlpha);
  }
`

const HEX_VERTEX_SHADER = /* glsl */ `
  attribute float aHex;
  attribute float aLayer;
  uniform float uIntro;
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uPointerWorld;
  uniform float uScrollPulse;
  varying float vA;

  void main() {
    float start = 0.08 + aHex * 0.55;
    float on = smoothstep(start, start + 0.06, uIntro);
    float flickerPhase = 1.0 - smoothstep(start + 0.06, start + 0.18, uIntro);
    float flick = step(0.45, fract(sin(floor(uTime * 22.0 + aHex * 97.0) * 43758.5453)));
    float lit = on * mix(1.0, flick, flickerPhase);

    // World-space position (after infinite lattice snapping to camera)
    vec4 worldPos = modelMatrix * vec4(position, 1.0);

    // Subtle reactive cursor spotlight & living ripple across the infinite hex vacuum cage
    float dCursor = length(worldPos.xz - uPointerWorld.xz);
    float cursorGlow = exp(-dCursor * 0.085) * (0.34 + 0.1 * sin(dCursor * 0.65 - uTime * 3.0)) * aLayer;
    float scrollGlow = uScrollPulse * 0.16 * aLayer;

    // 360-degree radial horizon fade around the camera so NO edge is EVER visible in any direction
    float radialDist = length(worldPos.xz - cameraPosition.xz);
    float radialFade = smoothstep(84.0, 22.0, radialDist);

    vec4 mv = viewMatrix * worldPos;
    gl_Position = projectionMatrix * mv;
    float depthFade = smoothstep(98.0, 10.0, -mv.z);
    vA = lit * (uOpacity * aLayer + cursorGlow + scrollGlow) * radialFade * depthFade;
  }
`

const HEX_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  varying float vA;
  void main() {
    gl_FragColor = vec4(uColor, vA);
  }
`

const HEX_RADIUS = 2.6
const HEX_DX = HEX_RADIUS * 1.5
const HEX_DZ = HEX_RADIUS * Math.sqrt(3)
// Exact seamless tiling periods of a flat-top hexagonal lattice
const HEX_PERIOD_X = HEX_DX * 2
const HEX_PERIOD_Z = HEX_DZ

/**
 * Builds a vast 360-degree radial hexagonal vacuum cage (upper ceiling + faint lower vacuum deck)
 * centered at (0, 0). Every frame, the mesh snaps by exact (HEX_PERIOD_X, HEX_PERIOD_Z) steps
 * to camera.position, creating a truly endless hexagonal vacuum with zero visible edges.
 */
function buildHexLightCeilingGeometry(): THREE.BufferGeometry {
  const verts: number[] = []
  const ids: number[] = []
  const layers: number[] = []

  const maxRadius = 92
  const rangeX = Math.ceil(maxRadius / HEX_DX)
  const rangeZ = Math.ceil(maxRadius / HEX_DZ)

  const planes = [
    { y: 8.2, weight: 1.0 },   // Overhead Rana Plaza hexagonal LED ceiling
    { y: -11.5, weight: 0.36 }, // Subtle lower vacuum reflection deck for 360° cage depth
  ]

  for (const plane of planes) {
    for (let gx = -rangeX; gx <= rangeX; gx++) {
      for (let gz = -rangeZ; gz <= rangeZ; gz++) {
        const cx = gx * HEX_DX
        const cz = gz * HEX_DZ + (gx % 2 !== 0 ? HEX_DZ * 0.5 : 0)
        if (cx * cx + cz * cz > maxRadius * maxRadius) continue

        const id = Math.abs(Math.sin(gx * 12.9898 + gz * 78.233) * 43758.5453) % 1
        for (let s = 0; s < 6; s++) {
          const a1 = (s * Math.PI) / 3
          const a2 = ((s + 1) * Math.PI) / 3
          verts.push(
            cx + Math.cos(a1) * HEX_RADIUS * 0.94,
            plane.y,
            cz + Math.sin(a1) * HEX_RADIUS * 0.94,
            cx + Math.cos(a2) * HEX_RADIUS * 0.94,
            plane.y,
            cz + Math.sin(a2) * HEX_RADIUS * 0.94
          )
          ids.push(id, id)
          layers.push(plane.weight, plane.weight)
        }
      }
    }
  }

  const geom = new THREE.BufferGeometry()
  geom.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3))
  geom.setAttribute("aHex", new THREE.Float32BufferAttribute(ids, 1))
  geom.setAttribute("aLayer", new THREE.Float32BufferAttribute(layers, 1))
  return geom
}

export const MutantUniverseCanvas: React.FC<MutantUniverseCanvasProps> = ({
  scrollProgressRef,
  theme,
  introDone = true,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const themeRef = useRef(theme)
  themeRef.current = theme
  const introDoneRef = useRef(introDone)
  introDoneRef.current = introDone

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let disposed = false
    let teardown: (() => void) | null = null
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const boot = async () => {
      const logo = await sampleAccurateLogoRelief("/media/ig-profile-logo.jpg", HERO_PARTICLE_TARGET)
      if (disposed) return
      teardown = setup(logo)
    }

    const setup = (logo: Awaited<ReturnType<typeof sampleAccurateLogoRelief>>) => {
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
      })
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      renderer.setPixelRatio(pixelRatio)
      renderer.setSize(container.clientWidth, container.clientHeight)
      renderer.setClearColor(0x060607, 1)
      container.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      scene.fog = new THREE.FogExp2(0x060607, 0.022)

      const camera = new THREE.PerspectiveCamera(
        48,
        container.clientWidth / Math.max(1, container.clientHeight),
        0.1,
        160
      )

      const cameraSpline = new THREE.CatmullRomCurve3(CAMERA_WAYPOINTS, false, "catmullrom", 0.5)
      const lookSpline = new THREE.CatmullRomCurve3(LOOK_WAYPOINTS, false, "catmullrom", 0.5)

      // HERO-ONLY 3D PARTICLE LOGO RELIEF (Anchored cleanly on the right half)
      const heroAnchor = new THREE.Vector3(3.05, 0.0, 0.0)
      let heroScale = 0.84
      let logoGeom: THREE.BufferGeometry | null = null
      let logoMat: THREE.ShaderMaterial | null = null

      const logoUniforms = {
        uTime: { value: 0 },
        uIntro: { value: reduced ? 1 : 0 },
        uScrollOut: { value: 0 },
        uScale: { value: 1 },
        uPointerTiltX: { value: 0 },
        uPointerTiltY: { value: 0 },
        uAnchor: { value: heroAnchor.clone() },
        uRayOrigin: { value: new THREE.Vector3(0, 0, 10) },
        uRayDir: { value: new THREE.Vector3(0, 0, -1) },
        uPointerActive: { value: 0 },
        uHoverRadius: { value: 0.68 },
        uShockOrigin: { value: new THREE.Vector3() },
        uShockRadius: { value: 0 },
        uShockStrength: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uLightMode: { value: themeRef.current === "light" ? 1 : 0 },
      }

      let logoPointsMesh: THREE.Points | null = null
      if (logo) {
        const seeds = new Float32Array(logo.count)
        for (let i = 0; i < logo.count; i++) {
          seeds[i] = ((i * 2654435761) >>> 0) / 4294967296
        }
        logoGeom = new THREE.BufferGeometry()
        logoGeom.setAttribute("position", new THREE.BufferAttribute(logo.positions, 3))
        logoGeom.setAttribute("aLum", new THREE.BufferAttribute(logo.luminance, 1))
        logoGeom.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1))
        logoGeom.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 30)

        logoMat = new THREE.ShaderMaterial({
          vertexShader: LOGO_VERTEX_SHADER,
          fragmentShader: LOGO_FRAGMENT_SHADER,
          uniforms: logoUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.NormalBlending,
        })
        logoPointsMesh = new THREE.Points(logoGeom, logoMat)
        logoPointsMesh.frustumCulled = false
        scene.add(logoPointsMesh)
      }

      // Live Moving Background Layer 1: Ambient Arena Chalk Dust
      const ambPositions = new Float32Array(AMBIENT_DUST_COUNT * 3)
      const ambPhases = new Float32Array(AMBIENT_DUST_COUNT)
      const ambScales = new Float32Array(AMBIENT_DUST_COUNT)
      for (let i = 0; i < AMBIENT_DUST_COUNT; i++) {
        ambPositions[i * 3] = (Math.random() - 0.5) * 86
        ambPositions[i * 3 + 1] = (Math.random() - 0.5) * 26
        ambPositions[i * 3 + 2] = Math.random() * 124 - 108
        ambPhases[i] = Math.random()
        ambScales[i] = Math.random()
      }
      const ambGeom = new THREE.BufferGeometry()
      ambGeom.setAttribute("position", new THREE.BufferAttribute(ambPositions, 3))
      ambGeom.setAttribute("aPhase", new THREE.BufferAttribute(ambPhases, 1))
      ambGeom.setAttribute("aScale", new THREE.BufferAttribute(ambScales, 1))
      const ambUniforms = {
        uTime: { value: 0 },
        uVelocity: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uLightMode: { value: themeRef.current === "light" ? 1 : 0 },
      }
      const ambMat = new THREE.ShaderMaterial({
        vertexShader: AMBIENT_DUST_VERTEX_SHADER,
        fragmentShader: AMBIENT_DUST_FRAGMENT_SHADER,
        uniforms: ambUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      })
      const ambientDust = new THREE.Points(ambGeom, ambMat)
      ambientDust.frustumCulled = false
      scene.add(ambientDust)

      // Live Moving Background Layer 2: Rana Plaza Hexagonal Ceiling Grid
      const hexGeom = buildHexLightCeilingGeometry()
      const hexUniforms = {
        uIntro: { value: reduced ? 1 : 0 },
        uTime: { value: 0 },
        uOpacity: { value: 0.16 },
        uColor: { value: new THREE.Color(0xf5f5f3) },
        uPointerWorld: { value: new THREE.Vector3(0, 8.2, -12) },
        uScrollPulse: { value: 0 },
      }
      const hexMat = new THREE.ShaderMaterial({
        vertexShader: HEX_VERTEX_SHADER,
        fragmentShader: HEX_FRAGMENT_SHADER,
        uniforms: hexUniforms,
        transparent: true,
        depthWrite: false,
      })
      const hexCeiling = new THREE.LineSegments(hexGeom, hexMat)
      hexCeiling.frustumCulled = false
      scene.add(hexCeiling)

      // Pointer & Shockwave State (heavily damped for slow, graceful hover motion)
      const pointerNdc = new THREE.Vector2(0, 0)
      const prevPointerNdc = new THREE.Vector2(0, 0)
      const raycaster = new THREE.Raycaster()
      const smoothRayOrigin = new THREE.Vector3(0, 0, 10)
      const smoothRayDir = new THREE.Vector3(0, 0, -1)
      let pointerInside = false
      let pointerActiveSmooth = 0
      let tiltXSmooth = 0
      let tiltYSmooth = 0
      let shockAge = 99
      let shockActive = false

      const fireShockAt = (origin: THREE.Vector3, strength: number) => {
        logoUniforms.uShockOrigin.value.copy(origin)
        logoUniforms.uShockRadius.value = 0.05
        logoUniforms.uShockStrength.value = Math.min(1.4, strength)
        shockAge = 0
        shockActive = true
        soundEngine.playStrikeThud(strength)
      }

      const onPointerMove = (ev: PointerEvent) => {
        const rect = container.getBoundingClientRect()
        const nx = ((ev.clientX - rect.left) / rect.width) * 2 - 1
        const ny = -((ev.clientY - rect.top) / rect.height) * 2 + 1
        const dx = nx - prevPointerNdc.x
        const dy = ny - prevPointerNdc.y
        const speed = Math.sqrt(dx * dx + dy * dy)
        prevPointerNdc.set(nx, ny)
        pointerNdc.set(nx, ny)
        pointerInside = true

        if (scrollProgressRef.current < 0.12 && speed > 0.16 && shockAge > 0.35) {
          raycaster.setFromCamera(pointerNdc, camera)
          if (raycaster.ray.distanceToPoint(heroAnchor) < 3.5) {
            const dist = camera.position.distanceTo(heroAnchor)
            const hit = raycaster.ray.origin
              .clone()
              .add(raycaster.ray.direction.clone().multiplyScalar(dist))
            fireShockAt(hit, Math.min(1.15, speed * 3.2))
          }
        }
      }

      const onPointerDown = (ev: PointerEvent) => {
        if (scrollProgressRef.current >= 0.12) return
        const target = ev.target as HTMLElement | null
        if (target?.closest("button,a,input,select,label,textarea")) return
        const rect = container.getBoundingClientRect()
        pointerNdc.set(
          ((ev.clientX - rect.left) / rect.width) * 2 - 1,
          -((ev.clientY - rect.top) / rect.height) * 2 + 1
        )
        raycaster.setFromCamera(pointerNdc, camera)
        if (raycaster.ray.distanceToPoint(heroAnchor) < 3.6) {
          const dist = camera.position.distanceTo(heroAnchor)
          const hit = raycaster.ray.origin
            .clone()
            .add(raycaster.ray.direction.clone().multiplyScalar(dist))
          fireShockAt(hit, 1.05)
        }
      }

      const onPointerLeave = () => {
        pointerInside = false
      }

      const onTouchMove = (ev: TouchEvent) => {
        if (ev.touches.length !== 1) return
        const t = ev.touches[0]
        const rect = container.getBoundingClientRect()
        const nx = ((t.clientX - rect.left) / rect.width) * 2 - 1
        const ny = -((t.clientY - rect.top) / rect.height) * 2 + 1
        prevPointerNdc.set(nx, ny)
        pointerNdc.set(nx, ny)
        pointerInside = true
      }

      const onTouchEnd = () => {
        pointerInside = false
      }

      window.addEventListener("pointermove", onPointerMove, { passive: true })
      window.addEventListener("pointerdown", onPointerDown, { passive: true })
      window.addEventListener("touchmove", onTouchMove, { passive: true })
      window.addEventListener("touchend", onTouchEnd, { passive: true })
      document.addEventListener("mouseleave", onPointerLeave)

      const onResize = () => {
        const w = container.clientWidth
        const h = Math.max(1, container.clientHeight)
        camera.aspect = w / h
        camera.fov = w < 640 ? 56 : 48
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
        const aspect = w / h
        if (w < 640 && aspect < 0.85) {
          // Portrait Phone (375..430px): centered cleanly below top bar & above hero text
          heroScale = 0.44
          heroAnchor.set(0.0, 1.48, 0)
        } else if (aspect < 0.95) {
          // Portrait Tablet (768x1024): centered in upper half without clipping header
          heroScale = 0.46
          heroAnchor.set(0.0, 1.12, 0)
        } else if (aspect < 1.25) {
          heroScale = 0.64
          heroAnchor.set(2.15, 0.05, 0)
        } else {
          heroScale = 0.84
          heroAnchor.set(3.05, 0.0, 0)
        }
        logoUniforms.uAnchor.value.copy(heroAnchor)
        logoUniforms.uScale.value = heroScale
      }

      let smoothScroll = scrollProgressRef.current
      let smoothHeroExit = 0
      let scatterWhooshFired = false
      let scrollPulseSmooth = 0
      const centerTarget = new THREE.Vector3(0, 0.08, 2.35)
      const dynamicAnchor = new THREE.Vector3()
      const ceilingPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 8.2)
      const ceilingHit = new THREE.Vector3(0, 8.2, -12)
      const smoothCeilingHit = new THREE.Vector3(0, 8.2, -12)
      let lightBlend = themeRef.current === "light" ? 1 : 0
      const darkBgCol = new THREE.Color(0x060607)
      const lightBgCol = new THREE.Color(0xf3f0e8)
      const currentBgCol = darkBgCol.clone().lerp(lightBgCol, lightBlend)
      const darkHexCol = new THREE.Color(0xf5f5f3)
      const lightHexCol = new THREE.Color(0x1f1e1b)
      let introShockFired = reduced
      let introElapsed = reduced ? INTRO_SECONDS : 0
      let rafId = 0
      const clock = new THREE.Clock()
      const camPos = new THREE.Vector3()
      const lookPos = new THREE.Vector3()

      onResize()
      window.addEventListener("resize", onResize)

      const animate = () => {
        rafId = requestAnimationFrame(animate)
        const dt = Math.min(0.05, clock.getDelta())
        const elapsed = clock.elapsedTime

        if (introDoneRef.current) {
          introElapsed += dt
        }
        const intro = reduced ? 1 : THREE.MathUtils.clamp(introElapsed / INTRO_SECONDS, 0, 1)
        logoUniforms.uIntro.value = intro
        hexUniforms.uIntro.value = intro
        hexUniforms.uTime.value = elapsed
        if (!introShockFired && intro >= 0.96) {
          introShockFired = true
          fireShockAt(heroAnchor, 0.95)
        }

        const targetS = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1)
        const velocity = targetS - smoothScroll
        smoothScroll += velocity * Math.min(1, dt * 6.5)

        // Exact Hero-height exit choreography:
        // Phase 1 (0.00..0.42): Logo zooms in & glides from right anchor into exact screen center
        // Phase 2 (0.36..0.88): Centered logo particles scatter radially outward & fade to 0
        // Phase 3 (>= 0.90): Completely hidden before Section 02 (#story) arrives
        const heroExitTarget = THREE.MathUtils.clamp(
          window.scrollY / Math.max(1, window.innerHeight * 0.82),
          0,
          1
        )
        smoothHeroExit += (heroExitTarget - smoothHeroExit) * Math.min(1, dt * 8.5)
        const centerEase = THREE.MathUtils.smoothstep(smoothHeroExit, 0.0, 0.42)
        const scatterT = THREE.MathUtils.smoothstep(smoothHeroExit, 0.36, 0.88)

        if (!scatterWhooshFired && scatterT > 0.24) {
          scatterWhooshFired = true
          soundEngine.playWhoosh(0.95)
        } else if (scatterWhooshFired && scatterT < 0.1) {
          scatterWhooshFired = false
        }

        dynamicAnchor.lerpVectors(heroAnchor, centerTarget, centerEase)
        logoUniforms.uAnchor.value.copy(dynamicAnchor)
        logoUniforms.uScale.value = THREE.MathUtils.lerp(heroScale, heroScale * 1.4, centerEase)
        logoUniforms.uScrollOut.value = scatterT
        if (logoPointsMesh) {
          logoPointsMesh.visible = scatterT < 0.96
        }

        logoUniforms.uTime.value = elapsed
        ambUniforms.uTime.value = elapsed
        ambUniforms.uVelocity.value = velocity

        // Reactive ceiling pulse driven by scroll velocity & cursor spotlight
        const targetPulse = Math.min(1, Math.abs(velocity) * 28)
        scrollPulseSmooth += (targetPulse - scrollPulseSmooth) * Math.min(1, dt * 6.0)
        hexUniforms.uScrollPulse.value = scrollPulseSmooth

        // Camera glides smoothly through the 3D arena as you scroll sections
        cameraSpline.getPointAt(smoothScroll, camPos)
        lookSpline.getPointAt(smoothScroll, lookPos)

        const introEase = 1 - Math.pow(1 - intro, 3)
        const breathX = Math.sin(elapsed * 0.5) * 0.2 + pointerNdc.x * 0.28
        const breathY = Math.cos(elapsed * 0.4) * 0.14 + pointerNdc.y * 0.18
        camera.position.set(
          camPos.x + breathX,
          camPos.y + breathY,
          camPos.z + (1 - introEase) * 5.2 * (1 - scatterT)
        )
        camera.lookAt(lookPos.x + pointerNdc.x * 0.18, lookPos.y + pointerNdc.y * 0.14, lookPos.z)

        // Snap the hexagonal vacuum cage by exact lattice periods to camera.position -> truly infinite in 360°
        hexCeiling.position.x = Math.floor(camera.position.x / HEX_PERIOD_X) * HEX_PERIOD_X
        hexCeiling.position.z = Math.floor(camera.position.z / HEX_PERIOD_Z) * HEX_PERIOD_Z

        // Update reactive 3D hex ceiling spotlight under cursor
        raycaster.setFromCamera(pointerNdc, camera)
        if (raycaster.ray.intersectPlane(ceilingPlane, ceilingHit)) {
          smoothCeilingHit.lerp(ceilingHit, Math.min(1, dt * 4.5))
          hexUniforms.uPointerWorld.value.copy(smoothCeilingHit)
        } else {
          ceilingHit.set(lookPos.x + pointerNdc.x * 12, 8.2, lookPos.z)
          smoothCeilingHit.lerp(ceilingHit, Math.min(1, dt * 3.0))
          hexUniforms.uPointerWorld.value.copy(smoothCeilingHit)
        }

        // Slow, silky inertial damping on logo tilt & hover parting
        tiltXSmooth += (pointerNdc.x - tiltXSmooth) * Math.min(1, dt * 1.8)
        tiltYSmooth += (pointerNdc.y - tiltYSmooth) * Math.min(1, dt * 1.8)
        logoUniforms.uPointerTiltX.value = tiltXSmooth
        logoUniforms.uPointerTiltY.value = tiltYSmooth

        const wantPointer = pointerInside && intro > 0.85 && smoothHeroExit < 0.28 ? 1 : 0
        pointerActiveSmooth += (wantPointer - pointerActiveSmooth) * Math.min(1, dt * 2.0)
        logoUniforms.uPointerActive.value = pointerActiveSmooth
        if (pointerActiveSmooth > 0.002) {
          const rayLerp = Math.min(1, dt * 2.4)
          smoothRayOrigin.lerp(raycaster.ray.origin, rayLerp)
          smoothRayDir.lerp(raycaster.ray.direction, rayLerp).normalize()
          logoUniforms.uRayOrigin.value.copy(smoothRayOrigin)
          logoUniforms.uRayDir.value.copy(smoothRayDir)
        }

        if (shockActive) {
          shockAge += dt
          logoUniforms.uShockRadius.value += dt * 4.2
          logoUniforms.uShockStrength.value = Math.max(0, logoUniforms.uShockStrength.value - dt * 1.5)
          if (logoUniforms.uShockStrength.value <= 0.005) {
            shockActive = false
            logoUniforms.uShockStrength.value = 0
          }
        }

        // Smooth Dark <-> Light Theme Transition
        const targetLight = themeRef.current === "light" ? 1 : 0
        lightBlend += (targetLight - lightBlend) * Math.min(1, dt * 7.5)
        logoUniforms.uLightMode.value = lightBlend
        ambUniforms.uLightMode.value = lightBlend
        currentBgCol.copy(darkBgCol).lerp(lightBgCol, lightBlend)
        renderer.setClearColor(currentBgCol, 1)
        if (scene.fog instanceof THREE.FogExp2) scene.fog.color.copy(currentBgCol)
        hexUniforms.uColor.value.copy(darkHexCol).lerp(lightHexCol, lightBlend)
        hexUniforms.uOpacity.value = 0.15 + lightBlend * 0.05 + Math.sin(elapsed * 1.1) * 0.025

        renderer.render(scene, camera)
      }

      rafId = requestAnimationFrame(animate)

      return () => {
        cancelAnimationFrame(rafId)
        window.removeEventListener("pointermove", onPointerMove)
        window.removeEventListener("pointerdown", onPointerDown)
        window.removeEventListener("touchmove", onTouchMove)
        window.removeEventListener("touchend", onTouchEnd)
        document.removeEventListener("mouseleave", onPointerLeave)
        window.removeEventListener("resize", onResize)
        logoGeom?.dispose()
        logoMat?.dispose()
        ambGeom.dispose()
        ambMat.dispose()
        hexGeom.dispose()
        hexMat.dispose()
        renderer.dispose()
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement)
        }
      }
    }

    void boot()
    return () => {
      disposed = true
      teardown?.()
    }
  }, [scrollProgressRef])

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-0 h-full w-full select-none overflow-hidden transition-colors duration-300"
      style={{ backgroundColor: "var(--bg-void)" }}
      aria-label="Interactive 3D Mutant MMA Logo Relief and Live Arena Background"
    />
  )
}
