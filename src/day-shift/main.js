// FIVE NIGHTS AT FREDDY'S: DAY SHIFT. Created by Sebastian Bowles. Fan game; FNAF is by Scott Cawthon.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { $, S, load, save, newCampaign, audioOn, volumes, sfx, music, mood, speak, hush, pick, clamp, lerp, esc } from './core.js'
import { buildWorld, ROOMS, roomAt, center, collide, heightAt, sees, path, locks, doors, live, isBase, H } from './world.js'
import { CAST, NINE, buildRig, shockSuit, person, animate, modelRig, custom, storeModel, storedModels } from './chars.js'
import { DAYS, SIG, TALK, DOCS, KIND, MSGS, CREDITS, ENDINGS } from './story.js'
import { buildGlimmer, makeGlimmer } from './glimmer.js'
import { makeKids } from './kids.js'
import { REPAIR, MINI, stopGames } from './games.js'

load()
// the signs are painted with this font, so wait a moment for it
await Promise.race([document.fonts?.load("40px 'Lilita One'").catch(() => { }), new Promise((r) => setTimeout(r, 2500))])
const body = document.body, cv = $('#gl'), tmp = new THREE.Vector3()
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' })
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0d18)
const cam = new THREE.PerspectiveCamera(72, 1, 0.05, 90); cam.rotation.order = 'YXZ'; scene.add(cam)
scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35
const hemi = new THREE.HemisphereLight(0xffffff, 0xb08a70, 1.3), sun = new THREE.DirectionalLight(0xfff1d6, 1.7); scene.add(hemi, sun, sun.target)
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 40 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03
const lamps = Array.from({ length: 4 }, () => { const l = new THREE.PointLight(0xffffff, 0, 17, 1.6); scene.add(l); return l })
const torch = new THREE.SpotLight(0xfff0cf, 0, 26, 0.5, 0.55, 1.1); torch.position.set(0.25, -0.2, 0); cam.add(torch, torch.target); torch.target.position.set(0, 0, -5)
const zones = buildWorld(scene)
function resize() { R.setPixelRatio(Math.min(devicePixelRatio, S.set.quality > 0.8 ? 1.75 : S.set.quality > 0.4 ? 1.1 : 0.65)); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 86 : 70; cam.updateProjectionMatrix(); const sh = S.set.quality > 0.4; if (sun.castShadow !== sh) sun.castShadow = sh }
addEventListener('resize', resize); resize()

// ---------- cast on stage ----------
const E = Math.PI / 2, HOME = { freddy: [40, 8.4, 0], bonnie: [35.8, 8.8, 0], chica: [44.2, 8.8, 0], foxy: [12.6, 31.4, E], polly: [12.6, 35.2, E], marionette: [71, 27, 0], bb: [62, 32.5, Math.PI], fredbear: [68.6, 43.2, -E], springbonnie: [68.6, 46.8, -E], cupcake: [46, 9.2, 0], bombi: [13.4, 36.6, E] }
// Only Balloon Boy walks around. He goes from one group of children to the next.
const ROUNDS = [[45, 27], [15, 47], [55, 41], [60, 28], [23, 34], [36, 18]]
const A = {}
for (const id in HOME) { const r = buildRig(id); scene.add(r.root); A[id] = { id, rig: r, x: HOME[id][0], z: HOME[id][1], y: 0, yaw: HOME[id][2], path: null, wait: 4 + Math.random() * 14, state: 'Idle' }; A[id].y = heightAt(A[id].x, A[id].z) }
const mk = (rig, x, z) => { scene.add(rig.root); return { rig, x, z, y: 0, yaw: 0, path: null, on: false, re: 0 } }
const scorch = mk(buildRig('scorchtrap'), 119, 23), suit = mk(shockSuit(), 24, 5), SW = [0xe8473f, 0x2f62d9, 0xffd45a, 0x35b56a, 0xff7fc0, 0x9a5be0, 0xffffff], SK = [0xf2c9a0, 0x8a5a3a, 0xd9a070, 0x5a3a28, 0xffdcc0], HR = [0x2a1a12, 0x6b3a1c, 0xd9b060, 0x111111, 0x9a3a1c]
scorch.rig.fix = 1
const sup = mk(person({ top: 0x35506f, skin: 0xd9a070, hair: 0x3a2414, leg: 0x22242c, tie: 1 }), 40, 52)
const crowd = [[4.6, 45.8, 2], [7.2, 44.1, 5], [11.3, 46.2, 1], [16.4, 46.1, 0], [10.2, 50.6, 3], [21.6, 48.3, 0], [34, 33.6, 1], [46.3, 33.4, 5], [36.8, 39, 2.5], [31.7, 16.3, 3.1], [38.4, 14.8, 3.1], [44.4, 16, 3.1], [57.6, 41.6, 1.57], [60.2, 46.5, 1.57], [57.6, 48.1, 1.57], [60, 27, 3.1], [63.6, 27, 3.1], [18.6, 32, -1.57], [18.8, 35.4, -1.57], [43, 47, 3], [48.8, 38, 1], [54.6, 21.4 + 10, 1.57]].map(([x, z, yaw], i) => { const kid = i % 3 !== 1, r = person({ s: kid ? 0.68 + (i % 4) * 0.03 : 1, top: SW[i % 7], skin: SK[i % 5], hair: HR[(i * 3) % 5], leg: [0x2a3a6a, 0x5a4a3a, 0x3a3a44][i % 3], long: i % 2, party: i < 6 && kid ? SW[(i + 2) % 7] : 0 }); r.root.position.set(x, heightAt(x, z), z); r.root.rotation.y = yaw; scene.add(r.root); return { rig: r, i, x, z } })
const kids = makeKids(crowd), glim = makeGlimmer(buildGlimmer()); scene.add(glim.rig.root)
function setRig(id, rig) { const a = id === 'scorchtrap' ? scorch : A[id]; scene.remove(a.rig.root); a.rig = rig; scene.add(rig.root) }
storedModels().then(async (m) => { for (const id in m) try { custom[id] = m[id]; setRig(id, await modelRig(id, m[id].buf)) } catch { delete custom[id] } })

// ---------- game state ----------
const P = { x: 40, z: 55.6, yaw: 0, pitch: 0, y: 0, bob: 0 }, K = {}, inp = { x: 0, y: 0 }
let mode = 'menu', T = 0, camView = null, dlg = null, use = null, fixing = null, met = new Set(), camsSeen = new Set(), hunt = null, ev = {}, scan = 0, stun = 0, dead = 0, power = 0, viewer = null, tabApp = null, lastRoom = '', touch = matchMedia('(pointer:coarse)').matches, empty = 0, oldCam = 0
if (touch) body.classList.add('touch')
const setMode = (m) => { mode = m; body.classList.toggle('playing', m === 'play' || m === 'modal'); body.classList.toggle('menu', m === 'menu') }
const near = (x, z, r) => Math.hypot(P.x - x, P.z - z) < r
const toast = (t, bad) => { const d = document.createElement('div'); d.textContent = t; if (bad) d.className = 'bad'; $('#toast').append(d); if ($('#toast').children.length > 3) $('#toast').firstChild.remove(); setTimeout(() => d.remove(), 5200) }
const nameOf = (id) => id === 'supervisor' ? 'Supervisor' : id === 'oliver' ? 'Oliver' : CAST[id]?.name || id

// ---------- talking ----------
function say(list, cb) { dlg = { list, i: -1, cb }; for (const k in K) K[k] = 0; nextLine() }
function nextLine() {
  const d = dlg; if (!d) return; if (d.lock && T < d.lock) return
  if (++d.i >= d.list.length) { dlg = null; $('#say').style.display = 'none'; hush(); d.cb?.(); return }
  const [w, t] = d.list[d.i]; d.who = w; d.lock = T + 0.25; d.end = T + 0.7 + t.length * 0.055; $('#say').style.display = 'block'
  $('#say').innerHTML = `<small>${touch ? 'Tap' : 'E'} to go on</small><h3>${esc(nameOf(w))}</h3>${esc(t)}`; speak(w, t)
}
$('#say').onclick = nextLine
function talk(id) {
  const first = !met.has(id); met.add(id); if (!S.met.includes(id)) S.met.push(id)
  if (first) { S.friend[id + S.day] = 1; say([[id, TALK[id][S.day - 1]]]); save() } else say([[id, pick(SIG[id])]]); A[id].wave = T + 1.2
}

// ---------- panels ----------
let closeCb = null, locked = false
// letting go of the mouse on purpose must not look like the player pressing Escape
const unlock = () => { locked = false; if (document.pointerLockElement) document.exitPointerLock() }
function modal(html, cls = '') { unlock(); for (const k in K) K[k] = 0; inp.x = inp.y = 0; $('#modal').innerHTML = `<div class="card ${cls}">${html}</div>`; $('#modal').classList.add('on'); if (mode === 'play') setMode('modal'); return $('#modal .card') }
function close() { stopGames(); $('#modal').classList.remove('on'); $('#modal').innerHTML = ''; if (mode === 'modal') { setMode('play'); grab() } const c = closeCb; closeCb = null; c?.() }
const on = (c, sel, f) => c.querySelectorAll(sel).forEach((b) => { b.onclick = () => { sfx('click'); f(b) } })
function grab() { if (!touch && mode === 'play') try { cv.requestPointerLock?.()?.catch?.(() => { }) } catch { /* drag to look instead */ } }
function play(title, blurb, fn, done, canLeave = true) {
  const c = modal(`<h2>${title}</h2><p>${blurb}</p><div id="g"></div><div class="row"></div>`, 'g'); if (canLeave) { c.querySelector('.row').innerHTML = '<button class="alt" id="q">Leave</button>'; on(c, '#q', close) }
  fn(c.querySelector('#g'), (...a) => { stopGames(); done(c, ...a) })
}
function repair(id, done) {
  const [t, b, f] = REPAIR[id]
  play(`FazCare: ${nameOf(id)}`, `<b>${t}.</b> ${b}`, f, (c) => { sfx('good'); c.innerHTML = `<h2>FazCare: ${nameOf(id)}</h2><p>Running system check…</p><p id="k" class="paper">0%</p>`; let n = 0; const iv = setInterval(() => { n += 9; const k = c.querySelector('#k'); if (!k) return clearInterval(iv); k.textContent = Math.min(n, 100) + '%'; if (n >= 100) { clearInterval(iv); k.textContent = 'SUCCESSFUL OPERATION CONFIRMED.'; c.insertAdjacentHTML('beforeend', '<div class="row"><button id="q">Great!</button></div>'); closeCb = done; on(c, '#q', close) } }, 90) })
}
function mini(id) {
  if (id === 'treasure') return startHunt()
  const [t, b, f] = MINI[id], back = mode === 'menu'
  play(t, b, f, (c, txt, won) => { if (won) { S.minis[id] = 1; sfx('good'); save() } c.innerHTML = `<h2>${t}</h2><p class="paper">${esc(txt)}</p><div class="row"><button id="a" class="alt">Play again</button><button id="q">Done</button></div>`; on(c, '#q', back ? extras : close); on(c, '#a', () => mini(id)) }); if (back) on($('#modal'), '#q', () => { stopGames(); extras() })
}
function readDoc(id) { const d = DOCS[id], isNew = !S.docs.includes(id); if (isNew) { S.docs.push(id); save() } sfx(d[0] === 'R' ? 'static' : 'paper'); const c = modal(`<h2>${esc(d[1])}</h2><p>${KIND[d[0]]}${d[5] ? ' (Reclaim archive)' : ''}</p><p class="paper">${esc(d[4])}</p><p>${S.docs.length} of ${Object.keys(DOCS).length} found.</p><div class="row"><button id="q">Keep it</button></div>`); on(c, '#q', close) }

