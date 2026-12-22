// Collects lots of coloured shapes and melts them into a few meshes so the game stays fast.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export const MAT = {
  toy: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.02 }),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.75 }),
  fur: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 }),
  gloss: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.16, metalness: 0 }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
}
// a fine felt weave plus a soft light edge, so the shells look like fabric over plastic
MAT.fur.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFelt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFelt = position;')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vFelt;
float fh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float fn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec3 fq=vFelt*vec3(300.,170.,300.);float fw=clamp(1.4-length(fwidth(fq))*.8,0.,1.);
if(fw>0.){float a=fn(fq);normal=normalize(normal+fw*.34*vec3(a-fn(fq+vec3(.6,0,0)),a-fn(fq+vec3(0,.6,0)),a-fn(fq+vec3(0,0,.6))));diffuseColor.rgb*=1.+fw*(a-.5)*.13;}
diffuseColor.rgb*=.95+.1*fn(vFelt*9.);`)
    .replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.)*.22*length(reflectedLight.indirectDiffuse);\n#include <opaque_fragment>')
}
const cache = new Map()
const idx = (g) => { if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); return g }
const memo = (k, f) => { if (!cache.has(k)) { cache.set(k, idx(f())) } return cache.get(k) }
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
  constructor() { this.l = Object.fromEntries(Object.keys(MAT).map((k) => [k, []])) }
  add(geo, color, p = [0, 0, 0], r = [0, 0, 0], s = 1, mat = 'toy') {
    const g = idx(geo.clone()), ao = geo.userData.ao, fn = typeof color === 'function', o = geo.attributes.position; g.userData = {}; g.deleteAttribute('uv')
    SC.set(...(Array.isArray(s) ? s : [s, s, s])); g.applyMatrix4(M.compose(P.set(...p), Q.setFromEuler(EU.set(...r)), SC))
    if (!fn) C.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { if (fn) C.set(color(o.getX(i), o.getY(i), o.getZ(i))); const q = ao ? ao[i] : 1; a[i * 3] = C.r * q; a[i * 3 + 1] = C.g * q; a[i * 3 + 2] = C.b * q }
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
