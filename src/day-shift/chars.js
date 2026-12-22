// The cast. Each character is built from toy-like shapes, unless a real 3D model (.glb) was loaded for them.
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { Bucket, G } from './geo.js'

export const CAST = {
  freddy: { name: 'Freddy Fazbear', role: 'Lead vocalist, Show Stage', c: 0x9a5a2c, b: 0xd9a066, ear: 'bear', hat: 0x17161c, bow: 0x17161c, eye: 0x3d8bff, h: 2.15, trait: 'Friendly, charismatic and responsible.' },
  bonnie: { name: 'Bonnie the Bunny', role: 'Guitarist, Show Stage', c: 0x5a63d6, b: 0xb9c1ff, ear: 'bunny', bow: 0xe02c3c, eye: 0xff4d6a, h: 2.1, prop: 'guitar', trait: 'Energetic, creative and mischievous.' },
  chica: { name: 'Chica the Chicken', role: 'Singer, Show Stage', c: 0xffd02e, b: 0xffe680, ear: 'tuft', beak: 0xff8a1f, bib: 1, eye: 0xb352ff, h: 2.05, trait: 'Enthusiastic, talkative and food-loving.' },
  foxy: { name: 'Foxy the Pirate', role: "Pirate, Pirate's Island", c: 0xc93a2c, b: 0xf0c08c, ear: 'fox', snout: 1, patch: 1, hook: 1, tail: 'fox', eye: 0xffc21f, h: 2.1, short: 0x6b4423, trait: 'Adventurous, dramatic and slightly grumpy.' },
  polly: { name: 'Polly the Parrot', role: "Pirate, Pirate's Island", c: 0x1fae5a, b: 0xffe14a, ear: 'crest', beak: 0xf5a623, hooked: 1, wing: 0xe23b3b, tail: 'bird', eye: 0x26c6ff, h: 1.85, bandana: 0xe23b3b, trait: 'Clever, sassy and mischievous.' },
  marionette: { name: 'Marionette', role: 'Entertainer, Prize Corner', h: 2.3, trait: 'Quiet, intelligent and observant.' },
  bb: { name: 'Balloon Boy', role: 'Entertainer, Prize Corner', h: 1.4, trait: 'Hyperactive, mischievous and curious.' },
  fredbear: { name: 'Fredbear', role: 'Comedy host, Comedy Corner', c: 0xe0a21c, b: 0xffd774, ear: 'bear', hat: 0x6b2fb3, bow: 0x6b2fb3, eye: 0x4a2a0a, h: 2.2, trait: 'Sophisticated, theatrical and old-fashioned.' },
  springbonnie: { name: 'Springbonnie', role: 'Comedy performer, Comedy Corner', c: 0xd8b93a, b: 0xf6e59a, ear: 'bunny', bow: 0x6b2fb3, eye: 0x39c06a, h: 2.15, trait: 'Cheeky, playful and mischievous.' },
  cupcake: { name: 'Mr. Cupcake', role: "Chica's companion", h: 0.5, trait: 'Blinks, turns and squeaks all by himself.' },
  bombi: { name: 'Bombi', role: "Polly's companion", h: 0.55, trait: 'Playful, curious and very wobbly.' },
  scorchtrap: { name: 'Scorchtrap', role: 'Not on the roster', c: 0x5d5f2b, b: 0x3a3a20, ear: 'bunny', burnt: 1, eye: 0xe8f0ff, h: 2.25, trait: 'Quiet and calculating. (Design awaiting Sebastian\'s approval.)' },
}
export const NINE = ['freddy', 'bonnie', 'chica', 'foxy', 'polly', 'marionette', 'bb', 'fredbear', 'springbonnie']
const DARK = 0x2c2f38, STEEL = 0x8d95a5

function joint(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g }
function eyes(rig, head, x, y, z, r, iris, lid) {
  rig.lids = []; rig.pupils = []
  for (const s of [-1, 1]) {
    const e = joint(head, s * x, y, z)
    new Bucket().add(G.ball(r), 0xffffff).build(e, false)
    const p = joint(e, 0, 0, 0); new Bucket().add(G.ball(r * 0.62), iris, [0, 0, r * 0.76], [0, 0, 0], [1, 1, 0.5]).add(G.ball(r * 0.34), 0x08080a, [0, 0, r * 0.94], [0, 0, 0], [1, 1, 0.5]).add(G.ball(r * 0.12), 0xffffff, [r * 0.16, r * 0.18, r * 1.05], [0, 0, 0], 1, 'glow').build(p, false)
    const l = joint(e, 0, 0, 0); new Bucket().add(G.half(r * 1.13), lid).build(l, false); l.rotation.x = -0.75
    rig.lids.push(l); rig.pupils.push(p)
  }
}
function teeth(b, w, y, z, n, up) { for (let i = 0; i < n; i++) b.add(G.rbox(w / n * 0.8, 0.045, 0.04, 0.012), 0xfffbe8, [(i - (n - 1) / 2) * w / n, y, z - Math.abs(i - (n - 1) / 2) * 0.012], [up ? 0 : 0, 0, 0]) }