// ---------- the story, step by step ----------
const Use = (id, t, at, label, fn) => ({ id, t, at, label, fn }), Do = (id, t, at, check, enter) => ({ id, t, at, check, enter }), Fix = (who, t, at, line) => ({ id: 'fix' + who, who, t, at: at || HOME[who], line })
const Sup = (id, t, lines) => ({ id, t, sup: 1, at: () => [sup.x, sup.z], label: 'Talk to your supervisor', fn: (n) => say(lines, n) })
const Out = Use('out', 'Clock out at the machine in the Break Room', [58.8, 12.4], 'Clock out', () => endDay())
const O = 'oliver', V = 'supervisor'
const STEPS = [null, [
  Use('sign', 'Sign your papers at the reception desk', [43.7, 51], 'Read the paperwork', (n) => { const c = modal('<h2>Employee liability agreement</h2><div class="paper"><p>1. I will arrive at 6 AM and leave at 12 PM.</p><p>2. I will smile.</p><p>3. If something happens to me, the Company will say it is very sorry, using a printed card.</p><p>4. I understand that the ShockSuits are perfectly safe, except when they are not.</p></div><div class="row"><button id="q">Sign: Oliver Williams</button></div>'); closeCb = n; on(c, '#q', close) }),
  Sup('hello', 'Say hello to your supervisor', [[V, 'Oliver! Welcome to Pizza Land. Everything here is new, clean and perfectly safe.'], [V, 'Here is your access card and your employee tablet. It has cameras, a map and FazTrack, which always knows where the animatronics are.'], [O, 'Always?'], [V, '…Mostly always. Try the cameras!']]),
  Do('cams', () => `Open your tablet and look at 3 cameras in FazVision (${camsSeen.size}/3)`, null, () => camsSeen.size >= 3),
  Do('meet', () => `Meet all nine animatronics (${met.size}/9)`, () => { let b = null, d = 1e9; for (const i of NINE) if (!met.has(i)) { const q = Math.hypot(A[i].x - P.x, A[i].z - P.z); if (q < d) { d = q; b = [A[i].x, A[i].z] } } return b }, () => met.size >= 9),
  Use('ghost', 'FazTrack says Balloon Boy is in the Kitchen. Go and check', [15, 59], 'Look for Balloon Boy', (n) => say([[O, 'Balloon Boy? …Hello?'], [O, "FazTrack says he is standing right in front of me. There's nobody here."]], n)),
  Sup('report', 'Tell your supervisor about FazTrack', [[O, 'FazTrack showed Balloon Boy in the kitchen, but the kitchen was empty.'], [V, 'Ha! Computers. It probably needs a nap. Do not write that down.'], [V, 'Good first day! Go and clock out in the Break Room.']]), Out,
], [
  Fix('bonnie', 'Bonnie is playing music nobody asked for. Repair him on the Show Stage', null, "Smooth! Hey… this tune in my head. Did YOU put it there?"),
  Fix('chica', "Chica is singing the wrong song. Repair her on the Show Stage", null, "Oh! What was I singing? …Well, never mind. LET'S EAT!"),
  Fix('foxy', 'Foxy is steering his show the wrong way. Repair him at Pirate\'s Island', null, "Me compass was pointin' to a place that closed years ago, lad. Strange, that."),
  Use('diag', 'Compare the records on the computer in Parts and Service', [70.4, 16.4], 'Compare the records', (n) => say([[O, "These numbers don't match. This arm was replaced four times, but the memory part is… old. Really old."], [O, "There's a file here that isn't about repairs."]], () => { readDoc('c1'); closeCb = n })),
  Use('deny', 'Open the full Reclaim file on the Security Office computer', [66, 4.7], 'Open: RECLAIM INITIATIVE', (n) => { sfx('bad'); const c = modal('<h2>RECLAIM INITIATIVE</h2><p class="paper">ACCESS DENIED.<br>User: O. WILLIAMS<br>Last opened by: ██████ ███████, 03:12 this morning.</p><div class="row"><button id="q">Close the file</button></div>'); closeCb = n; on(c, '#q', close) }), Out,
], [
  Fix('bb', 'Balloon Boy is in the Dining Area with a broken panel. Repair him', [11, 47], "Hahaha! My face is the right way up! You found me!"),
  Fix('polly', "Polly's replies are mixed up. Repair her at Pirate's Island", null, "Much better. Now, who said 'he is not on the list'? It wasn't me. I only repeated it."),
  Use('al1', "ALERT: a stranger is at Pirate's Island! Search there", [19, 33], 'Search the island', (n) => { sfx('alert'); say([[O, 'Nobody here. Just treasure and a very suspicious palm tree.']], n) }),
  Use('al2', 'ALERT: the stranger moved to Comedy Corner! Search there', [64.4, 42.6], 'Search the theatre', (n) => { sfx('alert'); say([[O, 'Empty. But the seats are warm.']], n) }),
  Use('al3', 'ALERT: the stranger moved to the Kitchen! Search there', [24, 62.4], 'Search the kitchen', (n) => { sfx('alert'); say([[O, 'Nobody. The alarm is chasing somebody only IT can see.'], [O, 'The Records Archive might know if this has happened before. It is off the backstage corridor.']], n) }),
  { ...Use('archive', 'Reach the Records Archive. A ShockSuit is on patrol: stay behind it!', [10.4, 7], 'Search old alarms', (n) => say([[O, 'The same alarm rang for months before we even opened!'], [O, 'And the suits are checking faces against a much older list.']], () => { readDoc('c3'); closeCb = n })), enter: () => suitOn([[24, 5], [24, 21]]) },
  Sup('ask', 'Ask your supervisor about the old list', [[O, 'Why does a security suit need a thirty-year-old staff list?'], [V, '…Where did you hear that?'], [V, 'Go home, Oliver. Smile on the way out.']]), Out,
], [
  Fix('marionette', "The music box is out of time. Repair Marionette at Prize Corner", null, 'The photograph in the archive, Oliver. You should look again.'),
  Fix('fredbear', 'Fredbear is performing yesterday\'s show. Repair him at Comedy Corner', null, 'Order is restored! Though I do feel we are one performer short. How odd.'),
  Use('photo', 'Look again at the photograph in the Records Archive', [21, 10.6], 'Look at the photograph', (n) => say([[O, 'Nine characters. And behind them… rabbit ears. But Bonnie and Springbonnie are both at the front.'], [O, "There's a key taped to the back. It says: SERVICE LIFT."]], () => { readDoc('p1'); closeCb = n })),
  Do('down', 'Take the Service Lift, off the backstage corridor, to the basement', [15.4, 15], () => isBase(lastRoom)),
  Use('power', 'Turn on the backup generator', [105.5, 9], 'Start the generator', (n) => play('Backup generator', 'Copy the order the switches light up.', REPAIR.freddy[2], () => { power = 1; sfx('clank'); closeCb = n; close() })),
  Do('find', 'Something opened behind Old Storage. Find the room that is not on the map', [115, 27], () => lastRoom === 'hidden'),
  Do('files', () => `Collect the hidden files (${['c4', 'c5'].filter((d) => S.docs.includes(d)).length}/2)`, () => { const d = ['c4', 'c5'].find((q) => !S.docs.includes(q)); return d ? DOCS[d][3] : null }, () => S.docs.includes('c4') && S.docs.includes('c5')),
  Do('up', "He's awake. He only moves when you are NOT looking! Get back to the lift", [89.4, 20], () => lastRoom && !isBase(lastRoom), () => { scorch.on = true; scorch.x = 119; scorch.z = 23; scorch.wake = T + 5; sfx('clank'); say([[O, "That platform was… he turned his head."], [O, "Don't look away. Don't look away."]]) }), Out,
], [
  Fix('springbonnie', 'Springbonnie keeps stopping in the middle of jokes. Repair him at Comedy Corner', null, "Oh, thank goodness. Something backstage was laughing at my jokes. BEFORE I told them."),
  Fix('freddy', 'Freddy is singing to empty seats. Repair him on the Show Stage', null, 'Thank you, Oliver. The others are frightened. Whatever is below us is waking up. Please help us.'),
  Do('down', 'Take the Service Lift down and get the systems working', [15.4, 15], () => isBase(lastRoom)),
  { ...Use('s1', 'Restart the generator (1 of 3). The ShockSuit is patrolling the tunnel', [105.5, 9], 'Restart the generator', (n) => play('Generator', 'Copy the order the switches light up.', REPAIR.freddy[2], () => { power = 1; closeCb = n; close() })), enter: () => { suitOn([[97, 33], [97, 9]]); scorch.on = true; scorch.wake = T + 5; scorch.x = 119; scorch.z = 23 } },
  Use('s2', 'Restart FazNet in the Network Room (2 of 3)', [111.6, 16.5], 'Restart FazNet', (n) => play('FazNet', 'Match the signal waves.', REPAIR.bonnie[2], () => { closeCb = n; close() })),
  Use('s3', 'Shut down the ShockSuit Network in the hidden room (3 of 3)', [120, 14.4], 'Shut down the ShockSuits', (n) => play('ShockSuit Network', 'Find the line that does not belong in each set.', REPAIR.springbonnie[2], () => { suit.on = false; closeCb = n; close() })),
  Do('up', 'Get back to the lift. Keep your eyes on him', [89.4, 20], () => lastRoom && !isBase(lastRoom)),
  Use('choose', 'It is noon. Decide what happens to Pizza Land, on the Security Office computer', [66, 4.7], 'Make your choice', () => choose()),
]]
const step = () => STEPS[S.day][S.step], idx = (d, id) => STEPS[d].findIndex((s) => s.id === id)
function setLocks() {
  const d = S.day, s = S.step; locks.staff = d === 1 && s < 2; locks.archive = !(d > 3 || (d === 3 && s >= idx(3, 'archive'))); locks.lift = !((d === 4 && s >= idx(4, 'down')) || (d === 5 && s >= idx(5, 'down'))); locks.hidden = !(d === 5 || (d === 4 && s >= idx(4, 'find')))
  power = (d === 4 && s > idx(4, 'power')) || (d === 5 && s > idx(5, 's1')) ? 1 : 0
}
function enterStep(quiet) {
  const s = step(); setLocks(); S.pos = [P.x, P.z, P.yaw]; save(); fixing = null
  if (s.who) { fixing = s.who; const a = A[s.who]; a.path = null; if (Math.hypot(a.x - s.at[0], a.z - s.at[1]) > 2) { if (near(a.x, a.z, 14) || near(s.at[0], s.at[1], 10)) { a.path = path(a.x, a.z, ...s.at); if (!a.path) [a.x, a.z] = s.at } else [a.x, a.z] = s.at } }
  s.enter?.(); if (!quiet) { toast('New task: ' + label(s)); sfx('pop') }
}
const label = (s) => typeof s.t === 'function' ? s.t() : s.t, spot = (s) => typeof s.at === 'function' ? s.at() : s.at
function nextStep() { if (S.step < STEPS[S.day].length - 1) { S.step++; enterStep() } }
function suitOn(route) { Object.assign(suit, { on: true, route, ri: 0, path: null, x: route[0][0], z: route[0][1] }) }
function reset() { dlg = null; $('#say').style.display = 'none'; scan = 0; stun = 0; dead = 0; hunt = null; camView = null; suit.on = scorch.on = false; scorch.x = 119; scorch.z = 23; for (const id in A) { const a = A[id]; [a.x, a.z, a.yaw] = HOME[id]; a.path = null; a.wait = 3 + Math.random() * 14 } $('#end').classList.remove('on'); $('#tab').classList.remove('on') }
function startDay(fromStep) {
  reset(); audioOn(); met = new Set(); camsSeen = new Set(); ev = {}; P.pitch = 0; kids.reset(); glim.reset(); empty = 0
  if (!fromStep) { S.step = 0; S.clock = 360; S.cond = 0; P.x = 40; P.z = 55.8; P.yaw = 0 } else { [P.x, P.z, P.yaw] = S.pos || [40, 55.8, 0]; if (S.day === 1 && step().id === 'meet') met = new Set() } P.y = heightAt(P.x, P.z); lastRoom = roomAt(P.x, P.z)
  $('#modal').classList.remove('on'); setMode('modal')
  $('#end').innerHTML = `<h2>${DAYS[S.day].n}</h2><p>${DAYS[S.day].t}</p><p>${clockText()}</p>`; $('#end').classList.add('on'); sfx('good')
  setTimeout(() => { $('#end').classList.remove('on'); setMode('play'); grab(); enterStep(); if (!fromStep) MSGS[S.day].forEach((m, i) => setTimeout(() => mode !== 'menu' && toast(`Message from ${m[0]}: ${m[1]}`), 4500 + i * 5000)); if (S.day === 1 && !fromStep) toast(touch ? 'Left circle: walk. Drag: look around. Use button: do things.' : 'WASD: walk. Shift: run. Mouse: look. E: use. T: tablet. P: pause.') }, 2300)
}
function endDay() {
  S.clock = 720; music('last'); setMode('modal'); unlock()
  const note = ['', 'UNREGISTERED PERFORMANCE DETECTED.', 'FILE REQUEST LOGGED. WE KNOW YOU LOOKED.', 'IDENTIFICATION ERROR: EMPLOYEE NOT FOUND. WHO IS OLIVER?', 'BASEMENT: 1 UNIT MISSING FROM PLATFORM.'][S.day]
  $('#end').innerHTML = `<h2>12:00 PM</h2><p>${DAYS[S.day].n} is over. Files found: ${S.docs.length} of ${Object.keys(DOCS).length}.</p><p>${kids.report()}</p><p>Your tablet buzzes.</p><p><b>${note}</b></p><button id="q">Go to ${DAYS[S.day + 1].n}</button>`; $('#end').classList.add('on'); sfx('alert')
  S.day++; S.maxDay = Math.max(S.maxDay, S.day); S.step = 0; S.clock = 360; S.cond = 0; S.pos = null; save(); on($('#end'), '#q', () => startDay())
}
const must = ['c1', 'c3', 'c4', 'c5', 'p1']
function choose() {
  const opt = S.docs.filter((d) => !must.includes(d)).length, fr = Object.values(S.friend).reduce((a, b) => a + b, 0), an = S.docs.filter((d) => d[0] === 'a').length, rec = Object.keys(DOCS).filter((d) => DOCS[d][5]), hr = rec.filter((d) => S.docs.includes(d)).length
  const L = [['usual', 'Send my report the official way', true, ''], ['perfect', 'Delete everything. I saw nothing', opt <= 3, `Only for guards who hardly looked: 3 extra files or fewer. You have ${opt}.`], ['whistle', 'Send all the evidence to the outside world', S.docs.length >= 12, `Needs 12 files. You have ${S.docs.length}.`], ['last', 'Save the memories of the animatronics', fr >= 20 && an >= 3, `Needs 20 friendship chats (you have ${fr}) and 3 animatronic records (you have ${an}).`], ['secret', 'Open the last folder', hr === rec.length && !!S.minis.archive, `Needs every Reclaim file (${hr} of ${rec.length}) and the puzzle on the Archive computer (${S.minis.archive ? 'done' : 'not done'}).`]]
  const c = modal(`<h2>What will you do, Oliver?</h2>${L.map((o) => `<p><button data-e="${o[0]}" ${o[2] ? '' : 'disabled'}>${o[1]}</button>${o[2] ? '' : `<br>${o[3]}`}</p>`).join('')}<div class="row"><button class="alt" id="q">Not yet. Let me look around</button></div>`); on(c, '#q', close); on(c, '[data-e]', (b) => ending(b.dataset.e))
}
function ending(id) {
  const [a, b, L] = ENDINGS[id]; if (!S.endings.includes(id)) S.endings.push(id); save(); closeCb = null; close(); unlock(); setMode('modal'); music(id === 'secret' || id === 'perfect' ? 'reclaim' : 'last'); let i = 0; const d = $('#end'); d.classList.add('on')
  const show = () => { if (i < L.length) { d.innerHTML = `<p>${esc(L[i++])}</p><button id="q">Next</button>`; on(d, '#q', show) } else { d.innerHTML = `<p>${a}</p><h2>${b}</h2><p>Endings found: ${S.endings.length} of 5</p><button id="q">Credits</button>`; if (id === 'secret') sfx('static'); on(d, '#q', () => { d.classList.remove('on'); menu(); credits() }) } }; show()
}

