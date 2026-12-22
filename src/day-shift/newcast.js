// Preview page for the original characters: tap a name, drag to spin.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { NEWCAST } from './originals.js'
const $ = (i) => document.getElementById(i), gl = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true }), S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 20)
gl.setPixelRatio(Math.min(2, devicePixelRatio)); gl.shadowMap.enabled = true; gl.toneMapping = THREE.ACESFilmicToneMapping
S.background = new THREE.Color(0x231c3d); S.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture; S.environmentIntensity = 0.55
const sun = new THREE.DirectionalLight(0xfff0d8, 2.4); sun.position.set(1.6, 3, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = 0.02; Object.assign(sun.shadow.camera, { left: -1.2, right: 1.2, top: 1.6, bottom: -0.6 }); S.add(sun)
const rim = new THREE.DirectionalLight(0x8f7bff, 1.8); rim.position.set(-2, 2, -2); S.add(rim)
const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 0.1, 64), new THREE.MeshStandardMaterial({ color: 0x463a72, roughness: 0.6 })); stand.position.y = -0.05; stand.receiveShadow = true; S.add(stand)
const made = [], turn = new THREE.Group(); S.add(turn); let cur, spin = 0.35, drag = null
function show(i) { made[i] ||= NEWCAST[i][2](); turn.clear(); turn.add(made[i].root); cur = made[i]; $('n').textContent = NEWCAST[i][0]; $('r').textContent = NEWCAST[i][1]; [...$('b').children].forEach((e, j) => e.setAttribute('aria-pressed', i === j)) }
NEWCAST.forEach(([n], i) => { const e = document.createElement('button'); e.textContent = n; e.onclick = () => show(i); $('b').append(e) })
function size() { const w = innerWidth, h = innerHeight; gl.setSize(w, h, false); cam.aspect = w / h; const d = Math.max(3.9, 3 / cam.aspect); cam.position.set(0, 1.05, d); cam.lookAt(0, 0.64, 0); cam.updateProjectionMatrix() }
$('c').onpointerdown = (e) => { drag = e.clientX; $('c').setPointerCapture(e.pointerId) }; $('c').onpointermove = (e) => { if (drag !== null) { spin += (e.clientX - drag) * 0.01; drag = e.clientX } }; $('c').onpointerup = $('c').onpointercancel = () => { drag = null }
addEventListener('resize', size); size(); show(0)
const draw = (t) => { turn.rotation.y = spin; cur.tick(t); gl.render(S, cam) }
if (location.hash === '#test') window.NC = { show, shot(i, a) { show(i); spin = a; draw(1) } }
else gl.setAnimationLoop((ms) => draw(ms / 1000))
