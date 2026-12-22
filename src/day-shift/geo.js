// Collects lots of coloured shapes and melts them into a few meshes so the game stays fast.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export const MAT = {
  toy: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.02 }),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.75 }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
}
const cache = new Map()
const memo = (k, f) => { if (!cache.has(k)) { const g = f(); cache.set(k, g.index ? g.toNonIndexed() : g) } return cache.get(k) }
export const G = {
  box: (w, h, d) => memo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)),
  rbox: (w, h, d, r = 0.05) => memo(`r${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, r)),
  ball: (r, s = 20) => memo(`s${r},${s}`, () => new THREE.SphereGeometry(r, s, Math.ceil(s * 0.7))),
  half: (r) => memo(`h${r}`, () => new THREE.SphereGeometry(r, 20, 10, 0, 6.2832, 0, 1.5708)),
  cyl: (a, b, h, s = 20) => memo(`c${a},${b},${h},${s}`, () => new THREE.CylinderGeometry(a, b, h, s)),
  cap: (r, l) => memo(`p${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 6, 16)),
  tor: (r, t, a = 6.2832) => memo(`t${r},${t},${a}`, () => new THREE.TorusGeometry(r, t, 8, 24, a)),
}
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), P = new THREE.Vector3(), SC = new THREE.Vector3(), C = new THREE.Color()
export class Bucket {
  constructor() { this.l = { toy: [], metal: [], glow: [] } }
  add(geo, color, p = [0, 0, 0], r = [0, 0, 0], s = 1, mat = 'toy') {
    const g = geo.clone(); g.deleteAttribute('uv')
    SC.set(...(Array.isArray(s) ? s : [s, s, s])); g.applyMatrix4(M.compose(P.set(...p), Q.setFromEuler(EU.set(...r)), SC))
    C.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.l[mat].push(g); return this
  }
  build(parent, shadow = true) {
    for (const k in this.l) if (this.l[k].length) {
      const m = new THREE.Mesh(mergeGeometries(this.l[k]), MAT[k]); m.castShadow = shadow && k !== 'glow'; m.receiveShadow = k !== 'glow'; parent.add(m)
    }
    return parent
  }
}
export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}