// ---------- treasure hunt ----------
const coinG = new THREE.CylinderGeometry(0.17, 0.17, 0.04, 20), coinM = new THREE.MeshStandardMaterial({ color: 0xffc62e, metalness: 0.8, roughness: 0.25, emissive: 0x8a5a00 }), HID = [[26.8, 41.2], [3, 41], [15.3, 41.2], [26.9, 24.9], [16, 25], [4.6, 27.4], [21.6, 39.6], [22.5, 28.2], [13.8, 29.2], [19.6, 37.3], [3, 38.8]]
function startHunt() { hunt = { t: 0, n: 0, l: HID.toSorted(() => Math.random() - 0.5).slice(0, 5).map(([x, z]) => { const m = new THREE.Mesh(coinG, coinM); m.rotation.x = 1.57; m.position.set(x, heightAt(x, z) + 0.3, z); scene.add(m); return m }) }; say([['foxy', 'Five gold coins be hidden on me island! Find them all, matey!'], ['polly', 'Try the ceiling. …I might be lying.']]) }
function updHunt(dt) {
  if (!hunt) return; hunt.t += dt; let d = 99; for (const m of hunt.l) { m.rotation.z += dt * 2; const q = Math.hypot(m.position.x - P.x, m.position.z - P.z); d = Math.min(d, q); if (q < 1.15) { scene.remove(m); hunt.l = hunt.l.filter((k) => k !== m); sfx('good'); toast(`Coin ${++hunt.n} of 5!`) } }
  if (!hunt.l.length) { S.minis.treasure = 1; save(); say([['foxy', `All five in ${Math.round(hunt.t)} seconds! Ye have the nose of a pirate!`]]); hunt = null } else if ((hunt.h = (hunt.h || 7) - dt) < 0) { hunt.h = 9; toast('Polly: ' + (Math.random() < 0.25 ? 'Freezing cold! …Or am I lying?' : d < 4 ? 'Boiling hot!' : d < 8 ? 'Getting warm!' : 'Cold as a fish!')) }
}

