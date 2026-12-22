// Brand-new original characters for Sebastian to look at. They are only in the preview page (newcast.html), not in the game.
import * as THREE from 'three'
import { Bucket, G } from './geo.js'
import { ell, cap, box, ring, tube, U, cut, I, off, mx, slab, flat, mesh, march, rope, lathe } from './sdf.js'
const Z = [0, 0, 0], INK = 0x15131f
const joint = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g }
const ball = new THREE.SphereGeometry(1, 36, 24)
// Eyes: white ball, coloured iris, pupil, sparkle and a lid that blinks.
function eye(parent, x, y, z, r, iris, lid) {
  const e = joint(parent, x, y, z)
  new Bucket().add(ball, 0xfffcf4, Z, Z, r, 'gloss').add(ball, iris, [0, 0, r * 0.62], Z, [r * 0.62, r * 0.62, r * 0.42], 'gloss').add(ball, INK, [0, 0, r * 0.83], Z, [r * 0.34, r * 0.34, r * 0.25], 'gloss').add(ball, 0xffffff, [r * 0.2, r * 0.26, r * 1.0], Z, r * 0.11, 'glow').build(e, false)
  const l = joint(e, 0, 0, 0); new Bucket().add(new THREE.SphereGeometry(r * 1.09, 32, 14, 0, 6.2832, 0, 1.6), lid, Z, Z, 1, 'toy').build(l, false); l.rotation.x = -0.7; return l
}
const smile = (f, w, y, up, r) => rope([-1, -0.5, 0, 0.5, 1].map((i) => march(f, [i * w, y + i * i * up, 0.84], [0, 0, -1], 1.6).slice(0, 3)), r, 24)
const blink = (lids) => (t) => { const k = t % 3.7 < 0.14 ? 0.75 : -0.7; for (const l of lids) l.rotation.x = k }

export function kettlewick() { // a walking teapot who brews the party tea
  const root = new THREE.Group(), b = joint(root, 0, 0.62, 0), k = new Bucket(), TEAL = 0x1f9c94, COP = 0xd98247
  const BODY = U(0.08, ell(Z, [0.37, 0.33, 0.34]), ell([0, -0.14, 0], [0.3, 0.2, 0.28]))
  k.add(mesh('kwb', BODY, 0.0095), (x, y) => Math.abs(y + 0.2) < 0.018 ? 0xfff0d2 : TEAL, Z, Z, 1, 'gloss')
  k.add(mesh('kws', cut(0.01, U(0.05, cap([0.3, -0.08, 0], [0.47, 0.06, 0], 0.085, 0.06), cap([0.47, 0.06, 0], [0.55, 0.25, 0], 0.056, 0.042), ell([0.565, 0.27, 0], [0.062, 0.03, 0.055], [0, 0, -0.5])), ell([0.575, 0.29, 0], [0.036, 0.03, 0.033], [0, 0, -0.5])), 0.011), COP, Z, Z, 1, 'metal')
  k.add(rope([[-0.31, 0.17, 0], [-0.5, 0.21, 0], [-0.56, 0.02, 0], [-0.46, -0.13, 0], [-0.31, -0.13, 0]], 0.034, 40), COP, Z, Z, 1, 'metal')
  for (const s of [-1, 1]) k.add(ball, 0xff9d8a, march(BODY, [s * 0.215, -0.045, 0.84], [0, 0, -1], 1.6).slice(0, 3), [0, s * 0.6, 0], [0.042, 0.03, 0.01], 'toy').add(G.cyl(0.03, 0.036, 0.2), 0x7b4a2e, [s * 0.14, -0.38, 0], Z, 1, 'metal').add(mesh('kwf', cut(0.01, U(0.03, ell([0, 0, 0.05], [0.085, 0.07, 0.13]), ell(Z, [0.07, 0.085, 0.075])), slab('y', -9, -0.045)), 0.011), 0xb2572e, [s * 0.15, -0.555, 0.02], [0, s * 0.18, 0], 1, 'gloss')
  k.add(smile(BODY, 0.1, -0.085, 0.045, 0.011), INK, Z, Z, 1, 'gloss').build(b)
  const lid = joint(b, 0, 0.27, 0); new Bucket().add(lathe([[0, -0.025], [0.21, -0.025], [0.235, -0.01], [0.225, 0.015], [0.17, 0.065], [0.08, 0.105], [0, 0.12]], 48), COP, Z, Z, 1, 'metal').add(ball, 0xffcf5c, [0, 0.155, 0], Z, 0.045, 'gloss').build(lid)
  const puffs = [0, 1, 2].map(() => { const m = new THREE.Mesh(ball, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, roughness: 1 })); b.add(m); return m }), bl = blink([-1, 1].map((s) => eye(b, s * 0.105, 0.075, 0.275, 0.078, 0x8a4fd0, 0x17807a)))
  return { root, tick(t) { bl(t); b.rotation.z = Math.sin(t * 2) * 0.05; b.position.y = 0.62 + Math.abs(Math.sin(t * 2)) * 0.02; lid.position.y = 0.27 + Math.max(0, Math.sin(t * 9)) * 0.018; lid.rotation.z = Math.sin(t * 9) * 0.04; puffs.forEach((m, i) => { const u = (t * 0.45 + i / 3) % 1; m.position.set(0.59 + Math.sin(u * 5 + i) * 0.03, 0.33 + u * 0.4, 0); m.scale.setScalar(0.025 + u * 0.055); m.material.opacity = 0.65 * (1 - u) }) } }
}

