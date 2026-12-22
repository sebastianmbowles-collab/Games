// Digital clay. A shape is a function that says how far a point is from the surface (minus = inside).
// Shapes can be blended together smoothly, carved, and then turned into a mesh.
import * as THREE from 'three'
const { min, max, abs, hypot } = Math
const rotInv = (r) => { if (!r) return null; const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)).transpose().elements; return m }
const local = (f, c, r) => { const m = rotInv(r); return m ? (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; return f(m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z) } : (x, y, z) => f(x - c[0], y - c[1], z - c[2]) }
export const ell = (c, r, rot) => { const [a, b, d] = r, A = a * a, B = b * b, D = d * d; return local((x, y, z) => { const k = hypot(x / a, y / b, z / d); return k < 1e-6 ? -min(a, b, d) : k * (k - 1) / hypot(x / A, y / B, z / D) }, c, rot) }
export const cap = (a, b, ra, rb = ra) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = dx * dx + dy * dy + dz * dz; return (x, y, z) => { x -= a[0]; y -= a[1]; z -= a[2]; const t = max(0, min(1, (x * dx + y * dy + z * dz) / L)); return hypot(x - dx * t, y - dy * t, z - dz * t) - ra - (rb - ra) * t } }
export const box = (c, h, r, rot) => local((x, y, z) => { const a = abs(x) - h[0] + r, b = abs(y) - h[1] + r, d = abs(z) - h[2] + r; return hypot(max(a, 0), max(b, 0), max(d, 0)) + min(max(a, b, d), 0) - r }, c, rot)
export const ring = (c, R, r, rot) => local((x, y, z) => hypot(hypot(x, z) - R, y) - r, c, rot)
export const tube = (c, r, h, e = 0.01, rot) => local((x, y, z) => { const a = hypot(x, z) - r + e, b = abs(y) - h + e; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - e }, c, rot)
const sm = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25 }
export const U = (k, ...f) => (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < f.length; i++) d = sm(d, f[i](x, y, z), k); return d }
export const cut = (k, a, ...b) => (x, y, z) => { let d = -a(x, y, z); for (const q of b) d = sm(d, q(x, y, z), k); return -d }
export const I = (k, a, b) => (x, y, z) => -sm(-a(x, y, z), -b(x, y, z), k)
export const off = (f, d) => (x, y, z) => f(x, y, z) - d
export const mx = (f) => (x, y, z) => f(abs(x), y, z)
export const slab = (a, lo, hi) => { const i = 'xyz'.indexOf(a); return (...p) => max(lo - p[i], p[i] - hi) }
export const flat = (f, s) => (x, y, z) => f(x, y, z / s) * min(1, s)
const wob = (x, y, z) => Math.sin(x * 37 + Math.sin(z * 29)) * Math.sin(y * 41 + Math.sin(x * 23)) * Math.sin(z * 33 + Math.sin(y * 31))
export const rough = (f, a, s = 1) => (x, y, z) => f(x, y, z) + wob(x * s, y * s, z * s) * a