// ---------- things you can use ----------
function things() {
  const L = [], s = step(); if (s.fn) { const a = spot(s); L.push({ x: a[0], z: a[1], r: 2.1, p: 2, t: s.label, f: () => s.fn(nextStep) }) }
  for (const id of NINE) { const a = A[id]; if (isBase(lastRoom)) break; L.push(fixing === id ? { x: a.x, z: a.z, r: 2.7, p: 2, t: `Repair ${nameOf(id)}`, f: () => repair(id, () => { S.fixed.push(id); const l = step().line; a.wait = 6; say([[id, l]], nextStep) }) } : { x: a.x, z: a.z, r: 2.6, p: 0.5, t: `Talk to ${nameOf(id)}`, f: () => talk(id) }) }
  if (!(s.sup)) L.push({ x: sup.x, z: sup.z, r: 2, p: 0.4, t: 'Talk to your supervisor', f: () => say([[V, pick(['Smile, Oliver!', 'If you see something, say nothing. I mean, say something. To me. Quietly.', 'Have a Faz-terrific day!'])]]) })
  L.push({ x: A.cupcake.x, z: A.cupcake.z, r: 1.7, p: 0.3, t: 'Pat Mr. Cupcake', f: () => { sfx('pop'); toast('Mr. Cupcake blinks at you. Twice.'); if (!S.met.includes('cupcake')) S.met.push('cupcake') } }, { x: A.bombi.x, z: A.bombi.z, r: 1.5, p: 0.3, t: 'Pat Bombi', f: () => { sfx('servo'); sfx('pop'); toast('Bombi wobbles happily and chirps.'); if (!S.met.includes('bombi')) S.met.push('bombi') } })
  for (const id in DOCS) { const d = DOCS[id]; if (d[3] && d[2] <= S.day && !S.docs.includes(id) && !(id === 'p1' && S.day === 4 && s.id === 'photo')) L.push({ x: d[3][0], z: d[3][1], r: 1.7, p: 1, t: `Read: ${d[1]}`, f: () => readDoc(id) }) }
  if (!isBase(lastRoom)) L.push(...kids.things(P, T, { toast, sfx }), ...glim.things({ toast, sfx }))
  if (S.cond) L.push({ x: 20.5, z: 53.3, r: 2, p: 1.2, t: 'Eat a slice of pizza (feel better)', f: () => { S.cond = 0; sfx('good'); toast('Delicious! You feel much better.') } }, { x: 71, z: 9.6, r: 1.6, p: 1.2, t: 'Get a snack (feel better)', f: () => { S.cond = 0; sfx('good'); toast('Crunchy! You feel better.') } })
  for (const [x, z, t, id] of [[50.4, 15.4, 'Play: Band Practice', 'band'], [58.4, 26.4, 'Play: Balloon Bonanza', 'balloon'], [68.6, 28.3, 'Play: Music Box', 'musicbox'], [65.3, 50, 'Play: Comedy Challenge', 'comedy'], [72.7, 16.4, 'Play: Maintenance Challenge', 'maint']]) L.push({ x, z, r: 1.9, p: 0.7, t, f: () => mini(id) })
  if (!hunt) L.push({ x: 19.5, z: 36.3, r: 1.8, p: 0.7, t: 'Play: Treasure Hunt', f: () => mini('treasure') }); if (S.day >= 4) L.push({ x: 10.4, z: 6.4, r: 1.7, p: 0.8, t: "Solve: Scorchtrap's Archive", f: () => mini('archive') })
  if (!locks.lift) L.push({ x: 15.2, z: 15, r: 1.8, p: 1.1, t: 'Ride the lift down', f: () => ride(91, 20, -E) }); L.push({ x: 89.2, z: 20, r: 1.8, p: 1.1, t: 'Ride the lift up', f: () => ride(17, 15, -E) })
  return L
}
function ride(x, z, yaw) { sfx('door'); sfx('clank'); P.x = x; P.z = z; P.yaw = yaw; P.y = 0; scorch.on = scorch.on && isBase(roomAt(x, z)); $('#vig').style.opacity = 0; if (isBase(roomAt(x, z)) && S.day === 5) scorch.on = true }
function doUse() { if (dlg) return nextLine(); if (mode === 'play' && use && !dead) use.f() }

// ---------- robots' brains ----------
function move(a, sp, dt) {
  if (!a.path?.length) { a.path = null; a.mv = 0; return true } const [x, z] = a.path[0], dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz), st = sp * dt
  if (d <= st + 0.05) { a.x = x; a.z = z; a.path.shift(); return !a.path.length } a.x += dx / d * st; a.z += dz / d * st; a.mv = clamp(sp / 1.4, 0, 1.3); turn(a, Math.atan2(dx, dz), dt); return false
}
function turn(a, y, dt) { let d = (y - a.yaw) % 6.28318; if (d > Math.PI) d -= 6.28318; if (d < -Math.PI) d += 6.28318; a.yaw += d * (1 - Math.exp(-dt * 6)) }
function brain(a, dt) {
  const id = a.id, h = HOME[id]; if (id === 'cupcake') { const k = S.day === 2 && fixing !== 'chica' ? [22, 61.1, 0] : h; a.x = k[0]; a.z = k[1]; a.y = k === h ? 0.6 : 1.07; a.state = 'Idle'; return }
  if (id === 'bombi') { const p = A.polly, d = Math.hypot(p.x - a.x, p.z - a.z); if (d > 1.5) { a.x += (p.x - a.x) / d * dt * 1.5; a.z += (p.z - a.z) / d * dt * 1.5; a.mv = 1; turn(a, Math.atan2(p.x - a.x, p.z - a.z), dt) } else { a.mv = 0 } a.state = p.state; return }
  const talking = dlg && dlg.who === id
  if (fixing === id) { a.state = 'Malfunction'; if (a.path) move(a, 1.4, dt); else a.mv = 0; return }
  if (talking || (T < (a.wave || 0))) { a.mv = 0; a.state = 'Social'; turn(a, Math.atan2(P.x - a.x, P.z - a.z), dt); return }
  if (id !== 'bb') { [a.x, a.z] = h; a.path = null; a.mv = 0; a.state = S.clock >= 420 || mode === 'menu' ? 'Performance' : 'Idle'; turn(a, h[2], dt); return }
  if (a.path) { a.state = 'Social'; if (move(a, 1.9, dt)) { a.path = null; a.wait = 8 + Math.random() * 6 } return }
  a.mv = 0; a.state = S.clock >= 420 || mode === 'menu' ? 'Performance' : 'Idle'; if (near(a.x, a.z, 4)) turn(a, Math.atan2(P.x - a.x, P.z - a.z), dt)
  if (mode === 'menu' || (a.wait -= dt) > 0) return
  const bored = kids.here().filter((k) => !k.st).sort((x, y) => x.fun - y.fun)[0], g = bored ? [bored.x + 1, bored.z + 1] : pick(ROUNDS); a.path = roomAt(...g) ? path(a.x, a.z, ...g) : null; if (!a.path) a.path = path(a.x, a.z, ...pick(ROUNDS)); a.wait = 4
}
function place(a, dt, ry) { if (a.id !== 'cupcake') a.y = lerp(a.y, heightAt(a.x, a.z), 1 - Math.exp(-dt * 10)); a.rig.root.position.set(a.x, a.y, a.z); a.rig.root.rotation.y = ry ?? a.yaw }
function drawA(a, dt) {
  place(a, dt); const vis = a.rig.root.visible = !viewer && !isBase(camRoom()); if (!vis) return
  const dx = P.x - a.x, dz = P.z - a.z, d = Math.hypot(dx, dz); let look = null; if (d < 6 && mode !== 'menu') { let y = (Math.atan2(dx, dz) - a.yaw) % 6.28318; if (y > Math.PI) y -= 6.28318; if (y < -Math.PI) y += 6.28318; if (Math.abs(y) < 1.8) look = { yaw: clamp(y, -1, 1), pitch: clamp((CAST[a.id].h + a.y - 1.75 - P.y) / Math.max(d, 1) * 0.6, -0.35, 0.35) } }
  animate(a.rig, T, dt, { move: a.mv || 0, mode: a.state === 'Performance' ? 'perform' : a.state === 'Malfunction' ? 'malf' : '', look, talk: dlg?.who === a.id && T < dlg.end, wave: T < (a.wave || 0) })
}
function updSup(dt) { const k = S.day === 1 && S.step < 2 ? [40, 51.4] : [69, 5.6]; if (!near(sup.x, sup.z, 9) || S.step === 0) { sup.x = k[0]; sup.z = k[1] } place(sup, dt, near(sup.x, sup.z, 7) ? Math.atan2(P.x - sup.x, P.z - sup.z) : 0); sup.rig.root.visible = !viewer && !isBase(camRoom()); animate(sup.rig, T, dt, {}) }
function hurt(msg) { S.cond++; sfx('bad'); $('#vig').style.opacity = 1; setTimeout(() => { $('#vig').style.opacity = 0 }, 500); if (S.cond > 2) caught(suit.rig, 'The ShockSuit marked you as an intruder and dragged you to the front door.'); else toast(msg, 1) }
function updSuit(dt) {
  const r = suit.rig.root, v = suit.on && !viewer; r.visible = v && isBase(suit.x > 88 ? 'blift' : '') === isBase(camRoom()); let sees_ = false
  if (v && mode === 'play' && !dead) {
    if ((stun -= dt) > 0) suit.mv = 0; else {
      if (!suit.path) { if ((suit.w = (suit.w ?? 1) - dt) < 0) { suit.ri = (suit.ri + 1) % suit.route.length; suit.path = path(suit.x, suit.z, ...suit.route[suit.ri]); suit.w = 1.8 } else suit.mv = 0 } else if (move(suit, 1.5, dt)) suit.path = null
      const dx = P.x - suit.x, dz = P.z - suit.z, d = Math.hypot(dx, dz), f = (dx * Math.sin(suit.yaw) + dz * Math.cos(suit.yaw)) / (d || 1); sees_ = d < 9 && f > 0.72 && sees(suit.x, suit.z, P.x, P.z)
      if (sees_) { scan += dt * (d < 3 ? 1.1 : 0.6); if ((suit.b = (suit.b || 0) - dt) < 0) { sfx('scan'); suit.b = 0.25 } if (scan > 1) { scan = 0; stun = 5; hurt('IDENTITY ERROR! The suit shocked you. Get out of its sight!') } }
    } if (!sees_) scan = Math.max(0, scan - dt * 0.5)
  }
  if (suit.rig.visor) suit.rig.visor.color.setHex(stun > 0 ? 0x444a55 : scan > 0 ? 0xff3030 : 0x35e0ff); if (v) { place(suit, dt); animate(suit.rig, T, dt, { move: suit.mv || 0, off: stun > 0 }) } $('#scan').style.display = scan > 0.02 ? 'block' : 'none'; $('#scan i').style.setProperty('--p', scan * 100 + '%')
}
const fr = new THREE.Frustum(), pm = new THREE.Matrix4()
function updScorch(dt) {
  const a = scorch, base = isBase(camRoom()); if (dead) return; if (oldCam) { a.rig.root.visible = true; a.rig.root.position.set(48.6, 0.6, 5.6); a.rig.root.rotation.y = -0.3; animate(a.rig, T, dt, { fix: 1 }); return }
  a.rig.root.visible = base && !viewer; if (!a.rig.root.visible) return; const d = Math.hypot(P.x - a.x, P.z - a.z); let seen = true
  if (a.on && mode === 'play' && dlg) a.wake = Math.max(a.wake || 0, T + 3.5)
  if (a.on && mode === 'play' && !dlg && T > (a.wake || 0)) {
    pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); seen = [0.3, 1.2, 2].some((y) => fr.containsPoint(tmp.set(a.x, y, a.z))) && sees(P.x, P.z, a.x, a.z)
    if (!seen && lastRoom !== 'blift') { if ((a.re -= dt) < 0 || !a.path) { a.path = path(a.x, a.z, P.x, P.z); a.re = 0.5 } move(a, S.day === 5 ? 3 : 2.5, dt); if ((a.s = (a.s || 0) - dt) < 0) { sfx('step'); a.s = 0.5 } } else a.mv = 0
    if (d < 1.25 && !seen) return caught(a.rig, 'He was right behind you.')
    if (d < 12 && (a.h = (a.h || 0) - dt) < 0) { sfx('heart'); a.h = clamp(d / 9, 0.45, 1.4) } $('#vig').style.opacity = clamp(0.75 - d / 12, 0, 0.7)
  } else a.mv = 0
  a.y = a.on ? 0 : 0.25; a.rig.root.position.set(a.x, a.on ? heightAt(a.x, a.z) : 0.25, a.z); if (seen && a.on) turn(a, Math.atan2(P.x - a.x, P.z - a.z), dt); a.rig.root.rotation.y = a.yaw
  if (!(seen && a.on) || !a.rig.lids) animate(a.rig, T, dt, { move: a.mv || 0, off: !a.on, reach: a.on && d < 5, fix: 1 })
}
function caught(rig, why) {
  if (dead) return; dead = 0.01; scan = 0; $('#scan').style.display = 'none'; hush(); const go = () => { dead = 0; cv.classList.remove('kill'); $('#vig').style.opacity = 0; setMode('modal'); unlock(); $('#end').innerHTML = `<h2>Shift interrupted</h2><p>${why}</p><p>You wake up at your last checkpoint.</p><button id="q">Try again</button>`; $('#end').classList.add('on'); on($('#end'), '#q', () => { S.cond = 0; startDay(true) }) }
  if (!S.set.scares) { sfx('clank'); return go() } sfx('scream'); cv.classList.add('kill'); const r = rig.root; r.visible = true; dead = 1
  r.position.set(P.x - Math.sin(P.yaw) * 0.95, P.y + 1.72 - (rig.y0 ? rig.y0 + 1.12 : 1.8), P.z - Math.cos(P.yaw) * 0.95); r.rotation.y = P.yaw; P.pitch = 0; if (rig.jaw) rig.jaw.rotation.x = 0.7; setTimeout(go, 1000)
}

