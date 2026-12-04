import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { sceneRefs } from '../components/canvas/sceneRefs'
import { beam } from './beam'
import type { Look } from './look'

/**
 * The water, the sky, the mist and the lights of the site's 3D scene, driven by one
 * `Look`. It began as a copy of the pitch's environment (src/components/canvas/
 * AbyssalEnvironment.tsx, which the pitch still uses and which is not edited); this one
 * adds a key light that can sit low, a light path on the water, a glow and a mist band
 * on the horizon, and haze lying on the water.
 */

/* ---------------- Water surface ---------------- */

const waterVert = /* glsl */ `
uniform float uTime;
varying vec3 vWorld;
varying vec3 vNormalW;
varying float vWave;
float wave(vec2 p){
  return sin(p.x*1.3 + uTime*0.9)*0.06 + sin(p.y*1.7 - uTime*1.2)*0.05 + sin((p.x+p.y)*0.6 + uTime*0.5)*0.08;
}
void main(){
  vec3 p = position;
  float w = wave(p.xy);
  p.z += w;
  vWave = w;
  vec4 wp = modelMatrix * vec4(p,1.0);
  vWorld = wp.xyz;
  float e = 0.08;
  float wx = wave(p.xy + vec2(e, 0.0));
  float wy = wave(p.xy + vec2(0.0, e));
  vec3 n = normalize(vec3(-(wx-w)/e, -(wy-w)/e, 1.0));
  vNormalW = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`
const waterFrag = /* glsl */ `
uniform float uTime;
uniform vec3 uDeep;
uniform vec3 uSky;
uniform vec3 uHorizon;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform float uSpecPow;
uniform float uSpec;
uniform float uSunPath;
uniform vec3 uFogCol;
uniform float uFogDensity;
uniform float uGlow;
uniform float uGlowTight;
uniform vec2 uBeam;
uniform vec2 uBeamFrom;
uniform float uBeamPow;
varying vec3 vWorld;
varying vec3 vNormalW;
varying float vWave;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
void main(){
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 N = normalize(vNormalW);
  // fine ripples the mesh is too coarse to carry: they break the light path into glitter
  vec2 q = vWorld.xz;
  vec3 rip = vec3(noise(q*5.0 + uTime*0.6) - 0.5, 0.0, noise(q*5.0 - uTime*0.5 + 7.0) - 0.5);
  N = normalize(N + rip * (0.10 + 0.22*uSunPath));
  bool fromBelow = dot(N, V) < 0.0;
  if (fromBelow) N = -N;
  float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
  vec3 R = reflect(-V, N);
  vec3 L = normalize(uSunDir);
  vec3 sky = mix(uHorizon, uSky, clamp(R.y*1.6, 0.0, 1.0));
  // the low light glows in the reflected sky, so the water facing it warms up
  sky += uSunCol * pow(max(dot(R, L), 0.0), 10.0) * 0.42 * uSunPath;
  vec3 col = mix(uDeep, sky, fres*0.85 + 0.1);
  float spec = pow(max(dot(R, L), 0.0), uSpecPow);
  col += mix(vec3(1.0, 0.9, 0.95), uSunCol, 0.2 + 0.8*uSunPath) * spec * uSpec;
  col += uSky * 0.08 * smoothstep(0.08, 0.14, vWave);
  // the boat's searchlights: a pool of warm light where they are aimed, longer the further out it falls,
  // and a faint path back to the lamps. The ripples break it into glitter.
  if (uBeamPow > 0.001) {
    vec2 bdir = uBeam - uBeamFrom;
    float reach = max(length(bdir), 0.001);
    bdir /= reach;
    vec2 bside = vec2(-bdir.y, bdir.x);
    vec2 bd = q - uBeam;
    float al = dot(bd, bdir) / (0.5 + 0.2 * reach);
    float ac = dot(bd, bside) / (0.3 + 0.07 * reach);
    float pool = exp(-0.5 * (al * al + ac * ac));
    float tt = dot(q - uBeamFrom, bdir) / reach;
    // the path from the lamps to the pool is drawn thin and bright: a blade of light laid on the water
    float pw = dot(q - uBeamFrom, bside) / (0.035 + 0.15 * clamp(tt, 0.0, 1.0));
    float path = exp(-pw * pw) * smoothstep(0.04, 0.22, tt) * (1.0 - smoothstep(0.78, 1.04, tt));
    float gn = noise(q * 11.0 + vec2(uTime * 0.9, -uTime * 0.7));
    float glit = 0.3 + 1.5 * gn * gn;
    float lit = (pool * 0.62 + path * 0.24) * glit * uBeamPow * (fromBelow ? 0.3 : 1.0);
    col += vec3(1.0, 0.86, 0.6) * lit;
    // the shield: slow rings on the water around the boat, moving outward and fading with distance
    float rd = length(q);
    float ring = smoothstep(0.9, 1.0, sin(rd * 7.5 - uTime * 1.25));
    ring *= smoothstep(1.0, 1.5, rd) * (1.0 - smoothstep(2.4, 4.4, rd));
    col += vec3(1.0, 0.52, 0.42) * ring * 0.11 * uBeamPow * (fromBelow ? 0.0 : 1.0);
  }
  // distance haze, so the water melts into the horizon
  float dist = length(cameraPosition - vWorld);
  float f = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);
  // far water takes the colour the sky has at the horizon in that direction, low light included,
  // so there is no hard line where the two meet
  vec3 toH = normalize(vec3(vWorld.x - cameraPosition.x, 0.0, vWorld.z - cameraPosition.z));
  float ag = max(dot(toH, normalize(vec3(L.x, 0.0, L.z))), 0.0);
  vec3 horizonCol = uFogCol + uSunCol * (pow(ag, uGlowTight) * 0.55 + pow(ag, uGlowTight * 9.0) * 0.9) * uGlow;
  col = mix(col, horizonCol, f);
  float alpha = fromBelow ? 0.72 : 0.9;
  gl_FragColor = vec4(col, mix(alpha, 1.0, f));
}
`