export function luma() { // a shy moth who carries the light in her tummy
  const root = new THREE.Group(), b = joint(root, 0, 0.72, 0), k = new Bucket(), LIL = 0xb79be0, CRM = 0xfff1d6
  const FLUFF = (x, y, z) => U(0.05, ring([0, 0.13, 0.005], 0.11, 0.075), ell([0, 0.1, 0.03], [0.17, 0.09, 0.14]))(x, y, z) + Math.sin(Math.atan2(x, z) * 13) * 0.007
  const HEAD = U(0.05, ell([0, 0.34, 0], [0.205, 0.175, 0.18]), mx(ell([0.09, 0.3, 0.06], [0.1, 0.09, 0.11])))
  k.add(mesh('luh', HEAD, 0.011), LIL, Z, Z, 1, 'fur').add(mesh('luf', FLUFF, 0.0095), CRM, Z, Z, 1, 'fur').add(mesh('lub', U(0.05, cap([0, 0.05, 0], [0, -0.05, 0], 0.115, 0.13)), 0.012), LIL, Z, Z, 1, 'fur')
  k.add(ball, 0xffd873, [0, -0.2, 0], Z, [0.125, 0.15, 0.125], 'glow'); for (let i = 0; i < 4; i++) k.add(G.tor(1, 0.09), 0x5b4a80, [0, -0.11 - i * 0.062, 0], [1.571, 0, 0], [0, 1, 2, 3].map((n) => [0.112, 0.126, 0.122, 0.1][n])[i], 'metal')
  for (const s of [-1, 1]) {
    k.add(rope([[s * 0.06, 0.49, 0.03], [s * 0.12, 0.62, 0.05], [s * 0.24, 0.7, 0.06]], 0.0095, 20), 0x5b4a80, Z, Z, 1, 'toy'); for (let i = 0; i < 7; i++) k.add(G.cap(0.007, 0.075 - i * 0.006), CRM, [s * (0.09 + i * 0.024), 0.57 + i * 0.021, 0.045], [0, 0, s * 0.75], 1, 'fur')
    k.add(rope([[s * 0.1, 0.03, 0.05], [s * 0.2, -0.05, 0.12], [s * 0.13, -0.1, 0.2]], 0.021, 20), 0x5b4a80, Z, Z, 1, 'toy').add(ball, CRM, [s * 0.12, -0.1, 0.205], Z, 0.034, 'fur').add(rope([[s * 0.06, -0.3, 0], [s * 0.08, -0.45, 0.02], [s * 0.08, -0.6, 0.0]], 0.02, 16), 0x5b4a80, Z, Z, 1, 'toy').add(ball, CRM, [s * 0.08, -0.64, 0.03], Z, [0.05, 0.04, 0.075], 'fur').add(ball, 0xff9fc0, march(HEAD, [s * 0.15, 0.27, 0.84], [0, 0, -1], 1.6).slice(0, 3), [0, s * 0.7, 0], [0.028, 0.02, 0.007], 'toy')
  }
  k.add(smile(HEAD, 0.035, 0.262, 0.014, 0.0075), INK, Z, Z, 1, 'gloss').build(b)
  const wings = [-1, 1].map((s) => {
    const w = joint(b, s * 0.06, 0.08, -0.12), edge = (x, y, z) => Math.max(U(0.05, ell([0.31, 0.2, 0], [0.33, 0.21, 0.4], [0, 0, 0.5]), ell([0.23, -0.17, 0], [0.22, 0.19, 0.4], [0, 0, -0.5]))(x, y, z) + Math.sin(Math.atan2(y, x) * 22) * 0.006, Math.abs(z) - 0.013)
    const paint = (x, y) => { const d = Math.hypot(x - 0.38, y - 0.25), e = Math.hypot(x - 0.27, y + 0.2); return d < 0.04 || e < 0.03 ? INK : d < 0.085 || e < 0.062 ? 0xffd873 : d < 0.11 || e < 0.082 ? 0x5b4a80 : Math.sin(Math.hypot(x, y) * 42) > 0.72 ? 0xd9c6f5 : 0x9a78cf }
    new Bucket().add(mesh('luw', edge, 0.0058), paint, Z, s < 0 ? [0, Math.PI, 0] : Z, 1, 'fur').build(w); return w
  }), bl = blink([-1, 1].map((s) => eye(b, s * 0.085, 0.355, 0.128, 0.072, 0x2fb5a0, 0x9a78cf)))
  return { root, tick(t) { bl(t + 1); b.position.y = 0.78 + Math.sin(t * 1.6) * 0.05; wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * (-0.15 + Math.sin(t * 5) * 0.3) }) } }
}