// ---------- odd things that happen ----------
function events() {
  const c = S.clock, d = S.day, once = (k, at, f) => { if (!ev[k] && c >= at && c < at + 40 && !isBase(lastRoom) && !dlg) { ev[k] = 1; f() } }
  if (d >= 2) once('box', 581, () => { toast('The Prize Corner music box is playing a melody that is not in its library…');[0, 3, 7, 6, 3, 1, 0].forEach((n, i) => setTimeout(() => sfx('note', 67 + n), i * 480)) })
  if (d >= 3) once('empty', 620, () => { empty = 26; toast('PERFORMANCE STATUS: ACTIVE. But who is on the Show Stage?', 1) })
  if (d >= 3) once('term', 500, () => toast('FazNet: Welcome back, ██████ ███████.')); if (d >= 4) once('door', 540, () => { sfx('door'); toast('A staff door opened. No staff nearby.'); doors[16].force = T + 6 })
  if (d >= 2) once('bb', 460, () => toast('Balloon Boy unplugged a vending machine. "I wasn\'t doing anything!"'))
}

// ---------- tablet ----------
const CAMS = [['Main Lobby', 'lobby', [29, 3.8, 46.5], [42, 1, 34]], ['Show Stage', 'show', [40, 3.7, 22], [40, 1.4, 8]], ["Pirate's Island", 'pirate', [26.5, 3.7, 25], [12, 1, 34]], ['Prize Corner', 'prize', [53.2, 3.7, 35], [67, 1, 28]], ['Comedy Corner', 'comedy', [53.4, 3.7, 52.5], [69, 1.2, 44]], ['Dining Area', 'dining', [27, 3.7, 43], [12, 0.8, 51]], ['Kitchen', 'kitchen', [3.5, 3.8, 65], [17, 0.8, 59]], ['Backstage Corridor', 'back', [24, 3.7, 23.2], [24, 1, 8]]], cams = () => S.day < 4 ? CAMS : [...CAMS, ['Basement', 'bhall', [97, 3.6, 36], [98, 1, 14]]]
const APPS = ['FazVision', 'FazTrack', 'FazCare', 'Map', 'Records', 'Messages', 'Tasks']
function tablet(app = 'FazVision') {
  if (S.day === 1 && S.step < 2) return toast('You have no tablet yet. Your supervisor has it.'); if (isBase(lastRoom)) return toast('No signal down here.', 1); if (dead) return
  unlock(); setMode('tab'); tabApp = app; camView = null; cv.className = ''; oldCam = 0; $('#tab').classList.add('on'); sfx('click')
  $('#tab nav').innerHTML = APPS.map((a) => `<button class="${a === app ? 'cur' : ''}" data-a="${a}">${a}</button>`).join('') + '<button class="x">Close</button>'; on($('#tab'), '[data-a]', (b) => tablet(b.dataset.a)); on($('#tab'), '.x', shut)
  const b = $('#tb'); b.className = S.day >= 4 && app !== 'FazVision' ? 'glitch' : ''
  if (app === 'FazVision') return showCam(0)
  if (app === 'FazTrack' || app === 'Map') { b.innerHTML = `<h2>${app}</h2><p>${app === 'Map' ? 'You are the red arrow. The gold diamond is your task.' : 'Live locations. (If a dot is wrong, please be wrong with it.)'}</p><canvas width="1000" height="820"></canvas>`; return drawMap() }
  if (app === 'FazCare') b.innerHTML = `<h2>FazCare</h2><table><tr><th>Unit</th><th>State</th><th>Health</th></tr>${NINE.map((i) => `<tr><td>${nameOf(i)}</td><td>${A[i].state}</td><td>${fixing === i ? '<b>NEEDS REPAIR</b>' : 'Good'}</td></tr>`).join('')}</table><p>To repair someone, find them and stand close.</p>`
  if (app === 'Records') { b.innerHTML = `<h2>Records: ${S.docs.length} of ${Object.keys(DOCS).length}</h2>${Object.keys(DOCS).map((i) => S.docs.includes(i) ? `<p class="paper"><b>${esc(DOCS[i][1])}</b> (${KIND[DOCS[i][0]]})<br>${esc(DOCS[i][4])}</p>` : '').join('') || '<p>Nothing yet. Look for floating papers around the restaurant.</p>'}<p>Friendship chats: ${Object.values(S.friend).reduce((a, q) => a + q, 0)} of 45. Have one new chat with each animatronic every day.</p>` }
  if (app === 'Messages') b.innerHTML = `<h2>Messages</h2>${MSGS[S.day].map((m) => `<p class="paper"><b>${m[0]}</b><br>${m[1]}</p>`).join('')}`
  if (app === 'Tasks') b.innerHTML = `<h2>${DAYS[S.day].n}</h2><p><b>${esc(DAYS[S.day].t)}</b></p><ul>${STEPS[S.day].slice(0, S.step + 1).map((s, i) => `<li>${i < S.step ? '<s>' : ''}${esc(label(s))}${i < S.step ? '</s>' : ''}</li>`).join('')}</ul><h3>Timetable</h3><table>${[['6:00', 'Clock in'], ['7:00', 'Restaurant opens'], ['8:00', 'Morning parties'], ['9:00', 'Animatronic performances'], ['10:00', 'Security inspection'], ['11:00', 'Final checks'], ['12:00', 'Shift ends']].map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`
}
function showCam(i) {
  const L = cams(), c = L[i]; camView = c; camsSeen.add(i); oldCam = i === 1 && S.day >= 3 && Math.random() < 0.35 ? 1 : 0; cv.className = oldCam ? 'old' : 'view'; sfx('static'); const b = $('#tb'); b.className = 'cam'
  b.innerHTML = `<div><h3>CAM ${String(i + 1).padStart(2, '0')}: ${c[0]}</h3><div>${oldCam ? 'CONNECTION: DELAYED. IMAGE DATE: 31 YEARS AGO' : 'CONNECTION: GOOD. LIVE ' + clockText()}</div></div><div class="row">${L.map((q, j) => `<button class="${i === j ? 'cur' : ''}" data-c="${j}">${q[0]}</button>`).join('')}</div>`; on(b, '[data-c]', (q) => showCam(+q.dataset.c))
}
function shut() { $('#tab').classList.remove('on'); camView = null; oldCam = 0; cv.className = ''; setMode('play'); grab() }
function drawMap() {
  const c = $('#tb canvas'); if (!c) return; const g = c.getContext('2d'), k = 13, ox = 8, oy = 0; g.fillStyle = '#16245e'; g.fillRect(0, 0, 1000, 820); g.textAlign = 'center'
  for (const id in ROOMS) { const [n, x, z, w, h, , wl] = ROOMS[id]; if (isBase(id)) continue; g.fillStyle = wl[1]; g.fillRect(ox + x * 2 * k, oy + z * 2 * k * 0.93, w * 2 * k - 3, h * 2 * k * 0.93 - 3); g.fillStyle = '#111'; g.font = `800 ${w < 5 ? 12 : 19}px Nunito,sans-serif`; g.save(); g.translate(ox + (x + w / 2) * 2 * k, oy + (z + h / 2) * 2 * k * 0.93); if (w < 3) g.rotate(-E); g.fillText(n, 0, h < 4 ? -14 : -34); g.restore() }
  const pt = (x, z) => [ox + x * k, oy + z * k * 0.93]
  if (tabApp === 'FazTrack') for (const id of NINE) { let { x, z } = A[id]; if (id === 'bb' && S.day === 1 && S.step === idx(1, 'ghost')) { x = 15; z = 59 } if (S.day === 5 && Math.sin(T * 1.7 + NINE.indexOf(id) + id.length) > 0.3) { x += Math.sin(id.length * 9 + Math.floor(T)) * 22; z += Math.cos(id.length * 5 + Math.floor(T)) * 14; x = clamp(x, 4, 70); z = clamp(z, 4, 60) } const [X, Y] = pt(x, z); g.fillStyle = '#' + (CAST[id].c || (id === 'bb' ? 0xe23b3b : 0x222222)).toString(16).padStart(6, '0'); g.beginPath(); g.arc(X, Y, 11, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); g.font = '800 15px Nunito,sans-serif'; g.lineWidth = 4; g.strokeStyle = '#fff'; const nm = nameOf(id).split(' ')[0]; g.strokeText(nm, X, Y + 27); g.fillStyle = '#111'; g.fillText(nm, X, Y + 27) }
  if (tabApp === 'FazTrack' && S.day >= 3 && Math.sin(T * 0.8) > 0.85) { const [X, Y] = pt(19, 15); g.fillStyle = '#5d5f2b'; g.beginPath(); g.arc(X, Y, 11, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText('??', X, Y + 26) }
  const s = spot(step()); if (s && s[0] < 80) { const [X, Y] = pt(...s); g.save(); g.translate(X, Y); g.rotate(0.785); g.fillStyle = '#ffd400'; g.strokeStyle = '#111'; g.lineWidth = 3; g.fillRect(-9, -9, 18, 18); g.strokeRect(-9, -9, 18, 18); g.restore() }
  const [X, Y] = pt(P.x, P.z); g.save(); g.translate(X, Y); g.rotate(-P.yaw); g.fillStyle = '#e00'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -16); g.lineTo(11, 11); g.lineTo(0, 5); g.lineTo(-11, 11); g.closePath(); g.fill(); g.stroke(); g.restore()
}