function WaterSurface({ look }: { look: Look }) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(look.water.deep) },
      uSky: { value: new THREE.Color(look.water.sky) },
      uHorizon: { value: new THREE.Color(look.water.horizon) },
      uSunDir: { value: new THREE.Vector3(...look.sun.dir).normalize() },
      uSunCol: { value: new THREE.Color(look.sun.color) },
      uSpecPow: { value: look.water.specPower },
      uSpec: { value: look.water.spec },
      uSunPath: { value: look.water.sunPath },
      uFogCol: { value: new THREE.Color(look.dome.mist > 0 ? look.dome.mistColor : look.fog.color) },
      uFogDensity: { value: look.fog.density * (look.haze > 0 ? 1.2 : 0.55) },
      uGlow: { value: look.dome.glow },
      uGlowTight: { value: look.dome.glowTight },
      uBeam: { value: new THREE.Vector2() },
      uBeamFrom: { value: new THREE.Vector2() },
      uBeamPow: { value: 0 },
    }),
    [look],
  )
  const mat = useRef<THREE.ShaderMaterial>(null)
  useFrame(({ clock }) => {
    // written to the material's own uniforms, so the values reach the shader whichever copy it holds
    const u = mat.current?.uniforms ?? uniforms
    u.uTime.value = clock.elapsedTime
    // the pool of light from the boat's searchlights (src/three/beam.ts); 0 where no boat aims them
    u.uBeam.value.set(beam.x, beam.z)
    u.uBeamFrom.value.set(beam.ox, beam.oz)
    u.uBeamPow.value = beam.ready ? beam.power : 0
  })
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} renderOrder={5}>
      <planeGeometry args={[140, 140, 140, 140]} />
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={waterVert} fragmentShader={waterFrag} transparent side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  )
}

/* ---------------- Sky dome ---------------- */