const store = new Map()
export const dump = () => store
// Baked clay: all shapes packed into one block. Each has 16-bit positions, 8-bit normals and shading, then indices.
export function unbake(buf) {
  const v = new DataView(buf), n = v.getUint32(0, true), list = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let o = 4 + n; o += (4 - o % 4) % 4
  for (const [key, nv, ni, lo, sc] of list) {
    const q = new Uint16Array(buf, o, nv * 3); o += nv * 6; const nn = new Int8Array(buf, o, nv * 3); o += nv * 3; const a = new Uint8Array(buf, o, nv); o += nv; o += (4 - o % 4) % 4; const d = nv > 65535 ? new Uint32Array(buf, o, ni) : new Uint16Array(buf, o, ni); o += d.byteLength; o += (4 - o % 4) % 4
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), ao = new Float32Array(nv); for (let i = 0; i < nv * 3; i++) { P[i] = lo[i % 3] + q[i] * sc; N[i] = nn[i] / 127 } for (let i = 0; i < nv; i++) ao[i] = a[i] / 255
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setIndex(new THREE.BufferAttribute(d, 1)); G.userData.ao = ao; store.set(key, G)
  }
}
export function mesh(key, f, h = 0.014) {
  if (store.has(key)) return store.get(key)
  const st = 0.05, C = 34, O = -0.85, co = new Float32Array(C * C * C); let lo = [99, 99, 99], hi = [-99, -99, -99]
  for (let i = 0; i < C; i++) for (let j = 0; j < C; j++) for (let k = 0; k < C; k++) { const v = f(O + i * st, O + j * st, O + k * st); co[(i * C + j) * C + k] = v; if (v < st * 1.1) { lo = [min(lo[0], i), min(lo[1], j), min(lo[2], k)]; hi = [max(hi[0], i), max(hi[1], j), max(hi[2], k)] } }
  const a = lo.map((v) => O + (v - 1) * st), n = hi.map((v, i) => Math.ceil((v - lo[i] + 2) * st / h) + 1), [nx, ny, nz] = n, g = new Float32Array(nx * ny * nz)
  for (let i = 0, p = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++, p++) {
    const x = a[0] + i * h, y = a[1] + j * h, z = a[2] + k * h, q = co[(max(0, min(C - 1, Math.round((x - O) / st))) * C + max(0, min(C - 1, Math.round((y - O) / st)))) * C + max(0, min(C - 1, Math.round((z - O) / st)))]
    g[p] = abs(q) > st * 2 ? q : f(x, y, z)
  }
  const P = [], id = new Int32Array(nx * ny * nz).fill(-1), sx = ny * nz, sy = nz, cr = [0, sx, sy, sx + sy, 1, sx + 1, sy + 1, sx + sy + 1], ed = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
  for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) {
    const p = i * sx + j * sy + k; let m = 0; for (let c = 0; c < 8; c++) if (g[p + cr[c]] < 0) m |= 1 << c; if (!m || m === 255) continue
    let x = 0, y = 0, z = 0, w = 0; for (const [u, v] of ed) { const A = g[p + cr[u]], B = g[p + cr[v]]; if ((A < 0) === (B < 0)) continue; const t = A / (A - B); x += (u & 1) + ((v & 1) - (u & 1)) * t; y += (u >> 1 & 1) + ((v >> 1 & 1) - (u >> 1 & 1)) * t; z += (u >> 2) + ((v >> 2) - (u >> 2)) * t; w++ }
    id[p] = P.length / 3; P.push(a[0] + (i + x / w) * h, a[1] + (j + y / w) * h, a[2] + (k + z / w) * h)
  }
  const X = [], quad = (q, r, s, t, fl) => { if (q < 0 || r < 0 || s < 0 || t < 0) return; X.push(...(fl ? [q, s, r, q, t, s] : [q, r, s, q, s, t])) }
  for (let i = 1; i < nx - 1; i++) for (let j = 1; j < ny - 1; j++) for (let k = 1; k < nz - 1; k++) { const p = i * sx + j * sy + k, s = g[p] < 0; if ((g[p + sx] < 0) !== s) quad(id[p], id[p - sy], id[p - sy - 1], id[p - 1], !s); if ((g[p + sy] < 0) !== s) quad(id[p], id[p - 1], id[p - sx - 1], id[p - sx], !s); if ((g[p + 1] < 0) !== s) quad(id[p], id[p - sx], id[p - sx - sy], id[p - sy], !s) }
  const N = new Float32Array(P.length), ao = new Float32Array(P.length / 3), e = 0.003
  for (let i = 0; i < P.length; i += 3) {
    let gx, gy, gz; for (let r = 0; r < 2; r++) { const [x, y, z] = [P[i], P[i + 1], P[i + 2]]; gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); const l = hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; const d = max(-h * 0.5, min(h * 0.5, f(x, y, z))) * (r ? 0 : 0.9); P[i] -= gx * d; P[i + 1] -= gy * d; P[i + 2] -= gz * d }
    N[i] = gx; N[i + 1] = gy; N[i + 2] = gz; const s = (d) => max(0, min(1, f(P[i] + gx * d, P[i + 1] + gy * d, P[i + 2] + gz * d) / d)); ao[i / 3] = 0.42 + 0.58 * (s(0.03) * 0.5 + s(0.09) * 0.5)
  }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setIndex(X); G.userData.ao = ao; store.set(key, G); return G
}
// find the surface along a line
export const march = (f, o, d, m = 0.9) => { let t = 0; for (let i = 0; i < 60 && t < m; i++) { const v = f(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t); if (v < 0.0006) break; t += v * 0.8 } return [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t, t < m] }
// a picture or badge that hugs the shape
export function decal(f, cx, cy, w, h, lift = 0.006, z0 = 0.75) {
  const g = new THREE.PlaneGeometry(w, h, 24, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = march(f, [cx + p.getX(i), cy + p.getY(i), z0], [0, 0, -1]); p.setXYZ(i, q[0], q[1], q[2] + lift) } g.computeVertexNormals(); return g
}
// a strap that goes all the way round, tilted by rot
export function strap(f, c, rot, r = 0.01) {
  const e = new THREE.Euler(...rot), pts = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, d = new THREE.Vector3(Math.sin(a), 0, Math.cos(a)).applyEuler(e), q = march(f, [c[0] + d.x * 0.8, c[1] + d.y * 0.8, c[2] + d.z * 0.8], [-d.x, -d.y, -d.z]); pts.push(new THREE.Vector3(q[0] + d.x * 0.004, q[1] + d.y * 0.004, q[2] + d.z * 0.004)) }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, r, 8, true)
}
export const rope = (pts, r, n = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, 8)
export const lathe = (pts, n = 40) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), n)