// ---------- menus ----------
const clockText = () => { const h = Math.floor(S.clock / 60), m = Math.floor(S.clock % 60); return `${h}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}` }
let opened = location.hash.startsWith('#test')
function openMenu() { opened = true; audioOn(); sfx('good'); $('#menu').classList.add('open'); $('#menu .list button').focus() }
// Title screen keys: anything opens the menu, then arrows choose
addEventListener('keydown', (e) => {
  if (mode !== 'menu' || $('#modal').classList.contains('on') || viewer) return
  if (!opened) { e.preventDefault(); return openMenu() }
  const L = [...document.querySelectorAll('#menu .list button')], d = { ArrowDown: 1, s: 1, ArrowUp: -1, w: -1 }[e.key]; if (d) { e.preventDefault(); L.at((L.indexOf(document.activeElement) + d + L.length) % L.length).focus(); sfx('click') }
})
function menu() {
  reset(); view(null); unlock(); setMode('menu'); music('welcome'); mood.wrong = 0; $('#modal').classList.remove('on'); cv.className = ''
  $('#menu').innerHTML = `<div class="sign"><div class="big-t">${[...'DAY SHIFT'].map((c, i) => c === ' ' ? '<br>' : `<span style="--i:${i}">${c}</span>`).join('')}</div><p class="tag">Keep the kids safe. Keep the show going.</p></div><button class="start" id="go">${touch ? 'Tap to start' : 'Press any key to start'}</button><div class="list">${S.started ? `<button class="sun" id="c">Continue<small>${DAYS[S.day].n}, ${clockText()}</small></button>` : ''}<button id="n">New Game</button><button class="alt" id="x">Extras</button><button class="alt" id="g">Character Gallery</button><button class="alt" id="s">Settings</button></div><p class="by">Created by Sebastian Bowles. A free, unofficial fan game. Files ${S.docs.length}/${Object.keys(DOCS).length}, endings ${S.endings.length}/5</p>`
  $('#menu').classList.toggle('open', opened); $('#menu').onclick = () => { if (!opened) openMenu() }
  const m = $('#menu'); on(m, '#n', () => { audioOn(); const go = () => { $('#modal').classList.remove('on'); newCampaign(); startDay() }; if (!S.started) return go(); const c = modal('<h2>Start again?</h2><p>This begins a new week. Endings and minigames you have found stay unlocked.</p><div class="row"><button id="y">Start a new week</button><button class="alt" id="q">Go back</button></div>'); on(c, '#y', go); on(c, '#q', close) })
  on(m, '#c', () => { audioOn(); startDay(S.step > 0) }); on(m, '#x', () => { audioOn(); extras() }); on(m, '#g', () => gallery(0)); on(m, '#s', settings)
}
function settings() {
  const s = S.set, c = modal(`<h2>Settings</h2><label class="set">Music<input type="range" id="music" min="0" max="1" step=".05" value="${s.music}"></label><label class="set">Sounds and voices<input type="range" id="sfx" min="0" max="1" step=".05" value="${s.sfx}"></label><label class="set">Look speed<input type="range" id="sens" min=".3" max="2.5" step=".1" value="${s.sens}"></label><label class="set">Picture quality<input type="range" id="quality" min="0" max="1" step=".5" value="${s.quality}"></label><label class="set">Computer voices<input type="checkbox" id="voice" ${s.voice ? 'checked' : ''}></label><label class="set">Jumpscares<input type="checkbox" id="scares" ${s.scares ? 'checked' : ''}></label><label class="set">Show where to go<input type="checkbox" id="hints" ${s.hints ? 'checked' : ''}></label><div class="row"><button id="q">Done</button></div>`)
  c.querySelectorAll('input').forEach((i) => { i.oninput = () => { s[i.id] = i.type === 'checkbox' ? i.checked : +i.value; volumes(); if (i.id === 'quality') resize(); save() } }); on(c, '#q', mode === 'menu' ? close : pause)
}
function pause() { if (mode !== 'play' && mode !== 'modal') return; const c = modal('<h2>Paused</h2><div class="opts col"><button id="q">Resume</button><button id="t">Employee Tablet</button><button id="s">Settings</button><button id="r">Restart Checkpoint</button><button id="m">Main Menu</button></div>'); on(c, '#q', close); on(c, '#t', () => { close(); tablet() }); on(c, '#s', settings); on(c, '#r', () => { closeCb = null; close(); startDay(true) }); on(c, '#m', () => { closeCb = null; close(); save(); menu() }) }
function extras() {
  const c = modal(`<h2>Extras</h2><h3>Minigames</h3><p>Finish one in the restaurant to play it here any time.</p><div class="opts">${Object.keys(MINI).map((i) => `<button data-m="${i}" ${S.minis[i] ? '' : 'disabled'}>${S.minis[i] ? MINI[i][0] : '???'}</button>`).join('')}</div><h3>Replay a day</h3><div class="row">${[1, 2, 3, 4, 5].map((d) => `<button class="alt" data-d="${d}" ${d <= S.maxDay && S.started ? '' : 'disabled'}>${DAYS[d].n}</button>`).join('')}</div><h3 style="margin-top:14px">Endings: ${S.endings.length} of 5</h3><p>${Object.keys(ENDINGS).map((e) => S.endings.includes(e) ? ENDINGS[e][1] : '???').join(', ')}</p><div class="row"><button class="sun" id="w">Model Workshop</button><button class="sun" id="c">Credits</button><button id="q">Back</button></div>`, 'wide')
  on(c, '#q', close); on(c, '[data-m]', (b) => mini(b.dataset.m)); on(c, '[data-d]', (b) => { S.day = +b.dataset.d; startDay() }); on(c, '#c', credits); on(c, '#w', () => workshop('freddy'))
}
function credits() { const mk_ = Object.entries(custom).map(([id, v]) => ({ who: nameOf(id), maker: v.maker })); const c = modal(CREDITS(mk_).map(([k, t]) => k === 'h' ? `<h3 style="margin-top:16px;color:#b3201b">${esc(t)}</h3>` : k === 'b' ? `<p class="big" style="margin:2px 0"><b>${esc(t)}</b></p>` : `<p style="margin:2px 0">${esc(t)}</p>`).join('') + '<div class="row" style="justify-content:center"><button id="q">Back to the menu</button></div>'); c.style.textAlign = 'center'; on(c, '#q', close) }
function view(rig) { if (viewer) scene.remove(viewer.rig.root); viewer = rig ? { rig } : null; if (rig) { rig.root.position.set(0, -60, 0); scene.add(rig.root) } }
const side = 'position:absolute;right:0;top:0;bottom:0;width:min(380px,56vw);border-radius:0;max-height:none'
async function gallery(i) {
  const L = Object.keys(CAST), id = L[i], open = S.met.includes(id) || (id === 'scorchtrap' && S.docs.includes('c4')); view(open ? await getRig(id) : null); viewer ||= { rig: { root: new THREE.Group() } }; const d = CAST[id]
  const c = modal(`<h2>${open ? d.name : '???'}</h2><p><b>${open ? d.role : 'Not met yet'}</b></p><p>${open ? d.trait : 'Find this character in the game to unlock their page.'}</p>${open && SIG[id] ? SIG[id].map((l) => `<p class="paper">${l}</p>`).join('') : ''}<div class="row"><button class="alt" id="p">Back one</button><button class="alt" id="n">Next</button><button id="q">Menu</button></div>`); c.style.cssText = side; $('#modal').style.background = 'none'; $('#menu').style.visibility = 'hidden'
  on(c, '#p', () => gallery((i + L.length - 1) % L.length)); on(c, '#n', () => gallery((i + 1) % L.length)); on(c, '#q', leaveView)
}
function leaveView() { view(null); $('#modal').style.background = ''; $('#menu').style.visibility = ''; close() }
const getRig = async (id) => { if (custom[id]) try { return await modelRig(id, custom[id].buf) } catch { /* use the stand-in */ } return buildRig(id) }
async function workshop(id) {
  view(await getRig(id)); const h = custom[id], c = modal(`<h2>Model Workshop</h2><p>Swap a stand-in for a real 3D model. Use a <b>.glb</b> file.</p><p><select id="w" aria-label="Character">${Object.keys(CAST).map((k) => `<option value="${k}" ${k === id ? 'selected' : ''}>${CAST[k].name}</option>`).join('')}</select></p><p>${h ? `Using <b>${esc(h.name)}</b> by <b>${esc(h.maker)}</b>` : 'Using the stand-in.'}</p><p>Who made the model? They go in the credits.<br><input type="text" id="k" maxlength="80" placeholder="Model maker's name" style="width:100%"></p><p><input type="file" id="f" accept=".glb" aria-label="Model file"></p><p id="e" style="color:#a3201b"></p><div class="row"><button id="r" class="alt" ${h ? '' : 'disabled'}>Use stand-in</button><button id="q">Done</button></div>`); c.style.cssText = side; $('#modal').style.background = 'none'; $('#menu').style.visibility = 'hidden'
  c.querySelector('#w').onchange = (e) => workshop(e.target.value); on(c, '#q', leaveView); on(c, '#r', async () => { delete custom[id]; setRig(id, buildRig(id)); await storeModel(id, null).catch(() => { }); workshop(id) })
  c.querySelector('#f').onchange = async (e) => { const f = e.target.files[0], er = c.querySelector('#e'), mk_ = c.querySelector('#k').value.trim(); if (!f) return; if (!mk_) { er.textContent = 'Type the model maker\'s name first, then pick the file.'; e.target.value = ''; return } er.textContent = 'Loading…'; try { const buf = await f.arrayBuffer(), rig = await modelRig(id, buf); custom[id] = { maker: mk_, name: f.name, buf }; setRig(id, rig); await storeModel(id, custom[id]).catch(() => { }); workshop(id) } catch (x) { er.textContent = 'That file did not work: ' + x.message } }
}

