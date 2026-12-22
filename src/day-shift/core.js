// Shared state, saving, sound and voices.
export const $ = (s) => document.querySelector(s)
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const pick = (a) => a[(Math.random() * a.length) | 0]
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0;[a[i], a[j]] = [a[j], a[i]] } return a }

const KEY = 'fnaf-day-shift-v1'
const fresh = () => ({
  day: 1, step: 0, clock: 360, maxDay: 1, started: false, docs: [], friend: {}, met: [], minis: {}, endings: [], cond: 0, fixed: [], pos: null,
  set: { music: 0.6, sfx: 0.8, voice: true, scares: true, hints: true, sens: 1, quality: 1 },
})
export const S = fresh()
export function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) Object.assign(S, d, { set: { ...S.set, ...d.set } }) } catch { /* storage blocked: play without saving */ }
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch { /* fine */ } }
export function newCampaign() {
  const keep = { set: S.set, endings: S.endings, met: S.met, minis: S.minis, maxDay: S.maxDay }
  Object.assign(S, fresh(), keep, { started: true }); delete S.minis.archive; save()
}

// ---------- sound ----------
let ac, master, musicBus, sfxBus, noiseBuf
export function audioOn() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return
  ac = new AC(); master = ac.createDynamicsCompressor(); master.connect(ac.destination)
  musicBus = ac.createGain(); sfxBus = ac.createGain(); musicBus.connect(master); sfxBus.connect(master)
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate)
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  volumes(); nextT = ac.currentTime + 0.1; setInterval(sched, 60)
}
export function volumes() { if (ac) { musicBus.gain.value = S.set.music * 0.35; sfxBus.gain.value = S.set.sfx * 0.6 } }
const mtof = (m) => 440 * 2 ** ((m - 69) / 12)
function note(f, t, len, type, vol, bus = sfxBus, to) {
  const o = ac.createOscillator(), g = ac.createGain()
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len)
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + len + 0.03)
}
function noise(t, len, vol, freq = 2000, type = 'bandpass', bus = sfxBus) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain()
  s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t + len)
}
export function sfx(n, a = 0) {
  if (!ac) return; const t = ac.currentTime
  if (n === 'click') note(700, t, 0.05, 'square', 0.12)
  else if (n === 'good') [0, 4, 7, 12].forEach((k, i) => note(mtof(72 + k), t + i * 0.07, 0.2, 'triangle', 0.3))
  else if (n === 'bad') note(180, t, 0.3, 'sawtooth', 0.2, sfxBus, 90)
  else if (n === 'door') { noise(t, 0.35, 0.18, 900); note(220, t, 0.3, 'sine', 0.1, sfxBus, 330) }
  else if (n === 'step') noise(t, 0.07, 0.12, 300 + Math.random() * 120, 'lowpass')
  else if (n === 'servo') note(260 + Math.random() * 120, t, 0.14, 'sawtooth', 0.03, sfxBus, 420)
  else if (n === 'clank') { note(140, t, 0.18, 'square', 0.12, sfxBus, 70); noise(t, 0.12, 0.2, 1500) }
  else if (n === 'alert') [0, 1, 2].forEach((i) => { note(880, t + i * 0.3, 0.13, 'square', 0.15); note(660, t + i * 0.3 + 0.14, 0.13, 'square', 0.15) })
  else if (n === 'paper') noise(t, 0.18, 0.2, 4200)
  else if (n === 'pop') note(500, t, 0.09, 'sine', 0.4, sfxBus, 1300)
  else if (n === 'note') note(mtof(a), t, 0.5, 'triangle', 0.35)
  else if (n === 'scan') note(1200, t, 0.1, 'sine', 0.1, sfxBus, 1700)
  else if (n === 'heart') { note(62, t, 0.16, 'sine', 0.7); note(55, t + 0.2, 0.18, 'sine', 0.5) }
  else if (n === 'scream') { for (const f of [310, 437, 622, 930]) note(f, t, 1.1, 'sawtooth', 0.22, sfxBus, f * 0.55); noise(t, 1.1, 0.6, 1700) }
  else if (n === 'static') noise(t, 0.4, 0.15, 5000, 'highpass')
}
// Every tune is original: chords (semitones from the root) and a melody of scale steps, "." rests.
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10]
const TR = {
  welcome: ['Faz-terrific Welcome', 132, 60, MAJ, [0, 5, 3, 4], '4.5.7.5.4.2.0.2.5.4.2.4.1...4..', 'square'],
  newday: ['A Brand New Day', 112, 62, MAJ, [0, 4, 5, 3], '0.2.4...5.4.2...3.5.7.5.4.......', 'triangle'],
  showtime: ["Freddy's Showtime", 140, 57, MAJ, [0, 3, 4, 3], '0.0.4.5.7.7.5.4.3.3.5.7.8.7.5.4.', 'sawtooth'],
  pirate: ["Pirate's Island Adventure", 150, 62, MIN, [0, 6, 0, 4], '0..04..45.4.2...6..64.2.1.0.....', 'square'],
  prize: ['Prize Corner Jingles', 126, 72, MAJ, [0, 3, 0, 4], '4.2.4.7...5.3.5.8...7.5.4.2.1...', 'sine'],
  comedy: ['Comedy Gold', 116, 58, MAJ, [0, 5, 1, 4], '0..12..45.4.3.2.6..54..31...0...', 'triangle'],
  maint: ['Maintenance Mode', 96, 50, MIN, [0, 0, 5, 6], '0...4...7...4...5...3...6...4...', 'triangle'],
  corp: ['Corporate Greetings', 100, 60, MAJ, [0, 3, 5, 4], '4...2...0.......5...4...2.......', 'sine'],
  wrong: ["Something's Wrong", 70, 48, MIN, [0, 5, 0, 1], '0.......1.......4.......3.......', 'sine'],
  reclaim: ['The Reclaim Initiative', 60, 43, MIN, [0, 1, 0, 5], '....0.......6.......5.......1...', 'triangle'],
  closing: ['Closing Time', 124, 45, MIN, [0, 5, 6, 4], '0.0.0.2.3.2.0...5.5.4.3.2.1.0...', 'sawtooth'],
  last: ['The Last Performance', 78, 60, MAJ, [5, 3, 0, 4], '2...4...7...5...4...2...1...0...', 'triangle'],
}
export const TRACKS = TR
let cur = null, pos = 0, nextT = 0
export const mood = { wrong: 0 }
export function music(id) { if (cur !== id) { cur = id; pos = 0; if (ac) nextT = Math.max(nextT, ac.currentTime + 0.15) } }
function sched() {
  if (!ac || ac.state !== 'running') return
  if (nextT < ac.currentTime - 0.5) nextT = ac.currentTime + 0.05
  while (nextT < ac.currentTime + 0.25) {
    const T = TR[cur], sp = 60 / (T ? T[1] : 100) / 2 * (1 + mood.wrong * 0.45)
    if (T) {
      const [, , root, sc, ch, mel, wave] = T, deg = (d) => root + sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7)
      const bar = ch[(pos >> 3) % 4], m = mel[pos % 32]
      const off = Math.random() < mood.wrong * 0.16 ? 1 : 0, drift = 1 - mood.wrong * 0.03
      if (m !== '.') note(mtof(deg(+m) + 12 + off) * drift, nextT, sp * 1.8, wave, wave === 'sine' || wave === 'triangle' ? 0.3 : 0.1, musicBus)
      if (pos % 4 === 0) note(mtof(deg(bar) - 12) * drift, nextT, sp * 3.4, 'triangle', 0.4, musicBus)
      if (pos % 4 === 2) for (const k of [0, 2, 4]) note(mtof(deg(bar + k)) * drift, nextT, sp * 1.4, 'sine', 0.1, musicBus)
      if (T[1] > 90) { if (pos % 4 === 0) note(110, nextT, 0.12, 'sine', 0.5, musicBus, 45); noise(nextT, 0.04, pos % 2 ? 0.05 : 0.09, 7000, 'highpass', musicBus) }
    }
    nextT += sp; pos++
  }
}
const V = { freddy: [0.55, 0.92], bonnie: [1.05, 1.15], chica: [1.6, 1.1], foxy: [0.35, 0.95], polly: [1.8, 1.25], marionette: [1.25, 0.72], bb: [2, 1.2], fredbear: [0.45, 0.8], springbonnie: [0.85, 1.05], scorchtrap: [0.05, 0.6], supervisor: [0.95, 1.05] }
export function speak(who, text) {
  if (!S.set.voice) return
  const v = V[who]; if (!v) return
  try {
    const sy = window.speechSynthesis; if (!sy) return; sy.cancel()
    const u = new SpeechSynthesisUtterance(text.replace(/…/g, ', ')); u.pitch = v[0]; u.rate = v[1]; u.volume = S.set.sfx
    const en = sy.getVoices().filter((x) => x.lang.startsWith('en')); if (en.length) u.voice = en[Object.keys(V).indexOf(who) % en.length]
    sy.speak(u)
  } catch { /* no voices here: the subtitles still show */ }
}
export function hush() { try { window.speechSynthesis?.cancel() } catch { /* ignore */ } }