const domeVert = /* glsl */ `
varying vec3 vPos;
void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`
const domeFrag = /* glsl */ `
uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uBottom;
uniform vec3 uSunDir; uniform vec3 uSunCol; uniform float uGlow; uniform float uGlowTight;
uniform vec3 uMistCol; uniform float uMist; uniform float uDepth; uniform float uTime;
varying vec3 vPos;
void main(){
  vec3 d = normalize(vPos);
  float h = d.y;
  vec3 c = h > 0.0 ? mix(uMid, uTop, smoothstep(0.0, 0.7, h)) : mix(uMid, uBottom, smoothstep(0.0, -0.6, h));
  // soft light shafts from above once the camera is under water
  if (h > 0.1) {
    float a0 = atan(vPos.x, vPos.z);
    c += vec3(0.3, 0.55, 0.95) * pow(0.5 + 0.5*sin(a0*14.0 + uTime*0.15), 6.0) * smoothstep(0.1, 0.8, h) * 0.35 * uDepth;
  }
  // a band of mist along the horizon
  // (at the horizon itself the sky is the mist colour, which is also what far water fades to)
  c = mix(c, uMistCol, exp(-abs(h) * 9.0) * min(1.0, uMist * 2.0));
  // the low light: a wide warm glow and a tighter core, both hugging the horizon
  float a = max(dot(d, normalize(uSunDir)), 0.0);
  float low = exp(-max(h, 0.0) * 3.2);
  c += uSunCol * (pow(a, uGlowTight) * 0.55 + pow(a, uGlowTight * 9.0) * 0.9) * uGlow * low;
  gl_FragColor = vec4(c, 1.0);
}
`

function Dome({ look }: { look: Look }) {
  const u0 = useMemo(
    () => ({
      uTop: { value: new THREE.Color(look.dome.top) },
      uMid: { value: new THREE.Color(look.dome.mid) },
      uBottom: { value: new THREE.Color(look.dome.bottom) },
      uSunDir: { value: new THREE.Vector3(...look.sun.dir).normalize() },
      uSunCol: { value: new THREE.Color(look.sun.color) },
      uGlow: { value: look.dome.glow },
      uGlowTight: { value: look.dome.glowTight },
      uMistCol: { value: new THREE.Color(look.dome.mistColor) },
      uMist: { value: look.dome.mist },
      uDepth: { value: 0 },
      uTime: { value: 0 },
    }),
    [look],
  )
  // above the water the sky is the look's; as the camera goes under, it turns to the deep palette
  const pal = useMemo(
    () => ({
      top: new THREE.Color(look.dome.top),
      mid: new THREE.Color(look.dome.mid),
      bottom: new THREE.Color(look.dome.bottom),
      deepTop: new THREE.Color('#163a52'),
      deepMid: new THREE.Color('#0c1f2b'),
      deepBottom: new THREE.Color('#04090d'),
    }),
    [look],
  )
  const mat = useRef<THREE.ShaderMaterial>(null)
  useFrame(({ clock }) => {
    // the material keeps its own copy of the uniform list, so the numbers are written there
    const u = mat.current?.uniforms ?? u0
    const d = sceneRefs.depth01
    u.uDepth.value = d
    u.uTime.value = clock.elapsedTime
    u.uTop.value.copy(pal.top).lerp(pal.deepTop, d)
    u.uMid.value.copy(pal.mid).lerp(pal.deepMid, d)
    u.uBottom.value.copy(pal.bottom).lerp(pal.deepBottom, d)
    u.uGlow.value = look.dome.glow * (1 - d)
    u.uMist.value = look.dome.mist * (1 - d)
  })
  return (
    <mesh scale={[60, 60, 60]}>
      <sphereGeometry args={[1, 48, 32]} />
      <shaderMaterial ref={mat} uniforms={u0} vertexShader={domeVert} fragmentShader={domeFrag} side={THREE.BackSide} depthWrite={false} fog={false} />
    </mesh>
  )
}

/* ---------------- Haze lying on the water ---------------- */