// ---------- controls ----------
const KM = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', ShiftLeft: 'run', ShiftRight: 'run' }
addEventListener('keydown', (e) => {
  if (/INPUT|SELECT/.test(e.target.tagName)) return
  if (mode === 'tab') { if (e.code === 'KeyT' || e.code === 'Escape' || e.code === 'KeyP') shut(); return } if (mode !== 'play') return
  if (KM[e.code]) { K[KM[e.code]] = 1; e.preventDefault() } if (e.repeat) return; if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); doUse() } if (dlg) return; if (e.code === 'KeyT') tablet(); if (e.code === 'KeyM') tablet('Map'); if (e.code === 'KeyP' || e.code === 'Escape') pause()
})
addEventListener('keyup', (e) => { if (KM[e.code]) K[KM[e.code]] = 0 }); addEventListener('blur', () => { for (const k in K) K[k] = 0 })
const look = (dx, dy, s) => { if (mode !== 'play' || dead) return; P.yaw -= dx * s * S.set.sens; P.pitch = clamp(P.pitch - dy * s * S.set.sens, -1.3, 1.3) }
document.addEventListener('mousemove', (e) => { if (document.pointerLockElement === cv) look(e.movementX, e.movementY, 0.0022) })
document.addEventListener('pointerlockchange', () => { const n = document.pointerLockElement === cv; if (locked && !n && mode === 'play' && !dead) pause(); locked = n })
let dr = null; cv.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && !touch) { touch = true; body.classList.add('touch') } if (mode !== 'play') return; if (locked) return doUse(); dr = { id: e.pointerId, x: e.clientX, y: e.clientY }; if (e.pointerType === 'mouse') grab() })
addEventListener('pointermove', (e) => { if (dr && e.pointerId === dr.id && !locked) { look(e.clientX - dr.x, e.clientY - dr.y, touch ? 0.0055 : 0.004); dr.x = e.clientX; dr.y = e.clientY } }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (dr?.id === e.pointerId) dr = null })
const st = $('#stick'), nub = st.firstElementChild; let sid = null; const stk = (e) => { const b = st.getBoundingClientRect(); let x = (e.clientX - b.left - 65) / 50, y = (e.clientY - b.top - 65) / 50; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l } inp.x = x; inp.y = y; nub.style.transform = `translate(${x * 42}px,${y * 42}px)` }
st.onpointerdown = (e) => { sid = e.pointerId; st.setPointerCapture(sid); stk(e) }; st.onpointermove = (e) => { if (e.pointerId === sid) stk(e) }; st.onpointerup = st.onpointercancel = () => { sid = null; inp.x = inp.y = 0; nub.style.transform = '' }
$('#bu').onclick = doUse; $('#bt').onclick = () => !dlg && mode === 'play' && tablet(); $('#bp').onclick = () => mode === 'play' && pause()

// ---------- floating papers ----------
const papers = {}; { const g = new THREE.BoxGeometry(0.24, 0.32, 0.012), m = new THREE.MeshBasicMaterial({ color: 0xfff7cf }); for (const id in DOCS) if (DOCS[id][3]) { const p = new THREE.Mesh(g, m); scene.add(p); papers[id] = p } }
const camRoom = () => camView ? camView[1] : mode === 'menu' ? 'hall' : lastRoom

