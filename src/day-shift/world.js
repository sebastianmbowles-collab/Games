// Freddy Fazbear's Pizza Land: rooms sit on a grid of 2 metre squares. Walls appear wherever two rooms touch.
import * as THREE from 'three'
import { Bucket, G, canvasTex } from './geo.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const H = 4.2, NX = 64, NZ = 34
// name, x, z, w, h (squares), floor, wall, trim, light colour, brightness
export const ROOMS = {
  show: ['Show Stage', 13, 2, 14, 10, ['check', '#3b2a7a', '#55409c'], ['stripe', '#4a3aa8', '#5b49c2'], 0xffc94a, 0xb9a0ff, 1],
  pirate: ["Pirate's Island", 1, 12, 13, 9, ['wood', '#9a6a3c', '#7d5228'], ['waves', '#2f9bd6', '#1b74ad'], 0x7a4a24, 0xbfe6ff, 1],
  lobby: ['Main Lobby', 14, 12, 12, 12, ['check', '#fff3dc', '#e8473f'], ['stripe', '#ffd45a', '#ffc532'], 0x2f62d9, 0xfff3d0, 1.1],
  prize: ['Prize Corner', 26, 12, 11, 6, ['check', '#ffd6ea', '#9fdcff'], ['dots', '#ff9ccb', '#fff27a'], 0x35a7e8, 0xffd0ec, 1.05],
  comedy: ['Comedy Corner', 26, 18, 11, 9, ['carpet', '#5a2a86', '#6d389c'], ['stripe', '#f5e6c4', '#ead5a0'], 0xd9a520, 0xffe2a0, 0.95],
  dining: ['Dining Area', 1, 21, 13, 7, ['check', '#ffffff', '#3a3f55'], ['dots', '#e8473f', '#ffd45a'], 0xffd45a, 0xfff0d8, 1.05],
  kitchen: ['Kitchen', 1, 28, 13, 5, ['tile', '#e9eef2', '#cfd8df'], ['tile', '#ffffff', '#dfe7ec'], 0xc9302c, 0xf4fbff, 1.1],
  entrance: ['Main Entrance', 16, 24, 8, 5, ['check', '#fff3dc', '#2f62d9'], ['stripe', '#e8473f', '#d43a34'], 0xffd45a, 0xfff6e0, 1.15],
  hall: ['Staff Corridor', 27, 1, 2, 11, ['tile', '#b9c3cc', '#a7b2bc'], ['plain', '#d5dbe0', '#d5dbe0'], 0x5a6a80, 0xeaf2ff, 0.85],
  office: ['Security Office', 29, 1, 8, 3, ['carpet', '#3b4a63', '#46587a'], ['plain', '#aebccb', '#aebccb'], 0x35506f, 0xe0ecff, 0.85],
  break: ['Break Room', 29, 4, 8, 3, ['tile', '#d9cfae', '#cbbf98'], ['plain', '#cfe3c8', '#cfe3c8'], 0x8a6a3a, 0xfff2d8, 0.9],
  parts: ['Parts and Service', 29, 7, 8, 5, ['plate', '#7d8896', '#6d7886'], ['plain', '#8fa3b8', '#8fa3b8'], 0xf0a020, 0xd8e8ff, 0.8],
  back: ['Backstage Corridor', 11, 1, 2, 11, ['plate', '#5a5470', '#4d4862'], ['plain', '#6a6488', '#6a6488'], 0x2a2638, 0xcabfff, 0.55],
  archive: ['Records Archive', 4, 1, 7, 5, ['wood', '#a08a62', '#8a744e'], ['plain', '#cdbb8e', '#cdbb8e'], 0x6b5432, 0xffe6b0, 0.6],
  lift: ['Service Lift', 7, 6, 4, 3, ['plate', '#6d7886', '#5e6875'], ['plain', '#7b8794', '#7b8794'], 0xf0a020, 0xe8f0ff, 0.6],
  blift: ['Basement: Lift', 44, 8, 4, 4, ['conc', '#6a6f6a', '#5a605a'], ['conc', '#6f7a6c', '#5f6a5c'], 0xb89020, 0xcfe0b0, 0.42],
  bhall: ['Basement: Main Tunnel', 48, 1, 2, 18, ['conc', '#565b56', '#4a4f4a'], ['conc', '#59645a', '#4b564c'], 0x3a3f3a, 0xb0c8a0, 0.2],
  gen: ['Basement: Generators', 50, 1, 7, 6, ['conc', '#5c5c55', '#4f4f48'], ['conc', '#5f665a', '#4f564a'], 0x6a5a20, 0xd0c080, 0.24],
  net: ['Basement: Network Room', 50, 7, 7, 5, ['plate', '#454d55', '#3a4149'], ['conc', '#4a5a5e', '#3c4b4f'], 0x2a4a5a, 0x90d0e0, 0.26],
  old: ['Basement: Old Storage', 50, 12, 7, 7, ['conc', '#55524a', '#48453e'], ['conc', '#575a4c', '#484b3e'], 0x4a3a20, 0xb8b088, 0.17],
  hidden: ['Not On The Map', 57, 6, 6, 9, ['conc', '#4a4640', '#3d3a34'], ['conc', '#54503f', '#454233'], 0x5a1a14, 0xe0a878, 0.2],
}
export const isBase = (r) => ROOMS[r]?.[1] >= 44
const LS = [ // openings: from room, square, direction, kind, lock name
  [18, 12, 'n'], [19, 12, 'n'], [20, 12, 'n'], [21, 12, 'n'], [14, 15, 'w'], [14, 16, 'w'], [14, 17, 'w'], [25, 14, 'e'], [25, 15, 'e'], [25, 20, 'e'], [25, 21, 'e'], [14, 22, 'w'], [14, 23, 'w'],
  [19, 24, 'n'], [20, 24, 'n'], [6, 28, 'n', 'door', 'staff'], [27, 9, 'w', 'door', 'staff'], [27, 12, 'n', 'door', 'staff'], [28, 2, 'e', 'door', 'staff'], [28, 5, 'e', 'door', 'staff'], [28, 9, 'e', 'door', 'staff'],
  [12, 9, 'e', 'door', 'staff'], [11, 12, 'n', 'door', 'staff'], [11, 3, 'w', 'door', 'archive'], [11, 7, 'w', 'door', 'lift'],
  [47, 9, 'e', 'door'], [49, 3, 'e'], [49, 9, 'e'], [49, 15, 'e'], [54, 7, 'n'], [57, 13, 'w', 'door', 'hidden'],
]
const cell = Array.from({ length: NX }, () => Array(NZ).fill(null))
for (const id in ROOMS) { const [, x, z, w, h] = ROOMS[id]; for (let i = x; i < x + w; i++) for (let j = z; j < z + h; j++) cell[i][j] = id }
export const roomAt = (x, z) => cell[Math.floor(x / 2)]?.[Math.floor(z / 2)] || null
export const center = (r) => { const [, x, z, w, h] = ROOMS[r]; return [(x + w / 2) * 2, (z + h / 2) * 2] }
const VE = {}, HE = {} // edges: VE = wall on the left of a square, HE = wall on top of it
for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) {
  const c = cell[i]?.[j] || null; if ((cell[i - 1]?.[j] || null) !== c) VE[i + ',' + j] = { a: cell[i - 1]?.[j] || null, b: c }
  if ((cell[i]?.[j - 1] || null) !== c) HE[i + ',' + j] = { a: cell[i]?.[j - 1] || null, b: c }
}
export const doors = []
for (const [x, z, d, kind, lock] of LS) {
  const v = d === 'w' || d === 'e', k = v ? (d === 'e' ? x + 1 : x) + ',' + z : x + ',' + (d === 's' ? z + 1 : z), e = (v ? VE : HE)[k], [ex, ez] = k.split(',').map(Number)
  e.open = { kind: kind || 'arch', lock, v, x: v ? ex * 2 : ex * 2 + 1, z: v ? ez * 2 + 1 : ez * 2, t: 0 }; doors.push(e.open)
}
export const locks = { staff: true, archive: true, lift: true, hidden: true }
const solidE = (e, ai) => e && (!e.open || (e.open.lock && locks[e.open.lock] && !(ai && e.open.lock === 'staff')))
export const wallBetween = (ax, az, bx, bz, ai) => ax !== bx ? solidE(VE[Math.max(ax, bx) + ',' + az], ai) : solidE(HE[ax + ',' + Math.max(az, bz)], ai)
export const solids = [], plats = [], postAt = new Set()
export const heightAt = (x, z) => { let h = 0; for (const p of plats) if (x > p[0] && x < p[2] && z > p[1] && z < p[3]) h = Math.max(h, p[4]); return h }
export function collide(p, r) {
  const push = (x0, z0, x1, z1) => {
    const cx = Math.max(x0, Math.min(p.x, x1)), cz = Math.max(z0, Math.min(p.z, z1)), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz)
    if (d >= r) return
    if (d > 1e-6) { p.x = cx + dx / d * r; p.z = cz + dz / d * r } else { const o = [[p.x - x0 + r, -1, 0], [x1 - p.x + r, 1, 0], [p.z - z0 + r, 0, -1], [z1 - p.z + r, 0, 1]].sort((a, b) => a[0] - b[0])[0]; p.x += o[0] * o[1]; p.z += o[0] * o[2] }
  }
  for (const s of solids) if (p.x > s[0] - r && p.x < s[2] + r && p.z > s[1] - r && p.z < s[3] + r) push(...s)
  const i = Math.floor(p.x / 2), j = Math.floor(p.z / 2)
  for (let a = i - 1; a <= i + 2; a++) for (let b = j - 1; b <= j + 2; b++) {
    const v = VE[a + ',' + b], h = HE[a + ',' + b]
    if (solidE(v)) push(a * 2 - 0.1, b * 2, a * 2 + 0.1, b * 2 + 2); if (solidE(h)) push(a * 2, b * 2 - 0.1, a * 2 + 2, b * 2 + 0.1); if ((v || h) && postAt.has(a + ',' + b)) push(a * 2 - 0.15, b * 2 - 0.15, a * 2 + 0.15, b * 2 + 0.15)
  }
}
export function sees(ax, az, bx, bz) {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.3); let i = Math.floor(ax / 2), j = Math.floor(az / 2)
  for (let k = 1; k <= n; k++) { const x = Math.floor((ax + (bx - ax) * k / n) / 2), z = Math.floor((az + (bz - az) * k / n) / 2); if (x !== i && (wallBetween(i, j, x, j))) return false; if (z !== j && wallBetween(x, j, x, z)) return false; i = x; j = z }
  return true
}
const blocked = new Set(), thin = new Map()
// is there furniture between the middles of two squares?
const cut = (x, z, nx, nz) => { const k = x + ',' + z + ',' + nx + ',' + nz; if (!thin.has(k)) { let b = false; for (let i = 1; i < 8 && !b; i++) { const X = (x + (nx - x) * i / 8) * 2 + 1, Z = (z + (nz - z) * i / 8) * 2 + 1; b = solids.some((s) => X > s[0] - 0.3 && X < s[2] + 0.3 && Z > s[1] - 0.3 && Z < s[3] + 0.3) } thin.set(k, b) } return thin.get(k) }
export function path(ax, az, bx, bz) {
  const s = [Math.floor(ax / 2), Math.floor(az / 2)], g = [Math.floor(bx / 2), Math.floor(bz / 2)], gk = g[0] * 100 + g[1], sk = s[0] * 100 + s[1], prev = new Map([[s[0] * 100 + s[1], -1]]), q = [s]
  for (let h = 0; h < q.length; h++) {
    const [x, z] = q[h], k = x * 100 + z
    if (k === gk) { const out = [[bx, bz]]; let c = prev.get(k); while (c !== -1 && c !== undefined) { out.unshift([Math.floor(c / 100) * 2 + 1, (c % 100) * 2 + 1]); c = prev.get(c) } if (out.length > 1) out.shift(); return out }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz, nk = nx * 100 + nz; if (!cell[nx]?.[nz] || prev.has(nk) || (blocked.has(nk) && nk !== gk) || wallBetween(x, z, nx, nz, true) || (nk !== gk && k !== sk && cut(x, z, nx, nz))) continue; prev.set(nk, k); q.push([nx, nz]) }
  }
  return null
}
function tex([k, a, b], rough) {
  return canvasTex(256, 256, (x) => {
    x.fillStyle = a; x.fillRect(0, 0, 256, 256); x.fillStyle = b
    if (k === 'check') { x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128) }
    if (k === 'stripe') for (let i = 0; i < 4; i++) x.fillRect(i * 64, 0, 32, 256)
    if (k === 'dots') for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(i * 64 + 16 + (j % 2) * 32, j * 64 + 32, 9, 0, 7); x.fill() }
    if (k === 'tile') for (let i = 0; i < 4; i++) { x.fillRect(i * 64, 0, 3, 256); x.fillRect(0, i * 64, 256, 3) }
    if (k === 'wood') for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? a : b; x.globalAlpha = 0.6; x.fillRect(0, i * 64, 256, 64); x.globalAlpha = 1; x.fillStyle = 'rgba(40,20,5,.5)'; x.fillRect(0, i * 64, 256, 2); x.fillRect((i * 97) % 256, i * 64, 2, 64); x.fillStyle = 'rgba(40,20,5,.12)'; for (let q = 0; q < 6; q++) x.fillRect((q * 71 + i * 31) % 200, i * 64 + 8 + q * 9, 60, 1.5) }
    if (k === 'waves') for (let j = 0; j < 4; j++) { x.beginPath(); for (let i = 0; i <= 256; i += 8) x.lineTo(i, j * 64 + 40 + Math.sin(i / 256 * 12.566) * 9); x.lineTo(256, j * 64 + 64); x.lineTo(0, j * 64 + 64); x.fill() }
    if (k === 'plate') { x.lineWidth = 3; x.strokeStyle = b; x.strokeRect(1, 1, 254, 254); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.save(); x.translate(i * 32 + 16, j * 32 + 16); x.rotate((i + j) % 2 ? 0.8 : -0.8); x.fillRect(-8, -2, 16, 4); x.restore() } }
    if (k === 'carpet') for (let i = 0; i < 40; i++) { x.fillStyle = [b, '#ffd45a', '#e8473f'][i % 9 === 0 ? 1 + i % 2 : 0]; x.beginPath(); const u = (i * 83) % 256, v = (i * 149) % 256; if (i % 3) x.arc(u, v, 6 + i % 5, 0, 7); else x.rect(u, v, 14, 14); x.fill() }
    if (k === 'conc') for (let i = 0; i < 90; i++) { x.globalAlpha = 0.18; x.beginPath(); x.arc((i * 83) % 256, (i * 149) % 256, 5 + (i * 7) % 26, 0, 7); x.fill(); x.globalAlpha = 1 }
    if (rough) for (let i = 0; i < 900; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2) }
  }, true)
}
export function sign(parent, lines, x, y, z, ry, w, h, bg = '#c22b2b', fg = '#fff', glow = true, font = "'Lilita One',Impact,sans-serif") {
  const t = canvasTex(512, Math.round(512 * h / w), (c, W, HH) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, HH); c.strokeStyle = fg; c.lineWidth = 8; c.globalAlpha = 0.6; c.strokeRect(10, 10, W - 20, HH - 20); c.globalAlpha = 1; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'
    const L = [].concat(lines); let s = Math.min(110, (HH - 40) / L.length * 0.86); c.font = `${s}px ${font}`; const mw = Math.max(...L.map((l) => c.measureText(l).width)); if (mw > W - 56) { s *= (W - 56) / mw; c.font = `${s}px ${font}` }
    L.forEach((l, i) => c.fillText(l, W / 2, HH / 2 + (i - (L.length - 1) / 2) * s * 1.12))
  })
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m
}
export const spots = {} // useful positions other files ask for
export const live = [] // things that move: f(t, dt)
export function buildWorld(scene) {
  const zones = { up: new THREE.Group(), down: new THREE.Group() }; scene.add(zones.up, zones.down)
  const shadowMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })
  const B = {}; for (const id in ROOMS) B[id] = new Bucket()
  const zone = (r) => (isBase(r) ? zones.down : zones.up), cast = { up: [], down: [] }
  const walls = {}; for (const id in ROOMS) walls[id] = []
  const plane = (id, x, y, z, ry, w, h) => { const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv; g.rotateY(ry); g.translate(x, y, z); const p = g.attributes.position; for (let i = 0; i < 4; i++) uv.setXY(i, (Math.abs(Math.sin(ry)) > 0.5 ? p.getZ(i) : p.getX(i)) / 2, p.getY(i) / 2); walls[id].push(g) }
  const posts = new Set()
  const corner = (i, j) => { const l = HE[(i - 1) + ',' + j], r = HE[i + ',' + j], u = VE[i + ',' + (j - 1)], d = VE[i + ',' + j]; return !((l && r && !u && !d && !l.open && !r.open) || (u && d && !l && !r && !u.open && !d.open) || (l?.open && r?.open && !u && !d) || (u?.open && d?.open && !l && !r)) }
  const edge = (e, x, z, v) => {
    const y0 = e.open ? 2.7 : 0, h = H - y0, cy = y0 + h / 2
    if (v) { if (e.a) plane(e.a, x - 0.1, cy, z + 1, -Math.PI / 2, 2, h); if (e.b) plane(e.b, x + 0.1, cy, z + 1, Math.PI / 2, 2, h) } else { if (e.a) plane(e.a, x + 1, cy, z - 0.1, Math.PI, 2, h); if (e.b) plane(e.b, x + 1, cy, z + 0.1, 0, 2, h) }
    const g = new THREE.BoxGeometry(v ? 0.18 : 2, h, v ? 2 : 0.18); g.translate(v ? x : x + 1, cy, v ? z + 1 : z); cast[isBase(e.a || e.b) ? 'down' : 'up'].push(g)
    const id = e.a && e.b ? (isBase(e.a) || e.a === 'lobby' ? e.a : e.b) : e.a || e.b, tr = ROOMS[id][7]
    if (!e.open) for (const [r, s] of [[e.a, -1], [e.b, 1]]) { if (r) B[r].add(v ? G.box(0.05, 0.22, 2) : G.box(2, 0.22, 0.05), ROOMS[r][7], v ? [x + s * 0.125, 0.11, z + 1] : [x + 1, 0.11, z + s * 0.125]) }
    else B[id].add(v ? G.box(0.34, 0.14, 2.1) : G.box(2.1, 0.14, 0.34), tr, v ? [x, 2.7, z + 1] : [x + 1, 2.7, z])
    for (const [a, b] of v ? [[x, z], [x, z + 2]] : [[x, z], [x + 2, z]]) if (!posts.has(a + ',' + b) && corner(a / 2, b / 2)) { posts.add(a + ',' + b); postAt.add(a / 2 + ',' + b / 2); B[id].add(G.box(0.3, H, 0.3), tr, [a, H / 2, b]) }
  }
  for (const k in VE) { const [i, j] = k.split(',').map(Number); edge(VE[k], i * 2, j * 2, true) } for (const k in HE) { const [i, j] = k.split(',').map(Number); edge(HE[k], i * 2, j * 2, false) }
  for (const id in ROOMS) {
    const [, x, z, w, h, fl, wl] = ROOMS[id], Z = zone(id), base = isBase(id)
    const wm = new THREE.Mesh(mergeGeometries(walls[id]), new THREE.MeshStandardMaterial({ map: tex(wl, true), roughness: 0.85 })); wm.receiveShadow = true; Z.add(wm)
    const fg = new THREE.PlaneGeometry(w * 2, h * 2), uv = fg.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h)
    const f = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: tex(fl, true), roughness: base ? 0.8 : 0.32 })); f.rotation.x = -Math.PI / 2; f.position.set((x + w / 2) * 2, 0, (z + h / 2) * 2); f.receiveShadow = true; Z.add(f)
    const c = new THREE.Mesh(new THREE.PlaneGeometry(w * 2, h * 2), new THREE.MeshStandardMaterial({ color: base ? 0x2c312c : 0xf4efe4, roughness: 1 })); c.rotation.x = Math.PI / 2; c.position.set((x + w / 2) * 2, H, (z + h / 2) * 2); Z.add(c)
    for (let i = 1; i < w; i += 3) for (let j = 1; j < h; j += 3) { const X = (x + i) * 2 + 1, Y = (z + j) * 2 + 1; if (base ? (i + j) % 2 : 1) B[id].add(G.box(1.5, 0.06, 0.6), base ? 0xa8b890 : 0xfffaf0, [X, H - 0.05, Y], [0, 0, 0], 1, base && id !== 'blift' ? 'toy' : 'glow').add(G.box(1.62, 0.05, 0.72), base ? 0x222622 : 0xc8ccd4, [X, H - 0.03, Y]) }
  }
  for (const k in cast) { const m = new THREE.Mesh(mergeGeometries(cast[k]), shadowMat); m.castShadow = true; zones[k].add(m) }
  // ---- helpers for furniture ----
  const box = (r, x, y, z, w, h, d, c, solid = true, mat = 'toy') => { B[r].add(mat === 'glow' || w < 0.12 || h < 0.12 || d < 0.12 ? G.box(w, h, d) : G.rbox(w, h, d, Math.min(0.05, h / 3, w / 3, d / 3)), c, [x, y + h / 2, z], [0, 0, 0], 1, mat); if (solid && y < 1.5) solids.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]) }
  const cyl = (r, x, y, z, a, b, h, c, solid = false, mat = 'toy') => { B[r].add(G.cyl(a, b, h), c, [x, y + h / 2, z], [0, 0, 0], 1, mat); if (solid) { const q = Math.max(a, b) * 0.85; solids.push([x - q, z - q, x + q, z + q]) } }
  const S = (r, ...a) => sign(zone(r), ...a)
  const table = (r, x, z, cloth) => { cyl(r, x, 0, z, 0.08, 0.32, 0.72, 0x8d95a5, false, 'metal'); cyl(r, x, 0.72, z, 0.72, 0.72, 0.06, cloth, true); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785, X = x + Math.cos(a) * 1.05, Z = z + Math.sin(a) * 1.05; cyl(r, X, 0, Z, 0.05, 0.16, 0.42, 0x8d95a5, false, 'metal'); cyl(r, X, 0.42, Z, 0.2, 0.2, 0.08, [0xe8473f, 0x2f62d9, 0xffd45a, 0x35b56a][i]) } cyl(r, x - 0.2, 0.78, z, 0.2, 0.2, 0.02, 0xffffff); cyl(r, x - 0.2, 0.8, z, 0.17, 0.17, 0.025, 0xf0b040); for (let i = 0; i < 4; i++) B[r].add(G.cyl(0.03, 0.03, 0.01), 0xc92a20, [x - 0.2 + Math.cos(i * 1.7) * 0.09, 0.83, z + Math.sin(i * 1.7) * 0.09]); cyl(r, x + 0.3, 0.78, z + 0.15, 0.045, 0.035, 0.13, 0xe8473f) }
  const shelf = (r, x, z, w, d, cs, h = 2.2) => { box(r, x, 0, z, w, 0.06, d, 0x6d7480); solids.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]); for (const a of [-1, 1]) box(r, x + a * (w / 2 - 0.03), 0, z, 0.06, h, d, 0x6d7480, false); const long = w > d, L = long ? w : d; for (let y = 0.3; y < h; y += 0.62) { box(r, x, y, z, w, 0.05, d, 0x8a919c, false); for (let i = 0; i < L / 0.42 - 0.5; i++) { const o = -L / 2 + 0.28 + i * 0.42, hh = 0.2 + ((i * 7 + y * 10) % 3) * 0.09; box(r, x + (long ? o : 0), y + 0.05, z + (long ? 0 : o), 0.32, hh, 0.32, cs[(i + Math.round(y * 5)) % cs.length], false) } } }
  const balloon = (r, x, y, z, c) => { B[r].add(G.ball(0.2), c, [x, y, z], [0, 0, 0], [1, 1.15, 1]).add(G.cyl(0.004, 0.004, y - 0.3), 0xffffff, [x, y / 2, z]) }
  const COL = [0xe8473f, 0x2f62d9, 0xffd45a, 0x35b56a, 0xff7fc0, 0x9a5be0]
  const bunting = (r, x0, z0, x1, z1, y = 3.7) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.55), a = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i <= n; i++) { const q = i / n; B[r].add(G.cyl(0.17, 0.002, 0.32, 3), COL[i % 6], [x0 + (x1 - x0) * q, y - Math.sin(q * 3.14) * 0.45, z0 + (z1 - z0) * q], [0, a, 0], [0.15, 1, 1]) } }
  const poster = (r, x, z, ry, L, bg, y = 1.9) => S(r, L, x, y, z, ry, 1.15, 1.6, bg, '#fff', false)
  // ---- entrance ----
  S('entrance', ["FREDDY FAZBEAR'S", 'PIZZA LAND'], 40, 3.45, 48.14, 0, 6, 1.3); S('entrance', ['WELCOME TO', "FREDDY FAZBEAR'S", 'PIZZA LAND!', 'Have a Faz-terrific day!'], 32.13, 2.3, 53, Math.PI / 2, 3.4, 2, '#1b2f7a', '#ffe14a')
  box('entrance', 44.6, 0, 52, 1, 1.05, 5, 0xe8473f); box('entrance', 44.6, 1.05, 52, 1.2, 0.07, 5.2, 0xffe9b8, false); box('entrance', 44.6, 1.12, 50.6, 0.1, 0.35, 0.5, 0x22242c, false); box('entrance', 44.53, 1.17, 50.6, 0.02, 0.26, 0.42, 0x7fd0ff, false, 'glow')
  for (const x of [36.6, 38.8, 41.2]) { box('entrance', x, 0, 54.5, 0.25, 1, 0.9, 0x5a6a80); box('entrance', x, 1, 54.3, 0.2, 0.04, 0.3, 0x35ff8a, false, 'glow') }
  box('entrance', 40, 0, 57.8, 5.4, 2.8, 0.08, 0xbfe8ff, false, 'glow'); for (const x of [37.3, 40, 42.7]) box('entrance', x, 0, 57.72, 0.1, 2.8, 0.1, 0x3a4354, false); box('entrance', 40, 2.8, 57.7, 5.6, 0.15, 0.2, 0xffd45a, false); S('entrance', 'TODAY: OPEN 7 AM', 40, 3.3, 57.86, Math.PI, 3, 0.6, '#1b2f7a', '#fff')
  poster('entrance', 34, 57.86, Math.PI, ['ALL NEW!', 'ALL SAFE!', '(PROBABLY)'], '#2f62d9'); poster('entrance', 45.5, 57.86, Math.PI, ['SAY HI', 'TO THE', 'BAND!'], '#7a3fc4')
  // ---- lobby ----
  const F = [40, 36]; cyl('lobby', F[0], 0, F[1], 2.6, 2.7, 0.55, 0x2f62d9, true); cyl('lobby', F[0], 0.5, F[1], 2.35, 2.35, 0.07, 0x7fd8ff); cyl('lobby', F[0], 0.5, F[1], 0.35, 0.6, 1.1, 0xffd45a); cyl('lobby', F[0], 1.55, F[1], 1.05, 0.5, 0.22, 0xe8473f); cyl('lobby', F[0], 1.76, F[1], 0.95, 0.95, 0.03, 0x9fe4ff)
  B.lobby.add(G.ball(0.4), 0x9a5a2c, [40, 2.3, 36]).add(G.ball(0.17), 0xd9a066, [40, 2.2, 36.32], [0, 0, 0], [1.2, 0.8, 1]).add(G.cyl(0.18, 0.18, 0.25), 0x17161c, [40, 2.85, 36]).add(G.cyl(0.28, 0.28, 0.03), 0x17161c, [40, 2.72, 36]); for (const s of [-1, 1]) B.lobby.add(G.ball(0.14), 0x9a5a2c, [40 + s * 0.32, 2.62, 36]).add(G.ball(0.06), 0xffffff, [40 + s * 0.14, 2.4, 36.34]).add(G.ball(0.03), 0x111111, [40 + s * 0.14, 2.4, 36.39])
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 6, 5), new THREE.MeshBasicMaterial({ color: 0xdff6ff }), 70); zones.up.add(drops); const dm = new THREE.Matrix4(); live.push((t) => { for (let i = 0; i < 70; i++) { const q = (t * 0.8 + i * 0.137) % 1, a = i * 2.4, r = 0.9 + q * 0.9; dm.makeTranslation(40 + Math.cos(a) * r, 1.8 + q * 0.5 - q * q * 1.75, 36 + Math.sin(a) * r); drops.setMatrixAt(i, dm) } drops.instanceMatrix.needsUpdate = true })
  for (const [x, z, w, d] of [[33, 30.5, 2.4, 0.7], [47, 30.5, 2.4, 0.7], [33, 42, 2.4, 0.7], [47, 42, 2.4, 0.7]]) { box('lobby', x, 0, z, w, 0.45, d, 0x2f62d9); box('lobby', x, 0.45, z + (z < 36 ? -0.27 : 0.27), w, 0.5, 0.15, 0x2f62d9, false) }
  for (const [x, z] of [[30, 26], [50, 26], [30, 40.5], [50, 46]]) { cyl('lobby', x, 0, z, 0.38, 0.28, 0.6, 0xffd45a, true); for (let i = 0; i < 9; i++) B.lobby.add(G.cap(0.07, 0.6), i % 2 ? 0x2f9a4a : 0x3fb55a, [x + Math.cos(i * 0.7) * 0.2, 1, z + Math.sin(i * 0.7) * 0.2], [Math.sin(i * 0.7) * 0.5, 0, -Math.cos(i * 0.7) * 0.5]) }
  S('lobby', ['PIZZA LAND DIRECTORY', '^ Show Stage    < Pirate\'s Island', '> Prize Corner   > Comedy Corner', '< Dining Area   v Exit'], 33.5, 2, 24.14, 0, 4.4, 1.7, '#1b2f7a', '#ffe9b8'); S('lobby', ['PIZZA!', 'HOT & CHEESY'], 46.5, 2, 24.14, 0, 4, 1.7, '#e8473f', '#ffe14a')
  S('lobby', 'SHOW STAGE', 40, 3.35, 24.2, 0, 5, 0.8, '#5b3fc2', '#ffe14a'); S('lobby', "PIRATE'S ISLAND", 28.2, 3.35, 33, Math.PI / 2, 5, 0.8, '#1b74ad', '#fff'); S('lobby', 'DINING AREA', 28.2, 3.35, 46, Math.PI / 2, 3.6, 0.8, '#e8473f', '#ffe14a'); S('lobby', 'PRIZE CORNER', 51.8, 3.35, 30, -Math.PI / 2, 3.8, 0.8, '#ff5fae', '#fff'); S('lobby', 'COMEDY CORNER', 51.8, 3.35, 42, -Math.PI / 2, 3.8, 0.8, '#6b2fb3', '#ffd23e'); S('lobby', 'WAY OUT', 40, 3.35, 47.8, Math.PI, 3, 0.7, '#2f9a4a')
  bunting('lobby', 29, 25, 51, 36); bunting('lobby', 51, 25, 29, 36); bunting('lobby', 29, 47, 51, 37); box('lobby', 50.8, 0, 35.5, 1, 1.05, 3, 0xffd45a); S('lobby', 'CUSTOMER SERVICE', 51.85, 2.2, 35.5, -Math.PI / 2, 2.6, 0.6, '#2f62d9')
  // ---- show stage ----
  box('show', 40, 0, 7.4, 23.8, 0.6, 7, 0x6b4423, false); plats.push([28, 3.9, 51.9, 10.9, 0.6]); box('show', 40, 0.02, 10.95, 24, 0.5, 0.1, 0xffc94a, false); for (let i = 0; i < 24; i++) B.show.add(G.ball(0.07, 10), i % 2 ? 0xfff0a0 : 0xff9ad5, [28.6 + i, 0.4, 11.02], [0, 0, 0], 1, 'glow'); box('show', 40, 0, 11.4, 3, 0.3, 0.8, 0x7d5228, false)
  for (let i = 0; i < 40; i++) B.show.add(G.cyl(0.32, 0.34, 3.6, 10), i % 2 ? 0x5b2fa8 : 0x6d3cc0, [28.5 + i * 0.59, 2.4, 4.4]); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) B.show.add(G.cyl(0.24, 0.3, 3.6, 10), i % 2 ? 0xc22b2b : 0xa82222, [40 + s * (9.6 + i * 0.42), 2.4, 9.6]); box('show', 40, 3.55, 9.7, 23.6, 0.6, 0.35, 0xc22b2b, false); B.show.add(G.cyl(1.35, 1.35, 0.08, 40), 0xffd45a, [40, 2.7, 4.85], [1.57, 0, 0])
  S('show', ['FAZBEAR', 'BAND'], 40, 2.7, 4.93, 0, 1.9, 1.3, '#c22b2b', '#ffe14a'); for (const x of [30.5, 49.5]) { box('show', x, 0.6, 9.2, 1.2, 1.7, 0.9, 0x22242c, false); for (const y of [1, 1.7]) B.show.add(G.cyl(0.32, 0.32, 0.05), 0x50566a, [x, y, 9.67], [1.57, 0, 0]) }
  for (const [x, c] of [[34, 0xff5fae], [38, 0xffe14a], [42, 0x5fd0ff], [46, 0xb07aff]]) { B.show.add(G.cyl(0.13, 0.2, 0.38), 0x22242c, [x, 3.8, 12.4], [0.7, 0, 0]).add(G.cyl(0.18, 0.18, 0.02), c, [x, 3.66, 12.28], [0.7, 0, 0], 1, 'glow'); const cn = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4.4, 24, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.07, side: 2, depthWrite: false, blending: THREE.AdditiveBlending })); cn.geometry.translate(0, -2.2, 0); cn.position.set(x, 3.8, 12.3); zones.up.add(cn); live.push((t) => { cn.rotation.x = 0.85; cn.rotation.z = Math.sin(t * 0.7 + x) * 0.25 }) }
  for (const x of [32.5, 37, 43, 47.5]) for (const z of [15, 19.4]) table('show', x, z, [0x7a4ae0, 0xffc94a][(x > 40) ^ (z > 16) ? 1 : 0]); bunting('show', 28.4, 13, 51.6, 13); box('show', 50.6, 0, 14, 1.4, 1, 1, 0x22242c); S('show', 'LIGHTS & SOUND', 50.6, 1.3, 14.52, 0, 1.2, 0.3, '#111827', '#5fd0ff')
  // ---- pirate island ----
  box('pirate', 9, 0, 33, 11, 0.6, 9, 0x7d5228, false); plats.push([3.5, 28.5, 14.5, 37.5, 0.6]); for (let i = 0; i < 4; i++) box('pirate', 5, 0.6 + i * 0.5, 33, 2.6 - i * 0.12, 0.46, 8.4 + i * 0.35, i % 2 ? 0x8a5a2e : 0x6b4423, i === 0); cyl('pirate', 5, 2.4, 33, 0.12, 0.14, 1.8, 0x5a3418); box('pirate', 6.4, 2.6, 33, 0.05, 1.3, 4.6, 0xf5ead0, false); S('pirate', ['CAPTAIN', 'FOXY'], 6.44, 3.25, 33, Math.PI / 2, 2.2, 0.9, '#17161c', '#fff', false); for (const z of [30, 33, 36]) B.pirate.add(G.tor(0.24, 0.05), 0xffc94a, [6.4, 1.5, z], [0, 1.57, 0], 1, 'metal').add(G.cyl(0.21, 0.21, 0.03), 0x9fe4ff, [6.36, 1.5, z], [0, 0, 1.57])
  for (const [x, z, s] of [[25, 39.5, 1], [24, 40.4, 0.7], [3.5, 26, 0.9], [18, 40.8, 0.6], [26.6, 26, 0.6]]) { B.pirate.add(G.ball(1, 9), 0x8a8f98, [x, 0.3 * s, z], [s, s * 2, 0], [s, s * 0.8, s * 0.9]); solids.push([x - s * 0.8, z - s * 0.7, x + s * 0.8, z + s * 0.7]) }
  for (const [x, z] of [[17.5, 26.5], [21, 38.5]]) { B.pirate.add(G.cyl(0.1, 0.16, 2.6), 0x9a6a3c, [x, 1.3, z], [0, 0, 0.08]); solids.push([x - 0.2, z - 0.2, x + 0.2, z + 0.2]); for (let i = 0; i < 7; i++) B.pirate.add(G.cap(0.1, 1), 0x2f9a4a, [x - 0.1 + Math.cos(i * 0.9) * 0.55, 2.6, z + Math.sin(i * 0.9) * 0.55], [Math.sin(i * 0.9) * 1.8, 0, -Math.cos(i * 0.9) * 1.8], [1, 1, 0.5]) }
  for (const [x, z] of [[16.6, 30], [22.5, 29], [19.5, 36.5]]) { box('pirate', x, 0, z, 0.9, 0.5, 0.6, 0x7a4a24); box('pirate', x, 0.5, z, 0.94, 0.16, 0.64, 0xffc94a, false, 'metal') } for (const [x, z] of [[16, 39.8], [16.9, 40.4], [26.5, 37.3]]) { cyl('pirate', x, 0, z, 0.32, 0.32, 0.85, 0x8a5a2e, true); for (const y of [0.15, 0.62]) cyl('pirate', x, y, z, 0.34, 0.34, 0.06, 0x3a3f4a) }
  bunting('pirate', 14, 25, 27, 40)
  // ---- prize corner ----
  box('prize', 68, 0, 30, 0.9, 1, 7, 0xff5fae); box('prize', 68, 1, 30, 1.1, 0.07, 7.2, 0xffffff, false); shelf('prize', 73.3, 30, 0.8, 8, COL, 2.8); for (let i = 0; i < 7; i++) { B.prize.add(G.ball(0.14), COL[i % 6], [68, 1.22, 27.2 + i * 0.95]).add(G.ball(0.1), COL[i % 6], [68, 1.42, 27.2 + i * 0.95]); for (const s of [-1, 1]) B.prize.add(G.ball(0.04, 8), COL[i % 6], [68, 1.51, 27.2 + i * 0.95 + s * 0.07]) }
  box('prize', 71, 0, 27, 1.5, 0.75, 1.5, 0x35a7e8); plats.push([70.2, 26.2, 71.8, 27.8, 0.4]); for (const s of [-1, 1]) { box('prize', 71 + s * 0.6, 0.02, 27.77, 0.12, 0.72, 0.03, 0xffe14a, false) } B.prize.add(G.box(1.5, 1.5, 0.08), 0x35a7e8, [71, 1.4, 26.2], [-0.25, 0, 0]); S('prize', 'MUSIC BOX', 71, 0.42, 27.8, 0, 1.1, 0.35, '#6b2fb3', '#ffe14a')
  for (let i = 0; i < 5; i++) { const x = 58.4 + i * 1.7; box('prize', x, 0, 25, 1, 1.9, 0.9, COL[i]); box('prize', x, 1.05, 25.46, 0.8, 0.6, 0.02, 0x101828, false, 'glow'); S('prize', ['BALLOON BONANZA', 'STAR PIZZA', 'CUPCAKE DASH', 'FAZ-RACER', 'HONK HONK'][i], x, 1.72, 25.47, 0, 0.9, 0.25, '#17161c', '#ffe14a'); box('prize', x, 0.75, 25.55, 0.9, 0.12, 0.3, 0x22242c, false); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.12), new THREE.MeshBasicMaterial({ color: COL[(i + 2) % 6] })); scr.position.set(x, 1.3, 25.48); zones.up.add(scr); live.push((t) => { scr.position.x = x + Math.sin(t * 2 + i) * 0.28; scr.position.y = 1.35 + Math.cos(t * 3 + i) * 0.18 }) }
  for (let i = 0; i < 10; i++) balloon('prize', 60 + (i * 1.13) % 6, 2.1 + (i % 4) * 0.35, 34.8 + (i % 3) * 0.3, COL[i % 6]); cyl('prize', 62, 0, 32.5, 1.4, 1.5, 0.2, 0xffe14a); plats.push([60.7, 31.2, 63.3, 33.8, 0.2]); S('prize', ['PRIZE', 'COUNTER'], 73.86, 3.4, 30, -Math.PI / 2, 3.4, 1, '#ff5fae', '#fff'); bunting('prize', 53, 25, 67, 35)
  // ---- comedy corner ----
  box('comedy', 70, 0, 45, 7.8, 0.6, 12, 0x5a3418, false); plats.push([66.1, 39, 74, 51, 0.6]); box('comedy', 66.05, 0, 45, 0.1, 0.55, 12.1, 0xffd23e, false); for (let i = 0; i < 22; i++) B.comedy.add(G.cyl(0.3, 0.32, 3.6, 10), i % 2 ? 0x6b2fb3 : 0x7d3fc8, [73.4, 2.4, 39 + i * 0.57]); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B.comedy.add(G.cyl(0.22, 0.28, 3.6, 10), 0xd9a520, [66.8, 2.4, 45 + s * (4.7 + i * 0.4)]); box('comedy', 66.8, 3.55, 45, 0.35, 0.6, 12, 0xd9a520, false); S('comedy', ['THE FREDBEAR &', 'SPRINGBONNIE SHOW'], 72.9, 2.75, 45, -Math.PI / 2, 4, 1.2, '#6b2fb3', '#ffd23e')
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const x = 56.5 + r * 2.6, z = 40 + i * 1.65; if (Math.abs(z - 45) < 0.5) continue; box('comedy', x, 0, z, 0.7, 0.45, 0.9, 0xb0324a); box('comedy', x - 0.32, 0.4, z, 0.14, 0.65, 0.9, 0xb0324a, false) } for (const z of [37, 53]) for (const x of [57, 62]) cyl('comedy', x, 0, z, 0.25, 0.32, 3.9, 0xffe9b8, true)
  // ---- dining + kitchen ----
  for (let i = 0; i < 4; i++) for (const z of [45, 49.4]) table('dining', 6 + i * 5.2, z, COL[(i + (z > 46 ? 2 : 0)) % 4]); box('dining', 20.5, 0, 54.2, 9, 1, 0.9, 0xe8473f); box('dining', 20.5, 1, 54.2, 9.2, 0.07, 1.1, 0xffe9b8, false); for (let i = 0; i < 3; i++) { box('dining', 24.2 - i * 0.6, 1.07, 54.2, 0.5, 0.7, 0.5, COL[i], false) } box('dining', 5.5, 0, 54.4, 5, 0.5, 1, 0x9a5be0); box('dining', 5.5, 0.5, 54.85, 5, 0.8, 0.2, 0x9a5be0, false); S('dining', 'BIRTHDAY BOOTH', 5.5, 2.4, 55.86, Math.PI, 3.4, 0.7, '#ff5fae', '#fff'); S('dining', ['PIZZA  *  SODA  *  ICE CREAM'], 20.5, 2.6, 55.86, Math.PI, 7, 0.8, '#ffd45a', '#c22b2b'); for (let i = 0; i < 6; i++) balloon('dining', 3.2 + i * 0.95, 2 + (i % 3) * 0.3, 55.4, COL[i]); bunting('dining', 3, 43, 27, 43); bunting('dining', 3, 47.2, 27, 47.2); B.dining.add(G.cyl(0.3, 0.32, 0.22), 0xffffff, [19, 1.2, 54.2]).add(G.cyl(0.22, 0.24, 0.18), 0xff9fd2, [19, 1.4, 54.2])
  for (let i = 0; i < 4; i++) { box('kitchen', 18 + i * 1.7, 0, 65.2, 1.5, 0.95, 1.2, 0xc9d2da, true, 'metal'); box('kitchen', 18 + i * 1.7, 0.3, 64.58, 1, 0.4, 0.03, i % 2 ? 0xff8a3a : 0x22242c, false, 'glow') } for (const z of [58.5, 61, 63.5]) box('kitchen', 3.2, 0, z, 1.6, 2.3, 1.9, 0xe4eaef, true, 'metal'); box('kitchen', 11, 0, 61, 5, 0.95, 1.3, 0xc9d2da, true, 'metal'); box('kitchen', 19, 0, 61, 5, 0.95, 1.3, 0xc9d2da, true, 'metal'); for (let i = 0; i < 5; i++) { cyl('kitchen', 9.3 + i * 0.85, 0.95, 61, 0.33, 0.33, 0.04, 0xf0b040); for (let q = 0; q < 5; q++) B.kitchen.add(G.cyl(0.05, 0.05, 0.02), 0xc92a20, [9.3 + i * 0.85 + Math.cos(q * 1.3) * 0.2, 1, 61 + Math.sin(q * 1.3) * 0.2]) } shelf('kitchen', 27.2, 61, 0.8, 6, [0xd9a066, 0xe8473f, 0xffffff, 0x35b56a]); cyl('kitchen', 22, 0.95, 61, 0.28, 0.3, 0.12, 0xff7fc0); S('kitchen', "MR. CUPCAKE'S CHARGER", 22, 1.5, 60.3, 0, 1.3, 0.3, '#ff5fae')
  // ---- staff rooms ----
  S('hall', 'STAFF ONLY', 56, 3.2, 2.14, 0, 2.4, 0.6, '#35506f'); box('office', 66, 0, 3.3, 9, 0.75, 1.1, 0x54616f); for (let i = 0; i < 5; i++) { box('office', 62.6 + i * 1.7, 0.8, 2.9, 1.5, 0.95, 0.15, 0x17161c, false); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.8), new THREE.MeshBasicMaterial({ color: 0x24506a })); s.position.set(62.6 + i * 1.7, 1.28, 2.99); zones.up.add(s); live.push((t) => s.material.color.setHSL(0.55, 0.4, 0.22 + Math.sin(t * 7 + i * 2) * 0.015 + ((t * 0.3 + i) % 3 < 0.05 ? 0.3 : 0))) }
  S('office', ['FAZVISION', 'Someone is always watching.'], 66, 2.5, 2.14, 0, 5, 0.9, '#17263a', '#7fd8ff'); box('office', 72.5, 0, 6.6, 1.2, 1.3, 1.2, 0x8a919c); cyl('office', 66, 0.42, 4.7, 0.3, 0.3, 0.1, 0x22242c); cyl('office', 66, 0, 4.7, 0.05, 0.25, 0.42, 0x22242c)
  table('break', 66, 11, 0xffd45a); for (let i = 0; i < 2; i++) { box('break', 71 + i * 1.3, 0, 8.7, 1.1, 2, 0.8, i ? 0x2f62d9 : 0xe8473f); box('break', 70.9 + i * 1.3, 0.8, 9.12, 0.7, 1, 0.02, 0xe8f6ff, false, 'glow') } for (let i = 0; i < 6; i++) { box('break', 61 + i * 0.62, 0, 13.6, 0.6, 1.9, 0.5, i === 2 ? 0xf0a020 : 0x6d8aa8); } S('break', 'OLIVER', 62.24, 1.5, 13.33, Math.PI, 0.45, 0.16, '#fff', '#111'); S('break', ['SMILE!', 'THE COMPANY', 'IS PROUD OF YOU', '(LEGALLY)'], 73.86, 1.9, 12, -Math.PI / 2, 1.4, 1.5, '#35b56a', '#fff', false); box('break', 58.3, 1.2, 12.4, 0.25, 0.5, 0.4, 0x22242c, false); S('break', 'CLOCK IN / OUT', 58.13, 2, 12.4, Math.PI / 2, 1, 0.35, '#c22b2b')
  for (const x of [62, 66.5]) { cyl('parts', x, 0, 17.5, 1.1, 1.2, 0.25, 0xf0a020); plats.push([x - 1, 16.5, x + 1, 18.5, 0.25]); for (const s of [-1, 1]) box('parts', x + s * 1.35, 0, 16.6, 0.15, 2.6, 0.15, 0x5a6a80, true, 'metal') } box('parts', 71.5, 0, 15.2, 4, 0.8, 1, 0x54616f); for (let i = 0; i < 3; i++) { box('parts', 70.2 + i * 1.3, 0.82, 14.9, 1.1, 0.75, 0.1, 0x17161c, false); box('parts', 70.2 + i * 1.3, 0.88, 14.97, 0.98, 0.62, 0.01, 0x1c8a5a, false, 'glow') } shelf('parts', 66, 23.4, 12, 0.8, [0x9a5a2c, 0x5a63d6, 0xffd02e, 0xc93a2c, 0x8d95a5, 0x1fae5a]); for (const [i, c] of [0x9a5a2c, 0x5a63d6, 0xffd02e].entries()) B.parts.add(G.ball(0.28), c, [73.2, 1.25, 18 + i * 1.3]).add(G.box(0.7, 0.9, 0.7), 0x6d7480, [73.2, 0.45, 18 + i * 1.3]); solids.push([72.8, 17.5, 74, 21]); S('parts', ['FAZCARE STATION', 'A happy robot is a quiet robot'], 66, 2.9, 14.14, 0, 5, 0.9, '#35506f', '#ffd45a')
  for (const z of [4, 13, 18]) box('back', 22.6, 0, z, 0.8, 1, 1.4, 0x3a3550); for (const z of [3.4, 5.6, 9.2, 11]) shelf('archive', 14, z, 7, 0.6, [0xe0cfa0, 0xb89a62, 0x8a5a3a, 0x5a6a80]); box('archive', 9.3, 0, 7, 1.2, 0.78, 3, 0x6b4a2a); box('archive', 9, 0.8, 7, 0.1, 0.7, 1, 0x17161c, false); box('archive', 9.06, 0.86, 7, 0.02, 0.58, 0.88, 0xc9a040, false, 'glow'); S('archive', 'RECORDS ARCHIVE', 8.14, 3, 7, Math.PI / 2, 3, 0.6, '#6b5432', '#ffe9b8'); poster('archive', 21.86, 10.6, -Math.PI / 2, ['GRAND', 'OPENING', 'PHOTO'], '#8a744e')
  const lift = (r, x, z, s) => { box(r, x, 0, z, 0.3, 2.7, 2.6, 0xf0a020, false); for (const q of [-0.62, 0.62]) box(r, x + s * 0.18, 0.05, z + q, 0.06, 2.4, 1.18, 0x8d95a5, false, 'metal'); box(r, x + s * 0.2, 1.1, z + 1.55, 0.05, 0.3, 0.2, 0x35ff8a, false, 'glow') }; lift('lift', 14.3, 15, 1); lift('blift', 88.3, 20, 1); S('blift', 'NOT FOR CUSTOMERS', 92, 2.8, 16.14, 0, 3, 0.6, '#5a4a10', '#ffe14a')
  // ---- basement ----
  for (const z of [5, 12, 22, 33]) box('bhall', 99.5, 0, z, 0.6, 0.9, 1.2, 0x4a4f4a); for (let i = 0; i < 9; i++) B.bhall.add(G.cyl(0.09, 0.09, 4), [0x6a3a2a, 0x4a5a4a, 0x5a5a3a][i % 3], [96.4 + (i % 3) * 0.25, 3.9, 4 + Math.floor(i / 3) * 12 + 2], [1.57, 0, 0], [1, 3, 1], 'metal')
  for (const x of [103.5, 107.5]) { box('gen', x, 0, 6, 2.6, 1.7, 3.4, 0x6a6a30); cyl('gen', x, 1.7, 6, 0.35, 0.5, 1.2, 0x3a3f3a); box('gen', x, 0.9, 7.73, 0.9, 0.5, 0.03, 0xffb030, false, 'glow') } box('gen', 112.8, 0, 8, 0.8, 2.2, 3, 0x5a6a5a); for (let i = 0; i < 4; i++) { box('net', 103 + i * 2.4, 0, 19.5, 1.1, 2.3, 2, 0x1c232b); for (let q = 0; q < 9; q++) box('net', 102.7 + i * 2.4 + (q % 3) * 0.3, 0.6 + Math.floor(q / 3) * 0.5, 20.52, 0.12, 0.05, 0.02, [0x35ff8a, 0x35c8ff, 0xffb030][(q + i) % 3], false, 'glow') } box('net', 112.8, 0, 16.5, 1, 0.9, 2.4, 0x3a4550); box('net', 112.9, 0.92, 16.5, 0.1, 0.8, 1.6, 0x35c8ff, false, 'glow')
  shelf('old', 105, 28, 6, 0.7, [0x4a3a20, 0x3a3a3a, 0x5a4a30]); shelf('old', 105, 33.5, 6, 0.7, [0x4a3a20, 0x3a3a3a, 0x5a2a24]); for (let i = 0; i < 6; i++) B.old.add(G.ball(0.27, 12), [0x6a4326, 0x3f4590, 0x9a8430, 0x7a3028, 0x2a6a40, 0x8a8480][i], [111.5 + (i % 2) * 0.9, 0.25, 32.5 + i * 0.6], [i, i * 2, 0]); solids.push([111, 32, 113, 36])
  box('hidden', 120, 0, 13, 5, 0.8, 1.1, 0x4a3a28); box('hidden', 120, 0.8, 12.7, 1.6, 1, 0.1, 0x17161c, false); box('hidden', 120, 0.88, 12.77, 1.45, 0.82, 0.01, 0x8a1a14, false, 'glow'); shelf('hidden', 125.2, 21, 0.7, 10, [0x6b5432, 0x4a3a28, 0x7a2a20]); cyl('hidden', 119, 0, 23, 1.1, 1.2, 0.25, 0x5a1a14); for (const s of [-1, 1]) box('hidden', 119 + s * 1.35, 0, 22.2, 0.15, 2.8, 0.15, 0x3a3f3a, true, 'metal'); S('hidden', ['RECLAIM INITIATIVE', 'nothing is ever wasted'], 120, 2.8, 12.14, 0, 5, 1, '#2a0d0a', '#ff9a70')
  for (const id in B) B[id].build(zone(id))
  // sliding doors
  const dg = new Bucket().add(G.box(1.8, 2.66, 0.1), 0xdfe6ee, [0, 1.33, 0]).add(G.box(1.5, 0.5, 0.12), 0x7fc8e8, [0, 1.75, 0], [0, 0, 0], 1).add(G.box(1.8, 0.16, 0.13), 0xf0a020, [0, 0.9, 0])
  for (const d of doors) if (d.kind === 'door') { d.m = dg.build(new THREE.Group()); d.m.position.set(d.x, 0, d.z); d.m.rotation.y = d.v ? Math.PI / 2 : 0; zones[d.x > 88 ? 'down' : 'up'].add(d.m); const lm = new THREE.MeshBasicMaterial({ color: 0xff3030 }); for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.05), lm); l.position.set(0.7, 1.15, s * 0.08); d.m.add(l) } d.lm = lm; dg.l.toy = dg.l.toy.slice() }
  for (const s of solids) for (let i = Math.floor(s[0] / 2); i <= Math.floor(s[2] / 2); i++) for (let j = Math.floor(s[1] / 2); j <= Math.floor(s[3] / 2); j++) { const x = i * 2 + 1, z = j * 2 + 1; if (x > s[0] - 0.35 && x < s[2] + 0.35 && z > s[1] - 0.35 && z < s[3] + 0.35) blocked.add(i * 100 + j) }
  return zones
}