const hazeVert = /* glsl */ `
varying vec3 vWorld;
void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }
`
const hazeFrag = /* glsl */ `
uniform float uTime; uniform float uAmt; uniform float uSeed;
uniform vec3 uCol; uniform vec3 uSunCol; uniform vec3 uSunDir;
varying vec3 vWorld;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ float a = 0.5; float s = 0.0; for (int i = 0; i < 4; i++){ s += a*noise(p); p = p*2.03 + 11.7; a *= 0.5; } return s; }
void main(){
  vec2 q = vWorld.xz * 0.16 + uSeed * 3.7;
  float n = fbm(q + vec2(uTime*0.012, -uTime*0.008));
  float wisps = smoothstep(0.34, 0.82, n);
  vec3 toCam = cameraPosition - vWorld;
  float dist = length(toCam);
  // clear close to the camera and around the boat; thick towards the horizon, then gone
  float nearFade = smoothstep(2.6, 9.0, dist);
  float farFade = 1.0 - smoothstep(34.0, 60.0, dist);
  float boat = smoothstep(1.6, 4.2, length(vWorld.xz));
  // warmer where the mist sits between the eye and the low light
  float toSun = pow(max(dot(normalize(-toCam), normalize(uSunDir)), 0.0), 3.0);
  vec3 col = mix(uCol, uSunCol, toSun * 0.3);
  float a = wisps * nearFade * farFade * boat * uAmt * (0.75 + toSun * 0.6);
  gl_FragColor = vec4(col, a);
}
`

function Haze({ look }: { look: Look }) {
  // a few thin sheets of mist at different heights: seen from low over the water they add up
  const layers = useMemo(() => [0.07, 0.16, 0.28, 0.44, 0.66, 0.95], [])
  const mats = useRef<(THREE.ShaderMaterial | null)[]>([])
  const uniforms = useMemo(
    () =>
      layers.map((_, i) => ({
        uTime: { value: 0 },
        uAmt: { value: look.haze * (0.2 - i * 0.022) },
        uSeed: { value: i + 1 },
        uCol: { value: new THREE.Color(look.dome.mistColor) },
        uSunCol: { value: new THREE.Color(look.sun.color) },
        uSunDir: { value: new THREE.Vector3(...look.sun.dir).normalize() },
      })),
    [look, layers],
  )
  useFrame(({ clock }) => {
    const above = 1 - Math.min(1, sceneRefs.depth01 * 3)
    uniforms.forEach((own, i) => {
      // the material keeps its own copy of the uniform list, so the numbers are written there
      const u = mats.current[i]?.uniforms ?? own
      u.uTime.value = clock.elapsedTime
      u.uAmt.value = look.haze * (0.2 - i * 0.022) * above
    })
  })
  if (look.haze <= 0) return null
  return (
    <>
      {layers.map((y, i) => (
        <mesh key={y} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} renderOrder={6 + i}>
          <planeGeometry args={[130, 130]} />
          <shaderMaterial
            ref={(m) => {
              mats.current[i] = m
            }}
            uniforms={uniforms[i]}
            vertexShader={hazeVert}
            fragmentShader={hazeFrag}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </>
  )
}

/* ---------------- Drifting specks ---------------- */

const partVert = /* glsl */ `
uniform float uTime; uniform float uPixelRatio; uniform float uDepth;
attribute float aSize; attribute float aPhase;
varying float vAlpha;
void main(){
  vec3 p = position;
  p.x += sin(uTime*0.25 + aPhase)*0.35;
  p.y += sin(uTime*0.18 + aPhase*1.7)*0.25 + uTime*0.02;
  p.y = mod(p.y + 6.0, 12.0) - 6.0;
  p.z += cos(uTime*0.22 + aPhase*0.6)*0.3;
  vec4 mv = modelViewMatrix * vec4(p,1.0);
  gl_PointSize = aSize * uPixelRatio * (14.0 / -mv.z);
  vAlpha = (0.25 + 0.75*uDepth) * smoothstep(-6.0, -1.0, p.y);
  gl_Position = projectionMatrix * mv;
}
`
const partFrag = /* glsl */ `
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  gl_FragColor = vec4(vec3(0.62, 0.72, 0.8), smoothstep(0.5, 0.1, d) * vAlpha * 0.5);
}
`

function Specks({ count = 1400 }: { count?: number }) {
  const { gl } = useThree()
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const size = new Float32Array(count)
    const phase = new Float32Array(count)
    // a fixed sequence, so every still is the same picture
    let s = 7
    const rnd = () => {
      s = (s * 16807) % 2147483647
      return s / 2147483647
    }
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * 26
      pos[i * 3 + 1] = (rnd() - 0.5) * 12
      pos[i * 3 + 2] = (rnd() - 0.5) * 26
      size[i] = 0.6 + rnd() * 2.2
      phase[i] = rnd() * Math.PI * 2
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1))
    return g
  }, [count])
  const u0 = useMemo(() => ({ uTime: { value: 0 }, uDepth: { value: 0 }, uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) } }), [gl])
  const mat = useRef<THREE.ShaderMaterial>(null)
  useFrame(({ clock }) => {
    // the material keeps its own copy of the uniform list, so the numbers are written there
    const u = mat.current?.uniforms ?? u0
    u.uTime.value = clock.elapsedTime
    u.uDepth.value = sceneRefs.depth01
  })
  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial ref={mat} uniforms={u0} vertexShader={partVert} fragmentShader={partFrag} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