export function spinnaker() { // a snail DJ with a record player for a shell
  const root = new THREE.Group(), b = joint(root, 0, 0, 0), k = new Bucket(), MINT = 0x8fdc9c, CORAL = 0xff7a5c
  const BODY = U(0.09, flat(cap([0, 0.08, 0], [0, 0.08, 0.01], 0.13), 1), cap([0, 0.075, -0.5], [0, 0.09, 0.2], 0.035, 0.13), cap([0, 0.12, 0.22], [0, 0.42, 0.33], 0.125, 0.115), ell([0, 0.5, 0.35], [0.165, 0.14, 0.15]))
  k.add(mesh('spb', cut(0.012, BODY, slab('y', -9, 0.012)), 0.012), (x, y, z) => y < 0.05 ? 0xf7e7a6 : z > 0.3 && y < 0.36 && Math.abs(x) < 0.075 ? 0xf7e7a6 : MINT, Z, Z, 1, 'gloss')
  for (const s of [-1, 1]) k.add(cap2(s), MINT, Z, Z, 1, 'gloss').add(ball, 0xff9f9f, march(BODY, [s * 0.11, 0.46, 0.84], [0, 0, -1], 1.6).slice(0, 3), [0, s * 0.6, 0], [0.028, 0.02, 0.007], 'toy').add(G.tor(0.058, 0.022), CORAL, [s * 0.168, 0.51, 0.34], [0, 1.571, 0], 1, 'gloss').add(ball, 0x2b2740, [s * 0.165, 0.51, 0.34], Z, [0.03, 0.055, 0.055], 'toy')
  k.add(rope([[-0.17, 0.54, 0.34], [-0.12, 0.655, 0.32], [0, 0.69, 0.31], [0.12, 0.655, 0.32], [0.17, 0.54, 0.34]], 0.016, 32), CORAL, Z, Z, 1, 'gloss').add(smile(BODY, 0.062, 0.44, 0.03, 0.0095), INK, Z, Z, 1, 'gloss').build(b)
  const shell = joint(b, 0, 0.42, -0.13); shell.rotation.z = 0
  const wood = new Bucket().add(mesh('spc', tube(Z, 0.33, 0.12, 0.06, [0, 0, 1.571]), 0.012), (x) => Math.abs(x) < 0.03 ? 0xffd45f : CORAL, Z, Z, 1, 'gloss'); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; wood.add(ball, i % 2 ? 0xfff3b0 : 0x7de3ff, [0, Math.cos(a) * 0.332, Math.sin(a) * 0.332], Z, 0.019, 'glow') } wood.build(shell)
  const discs = [-1, 1].map((s) => { const d = joint(shell, s * 0.128, 0, 0), q = new Bucket().add(G.cyl(0.265, 0.265, 0.016, 48), 0x17151f, Z, [0, 0, 1.571], 1, 'gloss').add(G.cyl(0.09, 0.09, 0.022, 36), 0x6f5be0, Z, [0, 0, 1.571], 1, 'toy').add(ball, 0xffd45f, [s * 0.012, 0.055, 0], Z, [0.006, 0.02, 0.02], 'glow').add(ball, 0xe8e8f0, [s * 0.012, 0, 0], Z, 0.014, 'metal'); for (const r of [0.13, 0.165, 0.2, 0.235]) q.add(G.tor(r, 0.0025), 0x55506a, [s * 0.009, 0, 0], [0, 1.571, 0], 1, 'gloss'); q.build(d); return d })
  const lids = [-1, 1].map((s) => eye(b, s * 0.105, 0.79, 0.4, 0.07, 0xe0662f, 0x6cc27c)), bl = blink(lids)
  return { root, tick(t) { bl(t + 2); discs.forEach((d) => { d.rotation.x = t * 2.4 }); b.scale.set(1, 1 + Math.sin(t * 4) * 0.012, 1 - Math.sin(t * 4) * 0.012) } }
}
const cap2 = (s) => rope([[s * 0.06, 0.58, 0.35], [s * 0.085, 0.68, 0.37], [s * 0.105, 0.77, 0.385]], 0.026, 16)