function mascot(d) {
  const root = new THREE.Group(), rig = { root }, c = d.c, b = d.b, burnt = d.burnt
  const hip = joint(root, 0, 0.92, 0); rig.hip = hip
  let k = new Bucket()
  k.add(G.ball(0.25), d.short || c, [0, 0, 0], [0, 0, 0], [1.1, 0.72, 0.9]).add(G.cyl(0.1, 0.1, 0.2), DARK, [0, 0.18, 0], [0, 0, 0], 1, 'metal')
  if (d.tail === 'fox') k.add(G.cap(0.09, 0.4), c, [0, 0.05, -0.38], [1.1, 0, 0]).add(G.ball(0.1), 0xfff2dc, [0, 0.19, -0.63])
  if (d.tail === 'bird') for (const [i, q] of [[-1, 0xe23b3b], [0, 0x2a6de0], [1, 0xf5c623]]) k.add(G.rbox(0.13, 0.5, 0.04), q, [i * 0.1, -0.15, -0.32], [0.6, 0, i * 0.25])
  if (d.ear === 'bunny' && !burnt) k.add(G.ball(0.12), b, [0, 0.02, -0.26])
  k.build(hip)
  const tor = joint(hip, 0, 0.2, 0); rig.torso = tor; k = new Bucket()
  k.add(G.ball(0.38), c, [0, 0.22, 0], [0, 0, 0], [0.95, 1, 0.78])
  if (burnt) {
    k.add(G.ball(0.2), 0x0d0c0a, [0.14, 0.2, 0.2], [0, 0, 0], [1, 1.2, 0.6])
    for (let i = 0; i < 4; i++) k.add(G.tor(0.15, 0.014, 3.6), STEEL, [0.08, 0.08 + i * 0.08, 0.22], [1.57, 0, 0.6], 1, 'metal')
    for (let i = 0; i < 9; i++) k.add(G.cap(0.015, 0.16), [0x9a2a20, 0x2a3a5a, 0x111111][i % 3], [Math.sin(i * 2) * 0.2, 0.05 + i * 0.04, 0.27], [i, 0, i * 2])
    for (let i = 0; i < 8; i++) k.add(G.ball(0.07, 10), 0x16140e, [Math.sin(i * 1.7) * 0.32, 0.05 + (i % 4) * 0.12, Math.cos(i * 1.7) * 0.25], [0, 0, 0], [1, 1, 0.4])
  } else {
    k.add(G.ball(0.3), b, [0, 0.2, 0.09], [0, 0, 0], [0.88, 0.98, 0.76])
    k.add(G.tor(0.345, 0.008), DARK, [0, 0.24, 0], [1.57, 0, 0], [1.04, 0.86, 1], 'metal')
    if (d.hat) for (const y of [0.32, 0.18]) k.add(G.ball(0.03, 10), 0x17161c, [0, y, 0.32])
    if (d.short) k.add(G.tor(0.3, 0.035), 0x3a2414, [0, 0, 0], [1.57, 0, 0], [1.03, 0.88, 1]).add(G.rbox(0.12, 0.09, 0.04), 0xf0c040, [0, 0, 0.27], [0, 0, 0], 1, 'metal')
  }
  if (d.bow) for (const s of [-1, 1]) k.add(G.cyl(0.02, 0.085, 0.15, 12), d.bow, [s * 0.085, 0.5, 0.25], [0, 0, s * 1.57]).add(G.ball(0.04, 10), d.bow, [0, 0.5, 0.27])
  k.add(G.cyl(0.075, 0.09, 0.16), DARK, [0, 0.62, 0], [0, 0, 0], 1, 'metal'); k.build(tor)
  if (d.bib) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d')
    x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 100, 124, 0, 7); x.fill(); x.font = "900 52px 'Lilita One',Impact,sans-serif"; x.textAlign = 'center'
    for (const [t, y, q] of [["LET'S", 105, '#e23b8a'], ['EAT!', 165, '#ff8a1f']]) { x.fillStyle = q; x.strokeStyle = '#5a1030'; x.lineWidth = 8; x.strokeText(t, 128, y); x.fillText(t, 128, y) }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.37, 16, 12, 1.57 - 0.65, 1.3, 0.95, 0.85), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8 })); m.position.set(0, 0.22, 0.012); tor.add(m)
  }
  const head = joint(tor, 0, 0.72, 0); rig.head = head; k = new Bucket()
  k.add(G.ball(0.34), c, [0, 0.22, 0], [0, 0, 0], [1.04, 0.92, 0.94])
  const er = (s, x, y, z, rot, f) => { const e = joint(head, s * x, y, z); e.rotation.z = -s * rot; const q = new Bucket(); f(q, s); q.build(e); (rig.ears ||= []).push(e) }
  if (d.ear === 'bear') for (const s of [-1, 1]) er(s, 0.25, 0.44, 0, 0.5, (q) => q.add(G.cyl(0.03, 0.03, 0.1), DARK, [0, 0.02, 0], [0, 0, 0], 1, 'metal').add(G.ball(0.115), c, [0, 0.12, 0], [0, 0, 0], [1, 1, 0.6]).add(G.ball(0.07), b, [0, 0.12, 0.045], [0, 0, 0], [1, 1, 0.5]))
  if (d.ear === 'bunny') for (const s of [-1, 1]) er(s, 0.13, 0.5, -0.02, 0.18, (q) => {
    if (burnt && s > 0) return q.add(G.cap(0.075, 0.12), c, [0, 0.1, 0], [0, 0, 0], [1, 1, 0.6]).add(G.cyl(0.012, 0.012, 0.35), STEEL, [0, 0.25, 0], [0, 0, 0.1], 1, 'metal')
    q.add(G.cap(0.085, 0.2), c, [0, 0.16, 0], [0, 0, 0], [1, 1, 0.6]).add(G.cap(0.05, 0.16), b, [0, 0.16, 0.035], [0, 0, 0], [1, 1, 0.5]).add(G.ball(0.045), STEEL, [0, 0.33, 0], [0, 0, 0], 1, 'metal').add(G.cap(0.08, 0.16), c, [s * 0.03, 0.48, 0.03], [0.25, 0, -s * 0.15], [1, 1, 0.6]).add(G.cap(0.046, 0.12), b, [s * 0.03, 0.48, 0.065], [0.25, 0, -s * 0.15], [1, 1, 0.5])
  })
  if (d.ear === 'fox') for (const s of [-1, 1]) er(s, 0.2, 0.44, 0, 0.35, (q) => q.add(G.cyl(0.004, 0.11, 0.32), c, [0, 0.14, 0], [0, 0, 0], [1, 1, 0.5]).add(G.cyl(0.003, 0.07, 0.22), 0x3a1814, [0, 0.12, 0.03], [0, 0, 0], [1, 1, 0.5]))
  if (d.ear === 'tuft') for (const i of [-1, 0, 1]) k.add(G.cap(0.035, 0.12), c, [i * 0.05, 0.6 - Math.abs(i) * 0.02, 0], [0, 0, -i * 0.5])
  if (d.ear === 'crest') for (const [i, q] of [[-1, 0xe23b3b], [0, 0xf5c623], [1, 0x2a6de0]]) k.add(G.cap(0.04, 0.2), q, [0, 0.58 - Math.abs(i) * 0.03, -0.04 - i * 0.09], [-0.4 - i * 0.35, 0, 0])
  if (d.bandana) k.add(G.half(0.35), d.bandana, [0, 0.3, -0.01], [-0.15, 0, 0], [1.05, 0.85, 1]).add(G.ball(0.05), d.bandana, [0.3, 0.27, -0.16]).add(G.cap(0.03, 0.14), d.bandana, [0.36, 0.17, -0.17], [0, 0, 0.4])
  if (d.hat) k.add(G.cyl(0.2, 0.2, 0.025), d.hat, [0, 0.55, 0]).add(G.cyl(0.14, 0.125, 0.2), d.hat, [0, 0.65, 0]).add(G.cyl(0.13, 0.13, 0.045), d.hat === 0x17161c ? 0xc22b2b : 0xffd23e, [0, 0.59, 0])
  const jaw = joint(head, 0, 0.09, 0.08); rig.jaw = jaw; const j = new Bucket()
  if (d.beak) {
    k.add(G.ball(0.15), d.beak, [0, 0.16, 0.34], [d.hooked ? 0.35 : 0, 0, 0], [1.05, 0.5, d.hooked ? 1.15 : 1]); if (d.hooked) k.add(G.cyl(0.05, 0.005, 0.13), d.beak, [0, 0.08, 0.49], [-0.2, 0, 0])
    j.add(G.ball(0.12), d.beak, [0, 0, 0.24], [0, 0, 0], [0.95, 0.35, 0.95])
    for (const s of [-1, 1]) k.add(G.ball(0.055), 0xff9fb0, [s * 0.25, 0.14, 0.24], [0, 0, 0], [1, 1, 0.5])
  } else {
    const z = d.snout ? 0.42 : 0.29
    k.add(G.ball(0.16), d.snout ? c : b, [0, 0.145, z - 0.04], [0, 0, 0], [1.12, 0.66, d.snout ? 1.5 : 0.95]).add(G.ball(0.048), burnt ? 0x0c0b08 : 0x17161c, [0, 0.215, z + (d.snout ? 0.16 : 0.09)], [0, 0, 0], [1.25, 0.8, 0.8])
    for (const s of [-1, 1]) for (const i of [0, 1]) k.add(G.ball(0.009, 8), 0x17161c, [s * (0.08 + i * 0.03), 0.15 + i * 0.02, z + 0.1 - i * 0.02])
    j.add(G.ball(0.15), burnt ? 0x3a3a20 : b, [0, -0.03, z - 0.14], [0, 0, 0], [1.02, 0.4, d.snout ? 1.4 : 0.95]); teeth(j, 0.2, 0.02, z - 0.03, burnt ? 7 : 5); teeth(k, 0.2, 0.075, z + 0.02, 5, 1)
    k.add(G.ball(0.12), 0x1a0b0d, [0, 0.09, z - 0.14], [0, 0, 0], [1, 0.4, 0.9])
  }
  for (const s of [-1, 1]) k.add(G.cap(0.018, 0.09), burnt ? 0x15140d : new THREE.Color(c).multiplyScalar(0.45).getHex(), [s * 0.125, 0.41, 0.275], [0, 0, 1.57 + s * (burnt || d.patch ? 0.22 : -0.16)])
  if (burnt) for (let i = 0; i < 7; i++) k.add(G.ball(0.06, 10), 0x14120c, [Math.sin(i * 2.4) * 0.3, 0.12 + (i % 4) * 0.09, Math.cos(i * 2.4) * 0.27], [0, 0, 0], [1.2, 1, 0.5])
  k.build(head); j.build(jaw)
  eyes(rig, head, 0.125, 0.28, 0.255, 0.078, d.eye, burnt ? 0x2b2a18 : c)
  if (burnt) { rig.staring = 1; rig.lids[0].rotation.x = 0.1; rig.lids[1].rotation.x = -0.6; rig.head.rotation.z = 0.08 }
  if (d.patch) { const p = joint(head, 0.125, 0.3, 0.31); new Bucket().add(G.ball(0.088), 0x121116, [0, 0, 0], [0, 0, 0], [1, 1, 0.45]).build(p, false); const st = new Bucket(); st.add(G.tor(0.335, 0.011), 0x121116, [0, 0.27, 0], [1.4, 0.18, 0], [1.03, 0.95, 1]); st.build(head, false); rig.patch = p }
  for (const s of [-1, 1]) {
    const sh = joint(tor, s * 0.37, 0.42, 0), el = joint(sh, 0, -0.34, 0); k = new Bucket()
    k.add(G.ball(0.075), DARK, [0, 0, 0], [0, 0, 0], 1, 'metal').add(G.cap(0.085, 0.14), c, [0, -0.17, 0]).add(G.ball(0.06), DARK, [0, -0.34, 0], [0, 0, 0], 1, 'metal')
    if (d.wing) for (let i = 0; i < 3; i++) k.add(G.rbox(0.05, 0.28 - i * 0.05, 0.13), [d.wing, 0xf5c623, 0x2a6de0][i], [s * 0.07, -0.2 - i * 0.05, -0.06 - i * 0.08], [0.25, 0, s * 0.1])
    k.build(sh); k = new Bucket().add(G.cap(0.092, 0.12), c, [0, -0.15, 0])
    if (d.hook && s < 0) k.add(G.cyl(0.07, 0.05, 0.08), DARK, [0, -0.31, 0], [0, 0, 0], 1, 'metal').add(G.tor(0.07, 0.018, 4.2), 0xc7ced9, [0, -0.43, 0], [0, 0, 2.4], 1, 'metal')
    else { k.add(G.ball(0.09), c, [0, -0.35, 0.01], [0, 0, 0], [0.8, 1, 0.95]); for (let i = 0; i < 3; i++) k.add(G.cap(0.027, 0.06), burnt ? STEEL : c, [0, -0.44, (i - 1) * 0.052]); k.add(G.cap(0.027, 0.04), c, [-s * 0.06, -0.37, 0.07], [0.6, 0, 0]) }
    k.build(el); rig[s < 0 ? 'armL' : 'armR'] = sh; rig[s < 0 ? 'elL' : 'elR'] = el
    const lg = joint(hip, s * 0.15, -0.08, 0), kn = joint(lg, 0, -0.38, 0); k = new Bucket()
    k.add(G.cap(0.11, 0.14), d.short || c, [0, -0.17, 0]).add(G.ball(0.07), DARK, [0, -0.38, 0], [0, 0, 0], 1, 'metal').build(lg)
    k = new Bucket().add(G.cap(0.105, 0.12), d.beak ? d.beak : c, [0, -0.17, 0], [0, 0, 0], d.beak ? [0.6, 1, 0.6] : 1).add(G.ball(0.15), d.beak || c, [0, -0.4, 0.07], [0, 0, 0], [0.85, 0.5, 1.3]); if (!d.beak) for (const i of [-1, 0, 1]) k.add(G.ball(0.04, 10), b, [i * 0.07, -0.4, 0.23]); k.build(kn)
    rig[s < 0 ? 'legL' : 'legR'] = lg; rig[s < 0 ? 'knL' : 'knR'] = kn
  }
  if (d.prop === 'guitar') { const g = joint(tor, 0, 0.12, 0.42); g.rotation.z = -1.0; new Bucket().add(G.rbox(0.3, 0.34, 0.07, 0.03), 0xe02c3c, [0, 0, 0]).add(G.rbox(0.2, 0.2, 0.08, 0.03), 0xffffff, [0, 0, 0.005]).add(G.cyl(0.05, 0.05, 0.09), 0x17161c, [0, 0.02, 0.01], [1.57, 0, 0]).add(G.box(0.055, 0.6, 0.04), 0x5a3418, [0, 0.45, 0.01]).add(G.rbox(0.1, 0.14, 0.05, 0.02), 0xe02c3c, [0, 0.8, 0]).build(g); rig.guitar = 1 }
  if (d === CAST.freddy) { const g = joint(rig.elR, 0, -0.42, 0.06); g.rotation.x = 1.4; new Bucket().add(G.cyl(0.022, 0.028, 0.2), 0x22242c).add(G.ball(0.05), STEEL, [0, 0.13, 0], [0, 0, 0], 1, 'metal').build(g) }
  return rig
}
function marionette() {
  const root = new THREE.Group(), rig = { root }, B = 0x15131c, hip = joint(root, 0, 1.12, 0); rig.hip = hip
  new Bucket().add(G.ball(0.11), B).build(hip); const tor = joint(hip, 0, 0.1, 0); rig.torso = tor
  const k = new Bucket().add(G.cap(0.105, 0.42), B, [0, 0.27, 0]); for (const y of [0.42, 0.3, 0.18]) k.add(G.ball(0.028, 12), 0xffffff, [0, y, 0.1]); k.add(G.cyl(0.04, 0.05, 0.12), B, [0, 0.62, 0]).build(tor)
  const head = joint(tor, 0, 0.68, 0); rig.head = head
  const h = new Bucket().add(G.ball(0.235), 0xf8f5f0, [0, 0.2, 0], [0, 0, 0], [0.95, 1.05, 0.7])
  for (const s of [-1, 1]) { h.add(G.ball(0.06), 0x0c0a10, [s * 0.09, 0.24, 0.125], [0, 0, 0], [1.05, 1.15, 0.6]).add(G.ball(0.017, 10), 0xffffff, [s * 0.09, 0.24, 0.168], [0, 0, 0], 1, 'glow').add(G.ball(0.042), 0xe2476a, [s * 0.155, 0.13, 0.115], [0, 0, 0], [1, 1, 0.4]); for (const o of [-0.022, 0.022]) h.add(G.box(0.014, 0.15, 0.012), 0x7b46c9, [s * 0.085 + o, 0.11, 0.152], [0.3, 0, 0]) }
  h.add(G.tor(0.085, 0.017, 2.2), 0x0c0a10, [0, 0.14, 0.15], [0.35, 0, 3.14 + 0.47]).build(head)
  for (const s of [-1, 1]) {
    const sh = joint(tor, s * 0.14, 0.52, 0), el = joint(sh, 0, -0.42, 0); const st = [0.36, 0.3, 0.24]
    new Bucket().add(G.cap(0.04, 0.36), B, [0, -0.2, 0]).build(sh); const e = new Bucket().add(G.cap(0.037, 0.36), B, [0, -0.2, 0]); for (const y of st) e.add(G.cyl(0.042, 0.042, 0.03), 0xffffff, [0, -y, 0]); for (let i = 0; i < 3; i++) e.add(G.cap(0.012, 0.13), B, [(i - 1) * 0.03, -0.5, 0]); e.build(el)
    rig[s < 0 ? 'armL' : 'armR'] = sh; rig[s < 0 ? 'elL' : 'elR'] = el
    const lg = joint(hip, s * 0.07, -0.05, 0), kn = joint(lg, 0, -0.5, 0); new Bucket().add(G.cap(0.047, 0.4), B, [0, -0.25, 0]).build(lg); const q = new Bucket().add(G.cap(0.042, 0.42), B, [0, -0.27, 0]).add(G.ball(0.06), B, [0, -0.53, 0.04], [0, 0, 0], [0.8, 0.5, 1.5]); for (const y of st) q.add(G.cyl(0.048, 0.048, 0.03), 0xffffff, [0, -y - 0.05, 0]); q.build(kn)
    rig[s < 0 ? 'legL' : 'legR'] = lg; rig[s < 0 ? 'knL' : 'knR'] = kn
  }
  rig.float = 1; return rig
}
function balloonBoy() {
  const root = new THREE.Group(), rig = { root }, SK = 0xf2bd94, R = 0xe23b3b, U = 0x2f62d9, hip = joint(root, 0, 0.42, 0); rig.hip = hip
  new Bucket().add(G.ball(0.21), U, [0, 0, 0], [0, 0, 0], [1, 0.7, 0.9]).build(hip); const tor = joint(hip, 0, 0.08, 0); rig.torso = tor; const k = new Bucket()
  for (let i = 0; i < 6; i++) k.add(G.cyl(0.225 - Math.abs(i - 2) * 0.012, 0.225 - Math.abs(i - 2.5) * 0.01, 0.065), i % 2 ? U : R, [0, 0.03 + i * 0.062, 0])
  k.add(G.ball(0.022, 10), 0xffe14a, [0, 0.22, 0.225]).add(G.ball(0.022, 10), 0xffe14a, [0, 0.1, 0.225]).add(G.rbox(0.1, 0.12, 0.05, 0.02), DARK, [0.15, 0.26, 0.14], [0, 0.7, 0.2], 1, 'metal').add(G.cap(0.01, 0.1), 0xffc21f, [0.17, 0.25, 0.18], [0, 0, 0.6]).build(tor)
  const head = joint(tor, 0, 0.42, 0); rig.head = head; const h = new Bucket().add(G.ball(0.27), SK, [0, 0.2, 0], [0, 0, 0], [1.05, 0.95, 0.95])
  h.add(G.cyl(0.004, 0.045, 0.13), 0xff8a4a, [0, 0.19, 0.29], [1.57, 0, 0]).add(G.tor(0.12, 0.022, 2.6), 0x8a1f2a, [0, 0.16, 0.215], [0.2, 0, 3.4])
  for (const s of [-1, 1]) h.add(G.ball(0.045), 0xff8f8f, [s * 0.18, 0.13, 0.19], [0, 0, 0], [1, 1, 0.4]).add(G.ball(0.05), SK, [s * 0.28, 0.19, 0]).add(G.ball(0.06), 0x6b3a1c, [s * 0.2, 0.33, 0.07])
  for (let i = 0; i < 6; i++) h.add(G.cyl(0.275, 0.275, 0.21, 6), i % 2 ? U : R, [0, 0, 0], [0, 0, 0], 0.001); h.add(G.half(0.285), R, [0, 0.27, -0.01], [0, 0, 0], [1.05, 0.9, 1]); for (let i = 0; i < 4; i++) h.add(G.tor(0.29, 0.03, 3.14), U, [0, 0.27, -0.01], [0, i * 0.785, 0], [1.02, 0.86, 1]); h.add(G.cyl(0.01, 0.01, 0.1), STEEL, [0, 0.57, 0], [0, 0, 0], 1, 'metal').build(head)
  const pr = joint(head, 0, 0.62, 0); new Bucket().add(G.rbox(0.36, 0.015, 0.06, 0.007), 0xffe14a).build(pr); rig.spin = pr
  eyes(rig, head, 0.105, 0.25, 0.215, 0.062, 0x2f8fff, SK)
  for (const s of [-1, 1]) {
    const sh = joint(tor, s * 0.24, 0.32, 0), el = joint(sh, 0, -0.17, 0); new Bucket().add(G.cap(0.055, 0.1), s < 0 ? R : U, [0, -0.08, 0]).build(sh); new Bucket().add(G.cap(0.042, 0.08), SK, [0, -0.07, 0]).add(G.ball(0.06), SK, [0, -0.17, 0]).build(el); rig[s < 0 ? 'armL' : 'armR'] = sh; rig[s < 0 ? 'elL' : 'elR'] = el
    const lg = joint(hip, s * 0.1, -0.05, 0), kn = joint(lg, 0, -0.15, 0); new Bucket().add(G.cap(0.07, 0.08), U, [0, -0.07, 0]).build(lg); new Bucket().add(G.cap(0.055, 0.06), SK, [0, -0.05, 0]).add(G.ball(0.1), 0x7a4a24, [0, -0.17, 0.04], [0, 0, 0], [0.85, 0.55, 1.25]).build(kn); rig[s < 0 ? 'legL' : 'legR'] = lg; rig[s < 0 ? 'knL' : 'knR'] = kn
  }
  const bal = joint(rig.elL, 0, -0.17, 0); new Bucket().add(G.cyl(0.004, 0.004, 0.75), 0xffffff, [0, 0.38, 0]).add(G.ball(0.2), 0xffd23e, [0, 0.93, 0], [0, 0, 0], [1, 1.15, 1]).add(G.cyl(0.005, 0.03, 0.05), 0xffd23e, [0, 0.71, 0]).build(bal); rig.balloon = bal
  return rig
}
function cupcake() {
  const root = new THREE.Group(), rig = { root, small: 1 }, head = joint(root, 0, 0, 0); rig.head = head; const k = new Bucket().add(G.cyl(0.2, 0.15, 0.17), 0xf5c98a, [0, 0.085, 0])
  for (let i = 0; i < 12; i++) k.add(G.cap(0.018, 0.12), 0xe59a55, [Math.sin(i * 0.5236) * 0.178, 0.085, Math.cos(i * 0.5236) * 0.178], [Math.cos(i * 0.5236) * 0.28, 0, -Math.sin(i * 0.5236) * 0.28])
  k.add(G.ball(0.21), 0xff7fc0, [0, 0.2, 0], [0, 0, 0], [1.08, 0.72, 1.08]).add(G.ball(0.15), 0xff9fd2, [0, 0.3, 0], [0, 0, 0], [1, 0.6, 1]).add(G.cyl(0.02, 0.02, 0.14), 0xfff3b0, [0, 0.43, 0]).add(G.ball(0.026), 0xffb52e, [0, 0.52, 0], [0, 0, 0], [0.8, 1.5, 0.8], 'glow').add(G.rbox(0.055, 0.05, 0.03, 0.01), 0xffffff, [0.03, 0.15, 0.205]).add(G.rbox(0.055, 0.05, 0.03, 0.01), 0xffffff, [-0.03, 0.15, 0.205]).build(head)
  eyes(rig, head, 0.08, 0.25, 0.17, 0.058, 0xb352ff, 0xff7fc0); return rig
}
function bombi() {
  const root = new THREE.Group(), rig = { root, small: 1 }, head = joint(root, 0, 0.06, 0); rig.head = head; rig.wobble = 1
  const k = new Bucket().add(G.ball(0.2), 0x2b3050, [0, 0.2, 0]).add(G.cyl(0.06, 0.07, 0.06), 0xd9a63a, [0, 0.41, 0], [0, 0, 0], 1, 'metal').add(G.cap(0.012, 0.1), 0xf0e2c0, [0.03, 0.48, 0], [0, 0, -0.5]).add(G.ball(0.03), 0xff8a2e, [0.07, 0.54, 0], [0, 0, 0], 1, 'glow').add(G.tor(0.06, 0.012, 2.8), 0xffffff, [0, 0.17, 0.185], [0.15, 0, 3.3]).add(G.half(0.205), 0xe23b3b, [0, 0.25, 0], [-0.1, 0, 0], [1.01, 0.75, 1.01])
  for (const s of [-1, 1]) k.add(G.ball(0.06), 0xd9a63a, [s * 0.09, -0.01, 0.04], [0, 0, 0], [1, 0.6, 1.4]); k.build(head); eyes(rig, head, 0.075, 0.24, 0.165, 0.052, 0x26c6ff, 0x2b3050); return rig
}
export function shockSuit() {
  const r = mascot({ c: 0x4a5a78, b: 0x222a3a, ear: 'bear', eye: 0xff2a2a, h: 2.2 })
  const v = joint(r.head, 0, 0.28, 0.27); const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 0.14), new THREE.MeshBasicMaterial({ color: 0x35e0ff })); v.add(m); r.visor = m.material; return r
}
export function person(o) {
  const root = new THREE.Group(), rig = { root }, s = o.s || 1, hip = joint(root, 0, 0.82 * s, 0); rig.hip = hip
  const k = new Bucket().add(G.cap(0.17, 0.32), o.top, [0, 0.28, 0], [0, 0, 0], [s * 1.05, s, s * 0.75]).add(G.ball(0.15), o.skin, [0, 0.74 * s, 0], [0, 0, 0], 0.55 + s * 0.45).add(G.half(0.165), o.hair, [0, 0.76 * s, -0.012], [-0.25, 0, 0], 0.57 + s * 0.45)
  if (o.long) k.add(G.cap(0.11, 0.16), o.hair, [0, 0.62 * s, -0.09], [0, 0, 0], [1.1, 1, 0.6]); for (const q of [-1, 1]) k.add(G.ball(0.017, 8), 0x201a1a, [q * 0.05, 0.75 * s, 0.135 * (0.55 + s * 0.45)]); k.add(G.tor(0.04, 0.007, 2.6), 0x7a2a2a, [0, 0.705 * s, 0.128 * (0.55 + s * 0.45)], [0.2, 0, 3.4])
  if (o.tie) k.add(G.rbox(0.05, 0.28, 0.02, 0.008), 0xe23b3b, [0, 0.36, 0.14]).add(G.rbox(0.1, 0.06, 0.02, 0.008), 0xffffff, [0.1, 0.42, 0.135]); if (o.party) k.add(G.cyl(0.004, 0.08, 0.2), o.party, [0, 0.95 * s, 0]); k.build(hip)
  for (const q of [-1, 1]) { const a = joint(hip, q * 0.22 * s, 0.46 * s, 0); new Bucket().add(G.cap(0.05, 0.18), o.top, [0, -0.13 * s, 0], [0, 0, 0], s).add(G.cap(0.042, 0.16), o.skin, [0, -0.38 * s, 0], [0, 0, 0], s).build(a); const l = joint(hip, q * 0.09 * s, 0, 0); new Bucket().add(G.cap(0.075, 0.58), o.leg, [0, -0.38 * s, 0], [0, 0, 0], s).add(G.ball(0.08), 0x2a2430, [0, -0.77 * s, 0.05], [0, 0, 0], [s, 0.6 * s, 1.5 * s]).build(l); rig[q < 0 ? 'armL' : 'armR'] = a; rig[q < 0 ? 'legL' : 'legR'] = l }
  return rig
}
export function buildRig(id) {
  const r = id === 'marionette' ? marionette() : id === 'bb' ? balloonBoy() : id === 'cupcake' ? cupcake() : id === 'bombi' ? bombi() : mascot(CAST[id])
  if (id === 'polly') r.root.scale.setScalar(0.9)
  return r
}
// ---------- animation ----------
export function animate(r, t, dt, st) { // st: {move, mode, look:{yaw,pitch}, talk, off}
  if (r.mixer) { r.mixer.update(dt); const want = st.move > 0.1 && r.clips.walk ? 'walk' : r.clips.idle ? 'idle' : null; if (want !== r.cur) { r.clips[r.cur]?.fadeOut(0.25); if (want) r.clips[want].reset().fadeIn(0.25).play(); r.cur = want } return }
  const m = st.mode, p = r.phase ??= Math.random() * 9, w = st.move || 0, s = Math.sin(t * 7.5 + p), k = 1 - Math.exp(-dt * 9), tw = m === 'malf' && Math.sin(t * 3 + p) > 0.55 ? (Math.random() - 0.5) * 0.35 : 0
  const to = (o, a, v) => { if (o) o.rotation[a] += (v - o.rotation[a]) * k }
  if (r.small) { r.head.position.y = (r.wobble ? 0.06 : 0) + Math.abs(Math.sin(t * (w > 0.1 ? 8 : 2) + p)) * (w > 0.1 ? 0.1 : 0.015); to(r.head, 'z', r.wobble ? Math.sin(t * 2.6 + p) * 0.13 : tw); to(r.head, 'y', st.look ? st.look.yaw : Math.sin(t * 0.6 + p) * 0.5) }
  else {
    const play = m === 'perform', b = Math.sin(t * 5.2)
    r.hip.position.y = (r.y0 ??= r.hip.position.y) + (play ? Math.abs(b) * 0.045 : 0) - (st.off ? 0.02 : 0) + Math.abs(s) * 0.03 * w + (r.float ? Math.sin(t * 1.4) * 0.03 + 0.04 : 0)
    to(r.legL, 'x', s * 0.55 * w); to(r.legR, 'x', -s * 0.55 * w); to(r.knL, 'x', Math.max(0, -s) * 0.7 * w); to(r.knR, 'x', Math.max(0, s) * 0.7 * w)
    let al = -s * 0.45 * w, ar = s * 0.45 * w, el = -0.18, er = -0.18, zl = -0.13, zr = 0.13
    if (r.guitar) { al = -0.75; el = -1.1; zl = -0.25; ar = -0.45 + (play ? b * 0.22 : 0); er = -1.35; zr = 0.1 } else if (play) { al = -0.7 + b * 0.5; ar = -1.05 - b * 0.18; er = -1.25; zl = -0.35 + b * 0.15; zr = 0.25 }
    if (st.wave) { ar = -2.5; zr = 0.5 + Math.sin(t * 9) * 0.3 } if (r.balloon) { al = -0.9; r.balloon.rotation.x = -(r.armL.rotation.x + r.elL.rotation.x) + Math.sin(t * 1.7) * 0.06 }
    if (st.off) { al = ar = 0.08; el = er = -0.05 } if (st.reach) { al = ar = -1.5; el = er = -0.3 }
    to(r.armL, 'x', al + tw); to(r.armR, 'x', ar - tw); to(r.armL, 'z', zl); to(r.armR, 'z', zr); to(r.elL, 'x', el); to(r.elR, 'x', er)
    if (r.torso) { to(r.torso, 'z', play ? b * 0.07 : Math.sin(t * 1.1 + p) * 0.015 + tw * 0.4); to(r.torso, 'x', st.off ? 0.28 : 0) }
    if (r.head) { to(r.head, 'x', st.off ? 0.5 : st.look ? st.look.pitch : Math.sin(t * 0.9 + p) * 0.04); to(r.head, 'y', st.off ? 0 : st.look ? st.look.yaw : Math.sin(t * 0.45 + p) * 0.3); if (!st.fix) to(r.head, 'z', tw + (r.armL && play ? b * 0.08 : 0)) }
    if (r.jaw) r.jaw.rotation.x = st.talk ? 0.12 + Math.abs(Math.sin(t * 13)) * 0.28 : play ? 0.05 + Math.abs(b) * 0.22 : lerpTo(r.jaw.rotation.x, 0.04, k)
    if (r.spin) r.spin.rotation.y = t * 4
  }
  if (r.ears) r.ears.forEach((e, i) => { e.rotation.x = Math.sin(t * 1.3 + p + i) * 0.05 })
  if (r.lids && !r.staring) { const c = (t + p * 3) % 4.2 < 0.13 || st.off; for (const l of r.lids) l.rotation.x = lerpTo(l.rotation.x, c ? 1.25 : -0.75, 0.5) }
}
const lerpTo = (a, b, k) => a + (b - a) * k
// ---------- real models ----------
const loader = new GLTFLoader()
export const custom = {} // id -> {maker, name, buf}
export async function modelRig(id, buf) {
  const g = await loader.parseAsync(buf.slice(0), ''); const root = new THREE.Group(), o = g.scene
  o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o, true), sz = b.getSize(new THREE.Vector3()); if (!(sz.y > 0)) throw new Error('That file has no 3D shapes in it.')
  const k = CAST[id].h / sz.y; const w = new THREE.Group(); w.add(o); o.position.sub(new THREE.Vector3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2)); w.scale.setScalar(k); root.add(w)
  o.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false } })
  const rig = { root, mixer: new THREE.AnimationMixer(o), clips: {}, cur: null }
  for (const a of g.animations) { const n = a.name.toLowerCase(); if (/walk|run/.test(n)) rig.clips.walk ||= rig.mixer.clipAction(a); else if (/idle|stand/.test(n)) rig.clips.idle ||= rig.mixer.clipAction(a) }
  if (!rig.clips.idle && g.animations[0]) rig.clips.idle = rig.mixer.clipAction(g.animations[0])
  return rig
}
function db() { return new Promise((ok, no) => { const r = indexedDB.open('fnaf-day-shift-models', 1); r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) }) }
export async function storeModel(id, v) { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('m', 'readwrite'); if (v) t.objectStore('m').put(v, id); else t.objectStore('m').delete(id); t.oncomplete = ok; t.onerror = () => no(t.error) }) }
export async function storedModels() { try { const d = await db(); return await new Promise((ok) => { const out = {}, c = d.transaction('m').objectStore('m').openCursor(); c.onsuccess = () => { const q = c.result; if (q) { out[q.key] = q.value; q.continue() } else ok(out) }; c.onerror = () => ok({}) }) } catch { return {} } }