/* ---------------- Lights and fog ---------------- */

function Lights({ look }: { look: Look }) {
  const { scene, gl } = useThree()
  const key = useRef<THREE.DirectionalLight>(null)
  const fogAbove = useMemo(() => new THREE.Color(look.fog.color), [look])
  const fogDeep = useMemo(() => new THREE.Color('#070f16'), [])
  useFrame(() => {
    const d = sceneRefs.depth01
    const fog = scene.fog as THREE.FogExp2 | null
    if (fog) {
      fog.density = look.fog.density + d * 0.075
      fog.color.copy(fogAbove).lerp(fogDeep, d)
    }
    if (key.current) key.current.intensity = look.sun.intensity * (1 - d * 0.55)
  })
  useEffect(() => {
    scene.fog = new THREE.FogExp2(look.fog.color, look.fog.density)
    gl.toneMappingExposure = look.exposure
    gl.shadowMap.enabled = look.sun.shadows
    gl.shadowMap.type = THREE.PCFSoftShadowMap
    return () => {
      scene.fog = null
    }
  }, [scene, gl, look])
  useEffect(() => {
    const l = key.current
    if (!l) return
    const cam = l.shadow.camera as THREE.OrthographicCamera
    cam.left = cam.bottom = -1.9
    cam.right = cam.top = 1.9
    cam.near = 0.5
    cam.far = 16
    cam.updateProjectionMatrix()
    l.shadow.mapSize.set(2048, 2048)
    l.shadow.bias = -0.0004
    l.shadow.normalBias = 0.012
    l.shadow.radius = 5
  }, [look])
  const sun = useMemo(() => new THREE.Vector3(...look.sun.dir).normalize().multiplyScalar(7), [look])
  return (
    <>
      <ambientLight intensity={look.ambient.intensity} color={look.ambient.color} />
      <hemisphereLight args={[look.hemi.sky, look.hemi.ground, look.hemi.intensity]} />
      <directionalLight ref={key} position={sun} intensity={look.sun.intensity} color={look.sun.color} castShadow={look.sun.shadows} />
      <pointLight position={look.rim.pos} intensity={look.rim.intensity} color={look.rim.color} distance={10} decay={2} />
      <pointLight position={look.under.pos} intensity={look.under.intensity} color={look.under.color} distance={10} decay={2} />
    </>
  )
}

/**
 * Lets the boat throw soft shadows on itself. The model's own file is shared with the
 * pitch and is not edited, so the flags are set from outside, on whatever is in the scene.
 */
export function CastShadows({ on }: { on: boolean }) {
  const { scene } = useThree()
  const done = useRef(0)
  useFrame(() => {
    if (!on || done.current > 90) return
    // the Pod's mesh arrives a little after the first frame, so look again for a while
    done.current++
    scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      const mat = m.material as THREE.Material & { transparent?: boolean }
      const lit = (mat as THREE.MeshStandardMaterial).isMeshStandardMaterial === true
      if (!lit) return
      m.castShadow = !mat.transparent
      m.receiveShadow = true
    })
  })
  return null
}

export function Sea({ look }: { look: Look }) {
  return (
    <>
      <Lights look={look} />
      <Dome look={look} />
      <WaterSurface look={look} />
      <Haze look={look} />
      <Specks />
    </>
  )
}
