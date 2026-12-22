// Mister Glimmer: an original villain. A paper lantern head on a long patchwork coat. Bored children follow his light.
// Nobody is ever hurt: blow out his light and he is gone, and staff always stop him at the front doors.
import * as THREE from 'three'
import { Bucket, G } from './geo.js'
import { ell, cap, U, cut, slab, flat, mesh, rope } from './sdf.js'
const Z = [0, 0, 0], joint = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g }
export function buildGlimmer() {
  const root = new THREE.Group(), body = joint(root, 0, 0, 0), k = new Bucket(), PATCH = [0x1f5a4a, 0x2f7560, 0x17443a, 0x8a5a2c, 0x23695a]
  const COAT = cut(0.02, U(0.1, flat(cap([0, 0.55, 0], [0, -0.35, 0], 0.13, 0.25), 0.75), flat(cap([-0.17, 0.52, 0], [0.17, 0.52, 0], 0.075), 1)), slab('y', -9, -0.5))
  k.add(mesh('gco', COAT, 0.016), (x, y, z) => PATCH[Math.abs(Math.floor(x * 7 + 0.3) * 3 + Math.floor(y * 6) * 5 + (z > 0 ? 1 : 2)) % 5], [0, 1.02, 0], Z, 1, 'fur')
  for (let i = 0; i < 5; i++) k.add(G.ball(0.026), 0xe8b84a, [0, 1.46 - i * 0.16, 0.13 + i * 0.022], Z, [1, 1, 0.5], 'metal')
  for (const s of [-1, 1]) k.add(G.cyl(0.035, 0.03, 0.55), 0x1a1c22, [s * 0.1, 0.3, 0], Z, 1, 'toy').add(mesh('gsh', cut(0.01, U(0.04, ell(Z, [0.055, 0.05, 0.08]), cap([0, -0.01, 0.06], [0, 0.05, 0.2], 0.045, 0.02)), slab('y', -9, -0.035)), 0.012), 0x8a3a22, [s * 0.1, 0.04, 0.02], Z, 1, 'gloss')
  k.add(G.cyl(0.03, 0.04, 0.16), 0x1a1c22, [0, 1.67, 0], Z, 1, 'metal').build(body)
  const head = joint(body, 0, 1.96, 0), h = new Bucket()
  const paper = new THREE.Mesh(new THREE.LatheGeometry(Array.from({ length: 41 }, (_, i) => { const u = i / 40; return new THREE.Vector2(0.09 + Math.sin(u * Math.PI) * 0.17 + Math.abs(Math.sin(u * Math.PI * 7)) * 0.012, u * 0.46 - 0.23) }), 40), new THREE.MeshStandardMaterial({ color: 0xffdf9a, emissive: 0xff9a2a, emissiveIntensity: 0.75, roughness: 0.9, side: 2 })); head.add(paper)
  h.add(G.cyl(0.1, 0.1, 0.035, 28), 0x2a1c16, [0, 0.24, 0], Z, 1, 'toy').add(G.cyl(0.1, 0.1, 0.035, 28), 0x2a1c16, [0, -0.24, 0], Z, 1, 'toy').add(G.tor(0.055, 0.009), 0xe8b84a, [0, 0.3, 0], Z, 1, 'metal')
  for (const s of [-1, 1]) h.add(rope([[s * 0.135, 0.03, 0.228], [s * 0.09, 0.075, 0.25], [s * 0.045, 0.03, 0.262]], 0.013, 16), 0x20120c, Z, Z, 1, 'toy')
  h.add(rope([[-0.13, -0.045, 0.228], [-0.07, -0.1, 0.245], [0, -0.12, 0.25], [0.07, -0.1, 0.245], [0.13, -0.045, 0.228]], 0.011, 24), 0x20120c, Z, Z, 1, 'toy'); for (let i = -3; i < 4; i++) h.add(G.cap(0.005, 0.034), 0x20120c, [i * 0.036, -0.115 + i * i * 0.0065, 0.254 - Math.abs(i) * 0.005], Z, 1, 'toy'); h.build(head)
  const arms = [-1, 1].map((s) => { const a = joint(body, s * 0.22, 1.53, 0), q = new Bucket().add(G.cap(0.052, 0.62), 0x2f7560, [0, -0.32, 0], Z, 1, 'fur').add(G.tor(0.055, 0.016), 0xe8b84a, [0, -0.64, 0], [1.57, 0, 0], 1, 'metal').add(G.ball(0.055), 0xf1e6d0, [0, -0.72, 0], Z, [0.8, 1.1, 0.6]); for (let i = 0; i < 4; i++) q.add(G.cap(0.011, 0.1), 0xf1e6d0, [(i - 1.5) * 0.024, -0.82, 0], [0, 0, (i - 1.5) * 0.12]); q.build(a); return a })
  const glow = new THREE.PointLight(0xffa040, 5, 7, 1.6); glow.position.y = 1.95; root.add(glow)
  return { root, animate(t, mv) { const w = mv ? Math.sin(t * 5) : 0; body.position.y = Math.abs(w) * 0.05; body.rotation.z = Math.sin(t * 2.2) * 0.045; head.rotation.z = Math.sin(t * 1.3) * 0.22; head.rotation.y = Math.sin(t * 0.8) * 0.3; arms[0].rotation.set(-0.15 + w * 0.3, 0, -0.12); arms[1].rotation.set(-1.35 + Math.sin(t * 3) * 0.2, 0, 0.15); const f = 0.85 + Math.sin(t * 13) * 0.08 + Math.sin(t * 7.3) * 0.07; paper.material.emissiveIntensity = 0.75 * f; glow.intensity = 5 * f } }
}
const DOOR = [40, 55], START = [[23, 41], [42, 44], [55, 45], [31, 25]]
// g: { P, T, dt, day, clock, route, move, toast, sfx, busy, kids }
export function makeGlimmer(rig) {
  const o = { rig, on: false, x: 0, z: 0, y: 0, yaw: 0, path: null, next: 60, kid: null, seen: false, charm: 0, stopped: 0, lock: 0, lockWait: 0, day: 1 }
  const leave = () => { if (o.kid && o.kid.st === 'lured') o.kid.st = 'stray'; o.on = false; o.kid = null; o.path = null; o.charm = 0; o.next = 34 - o.day * 3 }
  o.reset = () => { o.on = false; o.kid = null; o.path = null; o.charm = 0; o.stopped = o.lock = o.lockWait = 0; o.next = 40 }
  o.update = (g) => {
    o.day = g.day; o.lock -= g.dt; o.lockWait -= g.dt; if (g.guard && !o.on) o.next = Math.min(o.next, 9)
    if (g.busy) { if (o.on) { if (o.kid?.st === 'lured') g.kids.sendHome(o.kid); leave() } return }
    if (!o.on) {
      if (g.clock < 480 || (o.next -= g.dt) > 0) return
      const k = g.kids.here().filter((q) => !q.st && (g.guard || q.fun < 85)).sort((a, b) => a.fun - b.fun)[0], s = START.filter((q) => Math.hypot(q[0] - g.P.x, q[1] - g.P.z) > 9)
      const from = s[(Math.random() * s.length) | 0], p = k && from && g.route(...from, k.hx, k.hz); if (!p) { o.next = 5; return }
      Object.assign(o, { on: true, kid: k, x: from[0], z: from[1], path: p, charm: 0, arrive: false }); g.sfx('note', 60); setTimeout(() => g.sfx('note', 66), 350)
      g.toast(o.seen ? `Mister Glimmer is creeping towards ${k.name}! Blow out his light!` : `Who is THAT? A man with a lantern head is creeping towards ${k.name}. Get close and blow out his light!`, 1); o.seen = true; return
    }
    const k = o.kid; if (k.st && k.st !== 'lured') return leave()
    if (!k.st) { // creeping up, then the light starts to charm them
      if (Math.hypot(o.x - k.x, o.z - k.z) > 1.8 && o.path) { if (g.move(o, 1.2 + g.day * 0.14, g.dt)) o.path = null } else { o.path = null; o.mv = 0; o.yaw = Math.atan2(k.x - o.x, k.z - o.z); if ((o.charm += g.dt) > 5.5 - g.day * 0.5) { k.st = 'lured'; o.path = g.route(o.x, o.z, ...DOOR); g.sfx('alert'); g.toast(`${k.name} is following Mister Glimmer to the front doors! Stop him!`, 1); if (!o.path) return g.kids.sendHome(k), leave() } }
    } else { k.lead = o; if (o.lock > 0 && Math.hypot(o.x - DOOR[0], o.z - DOOR[1]) < 3) { o.mv = 0; return } if (g.move(o, 1.15 + g.day * 0.11, g.dt)) { g.kids.lost++; g.kids.sendHome(k); g.toast(`Staff stopped Mister Glimmer at the front doors. ${k.name} is safe, but that was close!`, 1); leave() } }
  }
  o.things = (g) => o.on ? [{ x: o.x, z: o.z, r: 2.9, p: 2.5, t: "Blow out Mister Glimmer's light!", f: () => { const k = o.kid, had = k.st === 'lured'; if (had) k.st = 'follow'; else k.fun = 90; o.stopped++; g.sfx('static'); g.sfx('pop'); g.toast(had ? `Poof! He's gone. Walk ${k.name} back to the show!` : `Poof! He's gone, and ${k.name} is safe.`); o.kid = null; leave() } }] : []
  o.text = () => o.on ? `<br><b style="color:#ffc46b">Mister Glimmer: near ${o.kid.name}!</b>` : ''
  return o
}