export function tuskbert() { // a gentle walrus handyman with a toolbox belly
  const root = new THREE.Group(), b = joint(root, 0, 0, 0), k = new Bucket(), NAVY = 0x4a6c8c, PALE = 0xc9d8e2, ORG = 0xf39a2b
  const BODY = U(0.12, ell([0, 0.36, 0], [0.37, 0.36, 0.31]), ell([0, 0.72, 0.02], [0.27, 0.24, 0.24])), MUZ = U(0.035, mx(ell([0.082, 0.655, 0.235], [0.108, 0.082, 0.085])))
  const low = (f) => (x, y, z) => f(x, y + 0.4, z), UP = [0, 0.4, 0]; k.add(mesh('tub', low(cut(0.012, BODY, slab('y', -9, 0.015))), 0.012), NAVY, UP, Z, 1, 'fur').add(mesh('tum', MUZ, 0.0095), PALE, Z, Z, 1, 'fur').add(mesh('tun', ell([0, 0.735, 0.268], [0.052, 0.034, 0.035]), 0.0085), 0x2a2233, Z, Z, 1, 'gloss')
  const VEST = I(0.01, off(BODY, 0.02), (x, y, z) => Math.max(y - 0.56, 0.2 - y, z > 0 ? 0.17 - Math.abs(x) : -1)); k.add(mesh('tuv', low(VEST), 0.0095), (x, y) => Math.abs(y + 0.1) < 0.022 ? 0xfff3a8 : ORG, UP, Z, 1, 'fur')
  k.add(mesh('tux', box([0, 0.36, 0.3], [0.135, 0.1, 0.05], 0.025), 0.0105), 0xb8323a, Z, Z, 1, 'gloss').add(G.rbox(0.275, 0.018, 0.105, 0.006), 0x3a2430, [0, 0.4, 0.3], Z, 1, 'toy').add(G.rbox(0.05, 0.045, 0.02, 0.006), 0xe9c35a, [0, 0.395, 0.355], Z, 1, 'metal').add(rope([[-0.06, 0.46, 0.31], [-0.055, 0.5, 0.325], [0.055, 0.5, 0.325], [0.06, 0.46, 0.31]], 0.011, 24), 0xc9cfd8, Z, Z, 1, 'metal')
  for (const s of [-1, 1]) {
    k.add(rope([[s * 0.07, 0.6, 0.27], [s * 0.078, 0.51, 0.3], [s * 0.066, 0.43, 0.345]], 0.021, 20), 0xfff6e2, Z, Z, 1, 'gloss').add(ball, 0xfff6e2, [s * 0.066, 0.43, 0.345], Z, 0.021, 'gloss')
    for (let i = 0; i < 4; i++) k.add(rope([[s * 0.12, 0.68 - i * 0.022, 0.305], [s * 0.2, 0.68 - i * 0.034, 0.31], [s * 0.265, 0.655 - i * 0.045, 0.27]], 0.0042, 10), 0x33475c, Z, Z, 1, 'toy')
    k.add(mesh('tuf', flat(U(0.03, ell([0, 0, 0], [0.13, 0.05, 0.2]), ell([0.05, 0, 0.12], [0.05, 0.035, 0.08])), 1), 0.012), 0x3c5975, [s * 0.2, 0.045, 0.24], [0, s * 0.4, 0], 1, 'fur').add(ball, 0x33475c, [s * 0.105, 0.895, 0.195], [0.3, 0, s * -0.25], [0.055, 0.014, 0.016], 'fur')
  }
  k.add(G.tor(0.2, 0.014), 0xf39a2b, [0, 0.885, 0.01], [1.35, 0, 0], 1, 'toy').add(G.cyl(0.05, 0.06, 0.035, 24), 0x3a3f4d, [0, 0.93, 0.2], [1.3, 0, 0], 1, 'metal').add(ball, 0xfff2b0, [0, 0.935, 0.218], Z, [0.045, 0.045, 0.018], 'glow').build(b)
  const arms = [-1, 1].map((s) => { const a = joint(b, s * 0.31, 0.56, 0.03), q = new Bucket().add(mesh('tua', U(0.04, flat(cap([0, 0, 0], [0.06, -0.17, 0], 0.068, 0.075), 0.7), flat(ell([0.08, -0.27, 0], [0.08, 0.1, 0.07]), 0.7)), 0.0115), 0x426280, Z, s < 0 ? [0, Math.PI, 0] : Z, 1, 'fur'); if (s > 0) q.add(G.cyl(0.013, 0.013, 0.24), 0xc9cfd8, [0.09, -0.27, 0.12], [1.571, 0, 0], 1, 'metal').add(new THREE.TorusGeometry(0.036, 0.014, 10, 28, 4.6), 0xc9cfd8, [0.09, -0.27, 0.27], [0, 1.571, 0.85], 1, 'metal'); q.build(a); return a })
  const bl = blink([-1, 1].map((s) => eye(b, s * 0.1, 0.815, 0.195, 0.05, 0x7a5130, 0x3f5f7d)))
  return { root, tick(t) { bl(t + 0.6); b.rotation.z = Math.sin(t * 1.5) * 0.03; arms[0].rotation.z = -0.25 - Math.sin(t * 1.5) * 0.08; arms[1].rotation.z = 0.35 + Math.sin(t * 3) * 0.15 } }
}
export const NEWCAST = [['Kettlewick', 'The Tea Captain', kettlewick], ['Luma', 'The Lamp Moth', luma], ['Spinnaker', 'The Snail DJ', spinnaker], ['Tuskbert', 'The Fix-It Walrus', tuskbert]]