// ---------- every frame ----------
const hc = new THREE.Color(); let bright = 1, hudT = 0, slow = 0
function updatePlayer(dt) {
  let f = (K.f ? 1 : 0) - (K.b ? 1 : 0) - inp.y, s = (K.r ? 1 : 0) - (K.l ? 1 : 0) + inp.x; const l = Math.hypot(f, s); if (dlg || dead) f = s = 0; else if (l > 1) { f /= l; s /= l }
  const run = K.run || l > 0.93 && touch, v = run ? 5.6 : 3.2, sn = Math.sin(P.yaw), cs = Math.cos(P.yaw); const mvd = Math.min(1, Math.hypot(f, s)); P.x += (-sn * f + cs * s) * v * dt; P.z += (-cs * f - sn * s) * v * dt; collide(P, 0.34)
  for (const id of NINE) { const a = A[id], dx = P.x - a.x, dz = P.z - a.z, d = Math.hypot(dx, dz); if (d < 0.75 && d > 0.01) { P.x += dx / d * (0.75 - d); P.z += dz / d * (0.75 - d) } } for (const c of crowd) if (c.rig.root.visible && !c.st) { const dx = P.x - c.x, dz = P.z - c.z, d = Math.hypot(dx, dz); if (d < 0.55 && d > 0.01) { P.x += dx / d * (0.55 - d); P.z += dz / d * (0.55 - d) } } collide(P, 0.34)
  P.y = lerp(P.y, heightAt(P.x, P.z), 1 - Math.exp(-dt * 12)); const pb = P.bob; P.bob += mvd * v * dt * 1.9; if (Math.floor(P.bob / Math.PI) !== Math.floor(pb / Math.PI)) sfx('step')
  const r = roomAt(P.x, P.z); if (r && r !== lastRoom) { lastRoom = r; if (r === 'hidden' || r === 'archive') toast(ROOMS[r][0]) }
}
// Title screen: a dim corridor. Every time the lights flicker, Mister Glimmer is closer.
const titleBeat = () => { const u = (T % 24) / 6; return { n: Math.floor(u), dark: u % 1 > 0.94 || u % 1 < 0.03 } }
function drawGlim(dt) {
  const g = glim, r = g.rig.root, title = mode === 'menu' && !viewer, b = titleBeat(); r.visible = title ? !b.dark : g.on && !viewer && !isBase(camRoom()); if (!r.visible) return
  if (title) { r.position.set(56, 0, [5, 9.5, 13.5, 16.6][b.n]); r.rotation.y = 0 } else { g.y = lerp(g.y, heightAt(g.x, g.z), 1 - Math.exp(-dt * 10)); r.position.set(g.x, g.y, g.z); r.rotation.y = g.yaw } g.rig.animate(T, !title && g.mv)
}
function hud(dt) {
  if ((hudT -= dt) > 0) return; hudT = 0.1; $('#clock').innerHTML = `${clockText()}<small>${DAYS[S.day].n}, ${ROOMS[lastRoom]?.[0] || ''}</small>`; $('#task').innerHTML = `<b>Task</b> ${esc(label(step()))}`; const c = $('#cond'); c.className = 'c' + Math.min(S.cond, 2); c.textContent = ['Normal', 'Warning', 'Critical'][Math.min(S.cond, 2)]; const kt = isBase(lastRoom) ? '' : kids.text() + glim.text(); $('#kids').innerHTML = kt; $('#kids').style.display = kt ? 'block' : 'none'
  use = null; if (mode === 'play' && !dlg && !dead) { let b = -1; for (const t of things()) { const dx = t.x - P.x, dz = t.z - P.z, d = Math.hypot(dx, dz); if (d > t.r) continue; const f = (dx * -Math.sin(P.yaw) + dz * -Math.cos(P.yaw)) / (d || 1); if (f < 0.35 && d > 0.8) continue; const q = f * 1.5 + t.p - d * 0.35 + 3; if (q > b) { b = q; use = t } } } const p = $('#prompt'); p.style.display = use ? 'block' : 'none'; if (use) p.textContent = (touch ? 'Use: ' : 'E: ') + use.t
}
function marker() {
  const m = $('#mark'); let at = S.set.hints && mode === 'play' && !dlg && !dead ? spot(step()) : null; if (at) { if (isBase(lastRoom) && at[0] < 80) at = [89.4, 20]; else if (!isBase(lastRoom) && at[0] > 80) at = [15.4, 15] } if (fixing && at) at = [A[fixing].x, A[fixing].z]
  if (!at) { m.style.display = 'none'; return } const d = Math.hypot(at[0] - P.x, at[1] - P.z); tmp.set(at[0], heightAt(...at) + 2.4 - Math.max(0, 3 - d) * 0.3, at[1]).applyMatrix4(cam.matrixWorldInverse); const back = tmp.z > -0.1; let x, y
  if (back) { x = tmp.x < 0 ? 40 : innerWidth - 40; y = innerHeight * 0.5 } else { tmp.applyMatrix4(cam.projectionMatrix); x = clamp((tmp.x + 1) / 2 * innerWidth, 40, innerWidth - 40); y = clamp((1 - tmp.y) / 2 * innerHeight, 150, innerHeight - 120) } m.style.display = 'block'; m.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; m.lastElementChild.textContent = Math.round(d) + ' m'
}
function lights(dt) {
  const r = camRoom() || 'lobby', b = isBase(r), wr = mood.wrong; let k = ROOMS[r][9] * (b && power ? 2 : 1); if (viewer) k = 1.1; else if (mode === 'menu') k = titleBeat().dark ? 0.03 : 0.3; if (!b && S.day >= 4 && !viewer && mode !== 'menu' && Math.sin(T * 0.7) > 0.93) k *= Math.random() < 0.3 ? 0.35 : 0.85; if (empty > 0 && r === 'show') k *= 0.45
  bright = lerp(bright, k, 1 - Math.exp(-dt * (mode === 'menu' ? 30 : b ? 3 : 7))); hc.set(viewer ? 0xffffff : ROOMS[r][8]); hemi.color.lerp(hc, 0.06); hemi.intensity = bright * 1.25; hemi.groundColor.set(b ? 0x1a1c18 : 0xb08a70); sun.intensity = b ? 0 : bright * 1.75; scene.environmentIntensity = bright * 0.4; torch.intensity = b && !camView ? 26 : 0; scene.background.set(viewer ? 0x2f62d9 : 0x0a0d18); R.toneMappingExposure = mode === 'menu' && !viewer ? 0.42 : 1 - wr * 0.12
  zones.up.visible = !b && !viewer; zones.down.visible = b && !viewer; sun.position.set(cam.position.x + 5, cam.position.y + 14, cam.position.z + 7); sun.target.position.copy(cam.position)
  const near_ = Object.keys(ROOMS).filter((q) => isBase(q) === b).map((q) => [q, center(q)]).sort((x, y) => Math.hypot(x[1][0] - cam.position.x, x[1][1] - cam.position.z) - Math.hypot(y[1][0] - cam.position.x, y[1][1] - cam.position.z)); lamps.forEach((l, i) => { const [q, c] = near_[i]; l.position.set(c[0], H - 0.7, c[1]); l.color.set(ROOMS[q][8]); l.intensity = viewer ? 0 : b ? (q === 'hidden' ? 9 : 5) * (power ? 1.8 : 1) * (0.9 + Math.sin(T * 9 + i) * 0.06) : 16 * bright })
}
function tick(dt) {
  T += dt; const run = mode === 'play'
  if (run && !dead) {
    updatePlayer(dt); if (!dlg) S.clock = Math.min(S.clock + dt * 0.62, step().id === 'out' || step().id === 'choose' ? 719 : 705); events(); updHunt(dt); if (!dlg) { kids.update(dt, { P, bb: A.bb, day: S.day, route: path, toast, sfx, hunted: glim.kid, busy: isBase(lastRoom) }); glim.update({ P, dt, day: S.day, clock: S.clock, route: path, move, toast, sfx, busy: isBase(lastRoom), kids }) } if (empty > 0) empty -= dt; const s = step(); if (s.check && !dlg && s.check()) { sfx('good'); nextStep() }
  }
  if (run || mode === 'menu' || mode === 'tab') { for (const id in A) brain(A[id], dt); if (mode !== 'menu') updSup(dt) }
  for (const id in A) drawA(A[id], dt); updSuit(dt); updScorch(dt); if (mode === 'menu') sup.rig.root.visible = false
  const open = S.clock >= 420 && !viewer && !isBase(camRoom()) && mode !== 'menu'; for (const c of crowd) { const v = c.rig.root.visible = open && (S.clock > 480 || c.i % 2) && (S.clock < 690 || c.i % 3 === 0) && !(S.day === 5 && S.clock > 600 && c.i % 4); if (v && Math.hypot(c.x - cam.position.x, c.z - cam.position.z) < 30) { const happy = !c.mv && (c.name ? c.fun > 70 || T < (c.hop || 0) : c.i % 3 === 0), w = c.mv ? Math.sin(T * 11) * 0.6 : 0; c.rig.root.position.x = c.x; c.rig.root.position.z = c.z; if (c.name) c.rig.root.rotation.y = c.yaw; c.rig.legL.rotation.x = w; c.rig.legR.rotation.x = -w; c.rig.root.position.y = heightAt(c.x, c.z) + (happy ? Math.abs(Math.sin(T * 4 + c.i)) * 0.06 : 0); c.rig.armL.rotation.x = happy ? -2.6 + Math.sin(T * 8 + c.i) * 0.3 : -0.3 + Math.sin(T * 1.5 + c.i) * 0.15; c.rig.armR.rotation.x = happy ? -2.6 - Math.sin(T * 8 + c.i) * 0.3 : -0.2 } }
  drawGlim(dt); for (const f of live) f(T, dt)
  for (const d of doors) if (d.m) { const o = !(d.lock && locks[d.lock]) && (Math.hypot(d.x - P.x, d.z - P.z) < 2.6 || T < (d.force || 0) || Math.hypot(d.x - A.bb.x, d.z - A.bb.z) < 1.9 || kids.kids.some((k) => k.st && Math.hypot(d.x - k.x, d.z - k.z) < 1.6) || (suit.on && Math.hypot(d.x - suit.x, d.z - suit.z) < 1.9)) ? 1 : 0; if (o && d.t < 0.02 && d.want !== 1 && near(d.x, d.z, 9)) sfx('door'); d.want = o; d.t = lerp(d.t, o, 1 - Math.exp(-dt * 8)); d.m.position.y = d.t * 2.72; d.m.visible = d.t < 0.97; d.lm.color.setHex(d.lock && locks[d.lock] ? 0xff3030 : 0x35ff8a) }
  for (const id in papers) { const d = DOCS[id], p = papers[id], v = p.visible = mode !== 'menu' && !viewer && d[2] <= S.day && !S.docs.includes(id) && isBase(roomAt(...d[3])) === isBase(camRoom()); if (v) { p.position.set(d[3][0], 1.25 + Math.sin(T * 2 + d[3][0]) * 0.06, d[3][1]); p.rotation.y = T } }
  if (viewer) { const h = CAST_H(); cam.position.set(h * 0.32, -60 + h * 0.56, h * 1.35); cam.rotation.set(-0.06, 0.02, 0); viewer.rig.root.rotation.y = 0.1 + Math.sin(T * 0.5) * 0.9; animate(viewer.rig, T, dt, { mode: Math.sin(T * 0.4) > 0.3 ? 'perform' : '' }) } else if (camView) { cam.position.set(...camView[2]); cam.lookAt(...camView[3]); cam.rotation.y += Math.sin(T * 0.4) * 0.12 } else if (mode === 'menu') { const w = cam.aspect > 1; cam.position.set(56 + Math.sin(T * 0.3) * 0.12, 1.65, 21.4); cam.rotation.set(0.02, w ? 0.36 : 0, 0) } else { cam.position.set(P.x, P.y + 1.66 + Math.sin(P.bob * 2) * 0.022, P.z); cam.rotation.set(P.pitch, P.yaw, dead ? Math.sin(T * 60) * 0.03 : 0) }
  cam.updateMatrixWorld(); lights(dt); if (mode !== 'menu') { hud(dt); marker() } if (mode === 'tab' && (tabApp === 'FazTrack' || tabApp === 'Map')) drawMap()
  const r = camRoom(); if (mode === 'play' || mode === 'tab') { mood.wrong = isBase(r) ? 0 : clamp((S.day - 1) * 0.12 + (S.clock > 600 ? 0.12 : 0) + (S.day === 5 ? 0.25 : 0), 0, 0.95); music(isBase(r) ? (scorch.on ? 'wrong' : 'reclaim') : empty > 0 ? 'showtime' : r === 'lobby' && S.day === 5 ? 'closing' : { show: 'showtime', pirate: 'pirate', prize: 'prize', comedy: 'comedy', parts: 'maint', office: 'corp', break: 'corp', hall: 'corp', archive: 'reclaim', back: 'wrong', lift: 'wrong' }[r] || 'newday') }
}
const CAST_H = () => { const v = viewer.h ??= (() => { const s = new THREE.Box3().setFromObject(viewer.rig.root); return s.isEmpty() ? 2 : s.max.y - s.min.y })(); return Math.max(v, 0.6) }
let last = performance.now()
function frame(n) { requestAnimationFrame(frame); const raw = (n - last) / 1000, dt = Math.min(raw, 0.05); last = n; tick(dt); if (location.hash !== '#test-fast') R.render(scene, cam); if (document.visibilityState === 'visible' && mode === 'play' && raw < 0.5) { slow = lerp(slow, raw, 0.02); if (slow > 0.045 && S.set.quality > 0 && T > 8) { S.set.quality -= 0.5; slow = 0; resize(); toast('Picture quality lowered so the game runs smoothly.') } } }
music('welcome'); menu(); requestAnimationFrame(frame)
addEventListener('pointerdown', audioOn, { once: true }); addEventListener('keydown', audioOn, { once: true })
if (location.hash.startsWith('#test')) window.DS = { kids, glim, get use() { return use }, get dead() { return dead }, get room() { return lastRoom }, doUse, menu, gallery, workshop, credits, tablet, mini, S, P, A, STEPS, step, tick, nextStep, startDay, things, scorch, suit, get mode() { return mode }, get dlg() { return dlg }, nextLine, close, path, roomAt, heightAt, locks, NINE, DOCS, HOME, spot, caught, ending, render: () => R.render(scene, cam) }
