// Keep the kids safe and entertained. Each child has a fun level (0 to 100). Bored children wander off; Oliver brings them back.
const NAMES = ['Maya', 'Theo', 'Priya', 'Sam', 'Zoe', 'Kofi', 'Lily', 'Omar', 'Ana', 'Finn', 'Ruby', 'Jin', 'Noor', 'Max', 'Ivy', 'Leo']
const RISKY = [['the Kitchen', 8, 59], ['the front doors', 40, 55], ['the Staff Corridor', 56, 8], ['Parts and Service', 62, 18]]
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function makeKids(crowd) {
  const kids = crowd.filter((c) => c.i % 3 !== 1); kids.forEach((k, n) => { k.name = NAMES[n % NAMES.length]; k.hx = k.x; k.hz = k.z; k.hy = k.rig.root.rotation.y })
  const o = { kids, saved: 0, lost: 0, cheered: 0, cheerAt: 0, next: 0 }
  const home = (k) => { k.st = ''; k.path = null; k.x = k.hx; k.z = k.hz; k.yaw = k.hy; k.fun = 100; k.mv = 0 }
  o.sendHome = home
  o.reset = () => { o.saved = o.lost = o.cheered = o.cheerAt = 0; o.next = 25; kids.forEach((k, n) => { home(k); k.fun = 50 + (n * 37) % 45 }) }
  o.here = () => kids.filter((k) => k.rig.root.visible)
  o.away = () => kids.filter((k) => k.st === 'stray' || k.st === 'follow' || k.st === 'lured')
  const walk = (k, x, z, sp, dt) => { const dx = x - k.x, dz = z - k.z, d = Math.hypot(dx, dz), s = Math.min(d, sp * dt); if (d > 0.01) { k.x += dx / d * s; k.z += dz / d * s; k.yaw = Math.atan2(dx, dz) } k.mv = 1; return d - s < 0.12 }
  const go = (k, sp, dt) => { if (k.path?.length && walk(k, ...k.path[0], sp, dt)) k.path.shift(); return !k.path?.length }
  // g: { P, bb, T, day, route, toast, sfx, busy }
  o.update = (dt, g) => {
    const L = o.here()
    for (const k of kids) {
      k.mv = 0
      if (k.st === 'follow') {
        if (g.busy) { home(k); continue }
        const d = dist(k, g.P); if (d > 7) { k.path = g.route(k.x, k.z, g.P.x, g.P.z); if (k.path) k.path = k.path.slice(0, 3) } if (k.path?.length) go(k, 5.4, dt); else if (d > 1.3) walk(k, g.P.x, g.P.z, Math.min(5.4, d * 2.4), dt)
        if (Math.hypot(g.P.x - k.hx, g.P.z - k.hz) < 4.5) { k.st = 'back'; k.path = g.route(k.x, k.z, k.hx, k.hz) || [[k.hx, k.hz]]; k.fun = 100; o.saved++; g.sfx('good'); g.toast(`${k.name} is safe, and the show is on. Great job!`) }
      } else if (k.st === 'lured') { if (k.lead && dist(k, k.lead) > 1.1) walk(k, k.lead.x, k.lead.z, 2.2, dt) } else if (k.st === 'back') { if (go(k, 2.2, dt)) home(k) } else if (k.st === 'stray') {
        if (go(k, 1.25, dt) && (k.wait -= dt) < 0) { o.lost++; home(k); g.toast(`Your supervisor had to bring ${k.name} back. Be quicker next time!`, 1) }
      } else if (k.rig.root.visible) k.fun = Math.max(0, Math.min(100, k.fun + (dist(k, g.bb) < 5 ? 7 : -0.45) * dt))
    }
    if (g.busy || (o.next -= dt) > 0) return; o.next = 3
    if (o.away().length >= (g.day > 2 ? 2 : 1)) return
    const k = L.filter((q) => !q.st && q !== g.hunted && q.fun < 25).sort((a, b) => a.fun - b.fun)[0]; if (!k) return
    for (const [n, x, z] of RISKY.toSorted(() => Math.random() - 0.5)) { const p = g.route(k.x, k.z, x, z); if (p) { Object.assign(k, { st: 'stray', path: p, to: n, wait: 45 }); o.next = 30; g.sfx('alert'); g.toast(`${k.name} is bored and is heading for ${n}! Bring them back.`, 1); return } }
  }
  o.things = (P, T, g) => {
    const L = kids.filter((k) => k.st === 'stray' && k.rig.root.visible).map((k) => ({ x: k.x, z: k.z, r: 2.6, p: 1.4, t: `Take ${k.name}'s hand`, f: () => { k.st = 'follow'; k.path = null; g.sfx('pop'); g.toast(`${k.name} is with you. Walk them back to their show!`) } }))
    const near = o.here().filter((k) => !k.st && dist(k, P) < 5), b = near.sort((a, c) => dist(a, P) - dist(c, P))[0]
    if (b && T > o.cheerAt && near.some((k) => k.fun < 75)) L.push({ x: b.x, z: b.z, r: 3, p: 0.45, t: 'Start a cheer!', f: () => { o.cheerAt = T + 5; o.cheered += near.length; near.forEach((k) => { k.fun = Math.min(100, k.fun + 45); k.hop = T + 3 }); g.sfx('good'); g.toast(near.length > 1 ? `${near.length} kids are cheering with you!` : `${b.name} is cheering with you!`) } })
    return L
  }
  o.text = () => { const L = o.here(); if (!L.length) return ''; const out = o.away(), fun = Math.round(L.reduce((a, k) => a + k.fun, 0) / L.length); return `Kids safe ${L.length - out.filter((k) => L.includes(k)).length}/${L.length}<br>Fun ${fun}%${out.map((k) => `<br>${k.name}: ${k.st === 'follow' ? 'with you' : k.st === 'lured' ? 'following the light!' : 'going to ' + k.to}`).join('')}` }
  o.report = () => `Kids you brought back: ${o.saved}. Kids you missed: ${o.lost}. ${o.lost ? 'Tomorrow, keep a closer eye on them.' : 'Every child had a safe day!'}`
  o.reset(); return o
}
