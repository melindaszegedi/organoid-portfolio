// Organoid portfolio — game engine. Content lives in data.js.
import { PROFILE, LINEAGES, MOLECULES, ZONES, PROJECTS, REFERENCES, SCIENCE } from './data.js?v=3';

{
// ───────────────────────── utilities
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rng = mulberry(20261209);
const R = (a, b) => a + rng() * (b - a);
const angLerp = (a, b, t) => { let d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; return a + d * t; };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;

const WORLD_R = 90;
const ORDER = Object.keys(LINEAGES);
const IPSC = { name: 'Induced pluripotent stem cell', short: 'iPSC', color: '#46ff8f', markers: ['OCT4', 'SOX2', 'NANOG'] };
const SHORT = { neuron: 'Neuron', astrocyte: 'Astrocyte', endothelial: 'Brain endothelial', cardio: 'Cardiomyocyte', chondro: 'Chondrocyte', hsc: 'Blood stem cell', entero: 'Enterocyte' };
const MOLMAIN = MOLECULES.map((m) => Object.entries(m.fx).sort((a, b) => b[1] - a[1])[0][0]);

// project positions on the ring
{
  let i = 0;
  for (const p of PROJECTS) {
    if (p.pos) { p.x = p.pos[0]; p.z = p.pos[1]; }
    else { const r = i++ % 2 ? 62 : 52; const a = (p.angle * Math.PI) / 180; p.x = r * Math.sin(a); p.z = -r * Math.cos(a); }
    p.color = p.zone === 'home' ? '#ff4fb8' : ZONES[p.zone].color;
    p.zoneName = p.zone === 'home' ? 'About me' : ZONES[p.zone].name;
  }
}
const zonePos = (k) => { const a = (ZONES[k].angle * Math.PI) / 180; return { x: 36 * Math.sin(a), z: -36 * Math.cos(a) }; };

// persistence (one viewer's browser only)
const KEY = 'ms-organoid-v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { saved = {}; }
const visited = new Set(saved.visited || []);
const found = new Set(saved.found || []);
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ visited: [...visited], found: [...found] })); } catch {} };

// ───────────────────────── sound
// Procedural sci-fi soundtrack: arpeggiated synth through a filter sweep and echo, sub bass,
// soft kick and ticks, a slow pad, and random "instrument" blips. A minor, 104 BPM.
const Sound = {
  ctx: null, out: null, sfx: null, music: null, on: true, step: 0, next: 0, bar: 0,
  BPM: 104,
  CHORDS: [
    { root: 33, arp: [57, 60, 64, 67, 71] }, // Am9
    { root: 29, arp: [53, 57, 60, 64, 69] }, // Fmaj7
    { root: 36, arp: [55, 60, 64, 67, 72] }, // C
    { root: 31, arp: [55, 59, 62, 67, 74] }, // G
  ],
  PATTERN: [0, 2, 1, 3, 2, 4, 3, 1, 0, 2, 4, 3, 1, 3, 2, 4],
  init() {
    if (this.ctx) return;
    try {
      const C = window.AudioContext || window.webkitAudioContext, c = (this.ctx = new C());
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3.5; comp.connect(c.destination);
      this.out = c.createGain(); this.out.gain.value = this.on ? 0.75 : 0; this.out.connect(comp);
      this.sfx = c.createGain(); this.sfx.gain.value = 0.75; this.sfx.connect(this.out);
      this.music = c.createGain(); this.music.gain.value = 0.0001; this.music.connect(this.out);
      this.music.gain.setTargetAtTime(0.8, c.currentTime + 0.3, 2.2);
      // echo (dotted eighth) with a darkening feedback loop
      this.echo = c.createDelay(1.5); this.echo.delayTime.value = (60 / this.BPM) * 0.75;
      const fb = c.createGain(), dl = c.createBiquadFilter(), wet = c.createGain();
      fb.gain.value = 0.4; dl.type = 'lowpass'; dl.frequency.value = 2400; wet.gain.value = 0.4;
      this.echo.connect(dl); dl.connect(fb); fb.connect(this.echo); dl.connect(wet); wet.connect(this.music);
      // arpeggio filter, slowly sweeping
      this.arpF = c.createBiquadFilter(); this.arpF.type = 'lowpass'; this.arpF.Q.value = 8; this.arpF.frequency.value = 1300;
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.05; lg.gain.value = 950; lfo.connect(lg); lg.connect(this.arpF.frequency); lfo.start();
      this.arpF.connect(this.music); this.arpF.connect(this.echo);
      // pad bus
      this.padF = c.createBiquadFilter(); this.padF.type = 'lowpass'; this.padF.frequency.value = 650; this.padF.connect(this.music);
      // noise for ticks
      const nb = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate), d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noise = nb;
      this.next = c.currentTime + 0.25;
      setInterval(() => this.schedule(), 25);
      document.addEventListener('visibilitychange', () => { if (!this.ctx) return; if (document.hidden) this.ctx.suspend(); else if (this.on) this.ctx.resume(); });
    } catch { this.ctx = null; }
  },
  hz: (m) => 440 * 2 ** ((m - 69) / 12),
  env(t, a, peak, dec, dest) { const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); g.connect(dest); return g; },
  osc(type, f, t, dur, dest, detune = 0) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune; o.connect(dest); o.start(t); o.stop(t + dur + 0.05); return o; },
  schedule() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const sd = 60 / this.BPM / 4;
    if (this.next < this.ctx.currentTime - 0.2) this.next = this.ctx.currentTime + 0.05;
    while (this.next < this.ctx.currentTime + 0.15) { this.play(this.step % 16, this.next, sd); this.next += sd; this.step++; if (this.step % 16 === 0) this.bar++; }
  },
  play(s, t, sd) {
    const ch = this.CHORDS[this.bar % 4], lift = this.bar % 8 >= 4;
    // arpeggio
    const n = ch.arp[this.PATTERN[s]] + (lift && s >= 8 ? 12 : 0), acc = s % 4 === 0 ? 1 : 0.6;
    const ga = this.env(t, 0.004, 0.09 * acc, 0.2, this.arpF);
    this.osc('sawtooth', this.hz(n), t, 0.25, ga); this.osc('square', this.hz(n), t, 0.25, ga, 7);
    // sub bass (syncopated)
    if (s === 0 || s === 6 || s === 8 || s === 14) { const gb = this.env(t, 0.006, 0.2, sd * 2.6, this.music); this.osc('sine', this.hz(ch.root + 12), t, sd * 3, gb); this.osc('triangle', this.hz(ch.root + 12), t, sd * 3, gb, -5); }
    // soft kick
    if (s === 0 || s === 8) { const gk = this.env(t, 0.003, 0.32, 0.28, this.music), o = this.osc('sine', 120, t, 0.32, gk); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); }
    // ticks
    if (s % 2 === 1 && (s % 4 === 2 || Math.random() < 0.55)) {
      const src = this.ctx.createBufferSource(), hp = this.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7500;
      src.buffer = this.noise; src.connect(hp); hp.connect(this.env(t, 0.002, s % 4 === 3 ? 0.035 : 0.018, 0.03, this.music)); src.start(t); src.stop(t + 0.06);
    }
    // pad on each bar
    if (s === 0) {
      const dur = sd * 16, g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.022, t + 1.2); g.gain.setValueAtTime(0.022, t + dur - 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.4); g.connect(this.padF);
      ch.arp.slice(0, 3).forEach((m, i) => { this.osc('sawtooth', this.hz(m - 12), t, dur + 0.5, g, -9 + i * 6); this.osc('sawtooth', this.hz(m - 12), t, dur + 0.5, g, 8 - i * 5); });
    }
    // instrument blips and an occasional sonar ping
    if (Math.random() < 0.07) {
      const p = this.ctx.createStereoPanner(); p.pan.value = Math.random() * 1.6 - 0.8; p.connect(this.music); p.connect(this.echo);
      this.osc('sine', this.hz([81, 84, 86, 88, 91, 93][Math.floor(Math.random() * 6)]), t, 0.08, this.env(t, 0.003, 0.035, 0.06, p));
    }
    if (s === 0 && this.bar % 4 === 2) this.osc('sine', 1318.5, t + sd * 2, 1.4, this.env(t + sd * 2, 0.005, 0.05, 1.3, this.echo));
  },
  tone(f, d = 0.25, type = 'sine', v = 0.16, when = 0, slide = 0) {
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime + when, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + d + 0.05);
  },
  set(on) {
    this.on = on; if (!this.ctx) return;
    this.out.gain.setTargetAtTime(on ? 0.75 : 0, this.ctx.currentTime, 0.08);
    if (on) this.ctx.resume(); else setTimeout(() => { if (!this.on) this.ctx.suspend(); }, 400);
  },
};
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7];

// ───────────────────────── HUD: toasts, fate panel, card, list, help
const toastsEl = $('#toasts');
function toast(html, { color = null, big = false, ms = 3400 } = {}) {
  const el = document.createElement('div');
  el.className = 'toast glass' + (big ? ' big' : '');
  if (color) el.style.setProperty('--c', color);
  el.innerHTML = html;
  toastsEl.append(el);
  while (toastsEl.children.length > 3) toastsEl.firstElementChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 500); }, ms);
}

const fate = { scores: Object.fromEntries(ORDER.map((k) => [k, 0])), current: 'ipsc' };
const barsEl = $('#bars');
barsEl.innerHTML = ORDER.map((k) => `<div class="bar" id="bar-${k}" style="--c:${LINEAGES[k].color}"><span>${esc(LINEAGES[k].name.replace('Hematopoietic stem cell', 'Blood stem cell').replace('Brain endothelial cell', 'Endothelial'))}</span><div class="tr"><div class="fl"></div></div><span class="n">0</span></div>`).join('');
const atlasEl = $('#atlas');
atlasEl.insertAdjacentHTML('beforeend', ORDER.map((k) => `<span class="dot" id="dot-${k}" style="--c:${LINEAGES[k].color}" title="${esc(LINEAGES[k].name)}"></span>`).join(''));
let cueOverride = null, cueUntil = 0;

function renderFate() {
  const cur = fate.current, L = cur === 'ipsc' ? IPSC : LINEAGES[cur];
  $('#fname').textContent = innerWidth <= 600 ? (cur === 'ipsc' ? 'iPSC' : SHORT[cur]) : L.name;
  $('#fmark').innerHTML = L.markers.map((m) => `<span class="chip" style="--c:${L.color}">${esc(m)}</span>`).join('');
  $('#fate').style.setProperty('--fc', L.color);
  for (const k of ORDER) {
    const el = $('#bar-' + k), v = cur === k ? 100 : fate.scores[k];
    el.querySelector('.fl').style.width = v + '%';
    el.querySelector('.n').textContent = Math.round(v);
    el.classList.toggle('on', cur === k || (cur === 'ipsc' && v > 0));
    el.classList.toggle('dim', cur !== 'ipsc' && cur !== k);
    $('#dot-' + k).classList.toggle('got', found.has(k));
  }
  renderCue();
  $('#pv').textContent = visited.size; $('#pt').textContent = PROJECTS.length; $('#pf').textContent = found.size;
}
function renderCue() {
  const el = $('#cue');
  if (cueOverride && performance.now() < cueUntil) { el.innerHTML = cueOverride; return; }
  if (fate.current !== 'ipsc') { el.textContent = LINEAGES[fate.current].fact; return; }
  const top = ORDER.reduce((a, k) => (fate.scores[k] > fate.scores[a] ? k : a), ORDER[0]);
  if (fate.scores[top] <= 0) el.textContent = 'Collect molecules, sprint, or click your cell to choose a fate.';
  else el.innerHTML = `Heading toward <b>${esc(LINEAGES[top].name)}</b>. More: ${esc(LINEAGES[top].cue)}.`;
}
function cue(html, ms = 1800) { cueOverride = html; cueUntil = performance.now() + ms; renderCue(); }

const card = $('#card');
let cardFor = null, dismissed = null;
function tagsHTML(t) { return t && t.length ? `<div class="tags">${t.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''; }
function linksHTML(list) {
  return `<div class="links">${list.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>${l.text ? `<span>${esc(l.text)}</span>` : ''}`).join('')}</div>`;
}
function cardHTML(p) {
  const top = `<div class="ctop"><i></i>${esc(p.zoneName)}${p.status ? `<span class="st">${esc(p.status)}</span>` : ''}<button class="x" data-x aria-label="Close">×</button></div>`;
  if (p.id === 'about') {
    return top + `<h2>${esc(p.title)}</h2><p class="meta">${esc(PROFILE.name)} · ${esc(PROFILE.tagline)}</p>` +
      PROFILE.about.map((t) => `<p class="sum">${esc(t)}</p>`).join('') + tagsHTML(PROFILE.interests) +
      `<p class="meta" style="margin-top:12px">${esc(PROFILE.languages)}</p>` + linksHTML(PROFILE.links);
  }
  const meta = [p.org, p.role, p.when].filter(Boolean).map(esc).join(' · ');
  let h = top + `<h2>${esc(p.title)}</h2>${meta ? `<p class="meta">${meta}</p>` : ''}<p class="sum">${esc(p.summary)}</p>`;
  if (p.points.length) h += `<ul class="pts">${p.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  h += tagsHTML(p.tags);
  if (p.cell) { const L = LINEAGES[p.cell]; h += `<p class="ccell" style="--lc:${L.color}">Linked cell type: <b>${esc(L.name)}</b>. Get there with ${esc(L.cue)}.</p>`; }
  if (p.links?.length) h += linksHTML(p.links);
  if (p.contact) h += linksHTML(PROFILE.links);
  return h;
}
function openCard(p) {
  if (cardFor === p) return;
  cardFor = p;
  card.style.setProperty('--c', p.color);
  card.innerHTML = cardHTML(p);
  card.classList.add('open');
  card.scrollTop = 0;
  if (!visited.has(p.id)) {
    visited.add(p.id); persist(); renderFate();
    stations.find((s) => s.p === p)?.label.classList.add('seen');
    Sound.tone(PENTA[3], 0.35, 'triangle', 0.1); Sound.tone(PENTA[5], 0.4, 'triangle', 0.08, 0.08);
    if (visited.size === PROJECTS.length) setTimeout(() => toast(`<h3>Whole organoid explored</h3>You found all ${PROJECTS.length} landmarks. Thank you for swimming by.`, { color: '#ff4fb8', big: true, ms: 6000 }), 600);
  }
}
function closeCard() { if (!cardFor) return; card.classList.remove('open'); cardFor = null; }
card.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) { dismissed = cardFor; closeCard(); } });

// list overlay
function buildList() {
  const about = PROJECTS.find((p) => p.id === 'about');
  let h = `<div class="about" style="--c:#ff4fb8"><div><p>${PROFILE.about.map(esc).join('</p><p>')}</p>${tagsHTML(PROFILE.interests)}<p class="meta" style="margin-top:10px">${esc(PROFILE.languages)}</p></div><div>${linksHTML(PROFILE.links)}<button class="go" style="--c:#ff4fb8;margin-top:10px" data-go="${about.id}">Swim there</button></div></div>`;
  for (const [zk, z] of Object.entries(ZONES)) {
    const items = PROJECTS.filter((p) => p.zone === zk);
    h += `<section class="zone" style="--c:${z.color}"><h3><i></i>${esc(z.name)}</h3><div class="grid">` + items.map((p) => {
      const meta = [p.org, p.role, p.when].filter(Boolean).map(esc).join(' · ');
      return `<article class="pc" style="--c:${p.color}"><h4>${esc(p.title)}</h4>${meta ? `<p class="meta">${meta}</p>` : ''}<p class="s">${esc(p.summary)}</p>${p.points.length ? `<ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${tagsHTML(p.tags)}${p.links?.length ? linksHTML(p.links) : ''}${p.contact ? linksHTML(PROFILE.links) : ''}<button class="go" data-go="${p.id}">Swim there</button></article>`;
    }).join('') + `</div></section>`;
  }
  $('#lbody').innerHTML = h;
  $('#htab').innerHTML = ORDER.map((k) => { const L = LINEAGES[k]; return `<tr style="--c:${L.color}"><td>${esc(L.name)}</td><td>${esc(L.cue)}</td></tr>`; }).join('');
  $('#rbody').innerHTML = SCIENCE.map((sec) => {
    const L = LINEAGES[sec.key], name = sec.name || (L && L.name), color = sec.color || (L && L.color) || '#ffffff';
    const refs = sec.refs.map((id) => {
      const r = REFERENCES[id]; if (!r) return '';
      const url = r.url || `https://doi.org/${r.doi}`, label = r.doi ? `doi:${r.doi}` : 'PubMed';
      return `<li>${esc(r.authors)} (${r.year}). <em>${esc(r.title)}</em>. ${esc(r.journal)}. <a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a></li>`;
    }).join('');
    return `<section class="sci" style="--c:${color}"><h3><i></i>${esc(name)}</h3><p class="use"><b>In the game:</b> ${esc(sec.inGame)}</p><p class="why">${esc(sec.why)}</p><ol>${refs}</ol></section>`;
  }).join('');
}
buildList();
const overlays = { list: $('#list'), help: $('#help'), refs: $('#refs'), intro: $('#intro') };
let lastFocus = null;
function showOverlay(name, on = true) {
  const el = overlays[name];
  if (on) { lastFocus = document.activeElement; el.classList.add('show'); el.querySelector('.x, .cta')?.focus(); }
  else { el.classList.remove('show'); (lastFocus && lastFocus !== document.body ? lastFocus : $('#scene')).focus?.(); }
}
const anyOverlay = () => Object.values(overlays).some((o) => o.classList.contains('show'));
for (const o of Object.values(overlays)) o.addEventListener('click', (e) => {
  if (e.target === o && o.id !== 'intro') showOverlay(o.id, false);
  if (e.target.closest('[data-close]')) showOverlay(o.id, false);
  const op = e.target.closest('[data-open]');
  if (op) { showOverlay(o.id, false); showOverlay(op.dataset.open); return; }
  const go = e.target.closest('[data-go]');
  if (go) { showOverlay(o.id, false); if (!started) startGame(); swimTo(PROJECTS.find((p) => p.id === go.dataset.go)); }
});
$('#bList').onclick = () => showOverlay('list');
$('#bHelp').onclick = () => showOverlay('help');
$('#bRefs').onclick = () => showOverlay('refs');
$('#fToggle').onclick = () => { const f = $('#fate'); const open = f.classList.toggle('open'); $('#fToggle').setAttribute('aria-expanded', open); $('#fToggle').textContent = open ? '▾' : '▴'; };

// ───────────────────────── 3D engine (three.js from the CDN; the list above works without it)
function fail(msg) {
  $('#start').textContent = msg;
  $('#loadmsg').textContent = 'Everything is in the list instead.';
  $('#skip').textContent = 'Show the list';
  $('#skip').onclick = () => { showOverlay('intro', false); showOverlay('list'); };
}
let THREE, EffectComposer, RenderPass, UnrealBloomPass, OutputPass;
try {
  const mods = await Promise.all([import('three'), import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'), import('three/addons/postprocessing/UnrealBloomPass.js'), import('three/addons/postprocessing/OutputPass.js')]);
  THREE = mods[0]; ({ EffectComposer } = mods[1]); ({ RenderPass } = mods[2]); ({ UnrealBloomPass } = mods[3]); ({ OutputPass } = mods[4]);
} catch (e) { fail('The 3D engine could not load'); throw e; }

// ───────────────────────── renderer & scene
const canvas = $('#scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
} catch (e) { fail('3D is not available in this browser'); throw e; }
let gfxHigh = !coarse;
const maxPR = () => Math.min(devicePixelRatio || 1, gfxHigh ? 1.75 : 1.25);
renderer.setPixelRatio(maxPR());
renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(0x020309, 1);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.5, 600);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.7, 0.42, 0.16);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const TIME = { value: 0 };
const PROJ = { value: 1 };
function updateProj() { PROJ.value = (renderer.domElement.height * 0.5) / Math.tan((camera.fov * Math.PI) / 360); }
updateProj();

// ───────────────────────── shaders
const NOISE = /* glsl */`
float hash3(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vnoise(vec3 x){vec3 i=floor(x);vec3 f=fract(x);f=f*f*(3.0-2.0*f);
return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const GLOW_VERT = /* glsl */`
uniform float uTime; uniform float uWob; uniform float uStretch;
varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying vec3 vL;
${NOISE}
void main(){
  float seed = 0.0;
  #ifdef USE_INSTANCING
    seed = float(gl_InstanceID) * 7.31;
  #endif
  vec3 p = position;
  if (uWob > 0.0) { float n = vnoise(p * 1.7 + vec3(uTime * 0.55 + seed)) - 0.5; p += normal * n * uWob; }
  #ifdef PLAYER
    p.x *= 1.0 + uStretch * smoothstep(-0.1, 1.0, position.x) * 0.32;
  #endif
  vec4 wp = vec4(p, 1.0); vec3 nn = normal;
  #ifdef USE_INSTANCING
    wp = instanceMatrix * wp; nn = mat3(instanceMatrix) * nn;
  #endif
  vec4 mv = modelViewMatrix * wp;
  vN = normalize(normalMatrix * nn); vV = normalize(-mv.xyz);
  vCol = vec3(1.0);
  #ifdef USE_INSTANCING_COLOR
    vCol = instanceColor;
  #endif
  vL = position + seed;
  gl_Position = projectionMatrix * mv;
}`;
const GLOW_FRAG = /* glsl */`
uniform vec3 uColor; uniform float uFill; uniform float uRim; uniform float uPow; uniform float uOpacity; uniform float uFlash; uniform float uStripes;
varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying vec3 vL;
void main(){
  float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
  float rim = pow(f, uPow);
  float st = uStripes > 0.0 ? smoothstep(0.55, 1.0, 0.5 + 0.5 * sin(vL.x * 22.0)) * uStripes : 0.0;
  vec3 c = uColor * vCol * (uFill + rim * uRim + st * 0.7 * (0.25 + rim) + uFlash);
  gl_FragColor = vec4(c * uOpacity, 1.0);
}`;
const NUC_FRAG = /* glsl */`
uniform vec3 uColor; uniform vec3 uMarker; uniform float uFill; uniform float uRim; uniform float uPow; uniform float uOpacity; uniform float uFlash; uniform float uMarkerMix; uniform float uTime;
varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying vec3 vL;
${NOISE}
void main(){
  float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
  float rim = pow(f, uPow);
  float n = vnoise(vL * 4.5 + uTime * 0.05), n2 = vnoise(vL * 10.0 - uTime * 0.03);
  float chrom = 0.3 + 0.7 * smoothstep(0.25, 0.85, n * 0.65 + n2 * 0.35);
  vec3 base = mix(uColor * vCol, uMarker, uMarkerMix * smoothstep(0.35, 0.75, n2));
  vec3 c = base * (uFill * chrom + rim * uRim * (0.5 + 0.5 * chrom) + uFlash);
  gl_FragColor = vec4(c * uOpacity, 1.0);
}`;
function glowMat(o = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(o.color || '#ffffff') }, uFill: { value: o.fill ?? 0.08 }, uRim: { value: o.rim ?? 1.2 }, uPow: { value: o.pow ?? 2.2 },
      uOpacity: { value: o.opacity ?? 1 }, uTime: TIME, uWob: { value: o.wob ?? 0 }, uFlash: { value: 0 }, uStripes: { value: 0 }, uStretch: { value: 0 },
      uMarker: { value: new THREE.Color(o.marker || o.color || '#ffffff') }, uMarkerMix: { value: 0 },
    },
    vertexShader: GLOW_VERT, fragmentShader: o.nucleus ? NUC_FRAG : GLOW_FRAG,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: o.side ?? THREE.FrontSide,
  });
  if (o.player) m.defines = { PLAYER: '' };
  return m;
}
const PTS_VERT = /* glsl */`
attribute vec3 aCol; attribute float aSize; attribute float aPh; uniform float uTime; uniform float uProj; uniform float uDrift;
varying vec3 vC;
void main(){
  vec3 p = position;
  if (uDrift > 0.0) { p.x += sin(uTime * 0.3 + aPh) * uDrift; p.y += sin(uTime * 0.5 + aPh * 1.7) * uDrift * 0.5; p.z += cos(uTime * 0.27 + aPh * 0.7) * uDrift; }
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = max(1.0, aSize * uProj / -mv.z);
  vC = aCol; gl_Position = projectionMatrix * mv;
}`;
const PTS_FRAG = /* glsl */`
varying vec3 vC;
void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(vC * a * a * 1.6, 1.0); }`;
function makePoints(n, { drift = 0 } = {}) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n).fill(0.4), ph = new Float32Array(n);
  for (let i = 0; i < n; i++) ph[i] = Math.random() * 100;
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  const mat = new THREE.ShaderMaterial({ uniforms: { uTime: TIME, uProj: PROJ, uDrift: { value: drift } }, vertexShader: PTS_VERT, fragmentShader: PTS_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false;
  return { pts, pos, col, size, geo, dirty() { geo.attributes.position.needsUpdate = true; geo.attributes.aCol.needsUpdate = true; geo.attributes.aSize.needsUpdate = true; } };
}
const addMat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const lineMat = (c, o = 1) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function box(w, h, d, color, fill = 0.05, edge = 0.9) {
  const g = new THREE.Group(), geo = new THREE.BoxGeometry(w, h, d);
  g.add(new THREE.Mesh(geo, addMat(color, fill)));
  g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), lineMat(color, edge)));
  return g;
}
const poly = (pts, color, o = 1) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat(color, o));
function segs(flat, color, o = 1) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(flat, 3)); return new THREE.LineSegments(g, lineMat(color, o)); }
const sphere = (r, color, o = {}) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, o.detail ?? 4), glowMat({ color, ...o })); return m; };
function cellBlob(r, color, nucColor = '#4d7bff') {
  const g = new THREE.Group();
  g.add(sphere(r, color, { fill: 0.08, rim: 1.3, wob: 0.12 }));
  g.add(sphere(r * 0.48, nucColor, { nucleus: true, fill: 0.6, rim: 0.7, pow: 1.5, detail: 3 }));
  return g;
}

// ───────────────────────── floor, ECM, haze
const floor = new THREE.Mesh(new THREE.CircleGeometry(WORLD_R + 60, 96), new THREE.ShaderMaterial({
  uniforms: { uTime: TIME, uR: { value: WORLD_R } },
  vertexShader: `varying vec2 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform float uTime; uniform float uR; varying vec2 vP; ${NOISE}
  float fbm(vec3 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*vnoise(p); p*=2.03; a*=0.5; } return s; }
  void main(){
    float r = length(vP);
    float inside = 1.0 - smoothstep(uR - 2.0, uR + 7.0, r);
    float n = fbm(vec3(vP * 0.045, uTime * 0.02));
    float m = fbm(vec3(vP * 0.11 + 7.0, uTime * 0.03));
    float blobs = smoothstep(0.6, 0.88, fbm(vec3(vP * 0.17, 3.0)));
    vec3 col = vec3(0.003,0.004,0.012) + (vec3(0.008,0.014,0.045) * n * 1.4 + vec3(0.018,0.003,0.024) * smoothstep(0.5,0.85,m) + vec3(0.0,0.02,0.055) * blobs) * inside;
    float ring = exp(-pow((r - uR) / 1.3, 2.0));
    col += vec3(0.5,0.22,1.0) * ring * 0.42 * (0.75 + 0.25 * sin(atan(vP.y, vP.x) * 40.0 + uTime));
    col *= mix(0.3, 1.0, inside);
    gl_FragColor = vec4(col, 1.0);
  }`,
}));
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

const fibers = (() => {
  const pos = [], col = [];
  for (let i = 0; i < 300; i++) {
    let x, z; do { x = R(-WORLD_R, WORLD_R); z = R(-WORLD_R, WORLD_R); } while (x * x + z * z > (WORLD_R - 3) ** 2);
    let a = R(0, TAU); const n = Math.floor(R(8, 26)), y = R(0.05, 0.6);
    const c = new THREE.Color(rng() < 0.65 ? '#c23aa0' : '#2b86e0').multiplyScalar(R(0.18, 0.5));
    for (let s = 0; s < n; s++) {
      const nx = x + Math.cos(a) * 1.3, nz = z + Math.sin(a) * 1.3;
      if (nx * nx + nz * nz > (WORLD_R - 2) ** 2) break;
      pos.push(x, y, z, nx, y, nz); col.push(c.r, c.g, c.b, c.r, c.g, c.b); x = nx; z = nz; a += R(-0.32, 0.32);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(l); return l;
})();

const haze = (() => {
  const n = coarse ? 1400 : 2600, P = makePoints(n, { drift: 0.9 });
  const pal = ['#46ff8f', '#ff5ce1', '#58b8ff', '#ffe14f', '#ff8f3d', '#ab8cff'].map((c) => new THREE.Color(c));
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(rng()) * (WORLD_R - 2), a = R(0, TAU);
    P.pos.set([r * Math.cos(a), R(0.4, 7), r * Math.sin(a)], i * 3);
    const c = pal[Math.floor(rng() * pal.length)], k = R(0.08, 0.3);
    P.col.set([c.r * k, c.g * k, c.b * k], i * 3); P.size[i] = R(0.12, 0.32);
  }
  P.dirty(); scene.add(P.pts); return P;
})();

// floor lettering (zone names, subtitle)
function floorText(text, x, z, { size = 3, color = '#ffffff', opacity = 0.5, weight = 400, font = 'Audiowide' } = {}) {
  const c = document.createElement('canvas'), ctx = c.getContext('2d'), fs = 120;
  ctx.font = `${weight} ${fs}px ${font}, Arial, sans-serif`;
  const w = Math.ceil(ctx.measureText(text).width) + 40;
  c.width = w; c.height = 170;
  ctx.font = `${weight} ${fs}px ${font}, Arial, sans-serif`; ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.fillText(text, 20, 90);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry((size * w) / 120, (size * 170) / 120), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.04, z); scene.add(m); return m;
}

// ───────────────────────── neighbour cells (pushable)
const cells = [];
function clearSpot(x, z, r) {
  for (const p of PROJECTS) if (Math.hypot(x - p.x, z - p.z) < (p.zone === 'home' ? 8 : 10) + r) return false;
  if (x > -28 && x < 28 && z > -25 && z < 1) return false;
  if (Math.hypot(x, z - 8) < 7 + r) return false;
  for (const k in ZONES) { const zp = zonePos(k); if (Math.hypot(x - zp.x, z - zp.z) < 10 + r) return false; }
  return true;
}
{
  const centers = Array.from({ length: 34 }, () => { const r = Math.sqrt(rng()) * (WORLD_R - 10), a = R(0, TAU); return [r * Math.cos(a), r * Math.sin(a)]; });
  let tries = 0;
  while (cells.length < (coarse ? 300 : 400) && tries++ < 40000) {
    const r = R(1.15, 2.05); let x, z;
    if (rng() < 0.7) { const c = centers[Math.floor(rng() * centers.length)]; x = c[0] + R(-1, 1) * R(0, 9); z = c[1] + R(-1, 1) * R(0, 9); }
    else { const rr = Math.sqrt(rng()) * (WORLD_R - 6), a = R(0, TAU); x = rr * Math.cos(a); z = rr * Math.sin(a); }
    if (x * x + z * z > (WORLD_R - 5 - r) ** 2 || !clearSpot(x, z, r)) continue;
    if (cells.some((c) => (c.hx - x) ** 2 + (c.hz - z) ** 2 < (c.r + r + 0.5) ** 2)) continue;
    cells.push({ hx: x, hz: z, ox: 0, oz: 0, vx: 0, vz: 0, r, wall: false, ex: 0, rot: R(0, TAU) });
  }
  const rr = WORLD_R - 2, n = Math.floor((TAU * rr) / 3.3);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; cells.push({ hx: rr * Math.cos(a), hz: rr * Math.sin(a), ox: 0, oz: 0, vx: 0, vz: 0, r: 1.6, wall: true, ex: 0, rot: a }); }
}
const shellGeo = new THREE.IcosahedronGeometry(1, 3), nucGeo = new THREE.IcosahedronGeometry(1, 2);
const shells = new THREE.InstancedMesh(shellGeo, glowMat({ fill: 0.018, rim: 0.75, pow: 2.6, wob: 0.14 }), cells.length);
const nuclei = new THREE.InstancedMesh(nucGeo, glowMat({ nucleus: true, fill: 0.3, rim: 0.3, pow: 1.6 }), cells.length);
shells.frustumCulled = nuclei.frustumCulled = false;
const shellCol = [];
{
  const pal = [['#46ff8f', 0.56], ['#ff5ce1', 0.14], ['#2ff5d0', 0.14], ['#ff8f3d', 0.08], ['#ab8cff', 0.08]];
  const wallC = new THREE.Color('#9b6bff');
  cells.forEach((c, i) => {
    let col;
    if (c.wall) col = wallC.clone();
    else { let u = rng(); col = new THREE.Color(pal[pal.length - 1][0]); for (const [h, w] of pal) { if ((u -= w) < 0) { col = new THREE.Color(h); break; } } }
    col.multiplyScalar(R(0.45, 0.85)); shellCol.push(col); shells.setColorAt(i, col);
    nuclei.setColorAt(i, new THREE.Color('#3f6dff').multiplyScalar(R(0.5, 0.9)));
  });
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();
function setCellMatrix(i) {
  const c = cells[i], sq = 1 - Math.min(0.22, Math.hypot(c.ox, c.oz) * 0.08);
  _q.setFromEuler(_e.set(0, c.rot, 0));
  _p.set(c.hx + c.ox, c.r * 0.72, c.hz + c.oz); _s.set(c.r * sq, c.r * 0.72, c.r * (2 - sq));
  shells.setMatrixAt(i, _m.compose(_p, _q, _s));
  _p.x += c.r * 0.08; _s.set(c.r * 0.46, c.r * 0.36, c.r * 0.42);
  nuclei.setMatrixAt(i, _m.compose(_p, _q, _s));
}
cells.forEach((_, i) => setCellMatrix(i));
scene.add(shells, nuclei);

// ───────────────────────── molecules
const MOLN = 66;
const mols = [];
const atomLocal = [[0, 0, 0, 0.34], [0.62, 0.08, 0, 0.21], [-0.31, 0.08, 0.54, 0.21], [-0.31, 0.08, -0.54, 0.21], [0, 0.64, 0, 0.19]].map(([x, y, z, r]) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V(r, r, r)));
const bondLocal = [[0.62, 0.08, 0], [-0.31, 0.08, 0.54], [-0.31, 0.08, -0.54], [0, 0.64, 0]].map(([x, y, z]) => { const d = V(x, y, z), len = d.length(); return new THREE.Matrix4().compose(d.clone().multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, len, 1)); });
const atoms = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), glowMat({ fill: 0.28, rim: 0.9, pow: 1.8 }), MOLN * 5);
const bonds = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 6), glowMat({ fill: 0.5, rim: 0.3 }), MOLN * 4);
atoms.frustumCulled = bonds.frustumCulled = false;
const molGlow = makePoints(MOLN);
scene.add(atoms, bonds, molGlow.pts);
function molSpot(near) {
  for (let k = 0; k < 60; k++) {
    let x, z;
    if (near) { const a = R(0, TAU), r = R(9, 20); x = Math.cos(a) * r; z = 8 + Math.sin(a) * r; }
    else { const r = Math.sqrt(rng()) * (WORLD_R - 8), a = R(0, TAU); x = r * Math.cos(a); z = r * Math.sin(a); }
    if (PROJECTS.some((p) => Math.hypot(x - p.x, z - p.z) < 8)) continue;
    if (near && x > -26 && x < 26 && z > -22 && z < -2) continue;
    return [x, z];
  }
  return [0, 20];
}
for (let i = 0; i < MOLN; i++) {
  const [x, z] = molSpot(i < 10);
  mols.push({ type: i % MOLECULES.length, x, z, vx: 0, vz: 0, ph: R(0, TAU), s: 1, active: true, wait: 0 });
}
function placeMolInstances() {
  const M = new THREE.Matrix4(), tmp = new THREE.Matrix4();
  mols.forEach((m, i) => {
    const sc = m.active ? m.s : 0;
    _q.setFromEuler(_e.set(Math.sin(m.ph) * 0.4, TIME.value * 0.9 + m.ph, 0.3));
    M.compose(_p.set(m.x, 2.1 + Math.sin(TIME.value * 1.6 + m.ph) * 0.35, m.z), _q, _s.set(sc * 1.25, sc * 1.25, sc * 1.25));
    for (let a = 0; a < 5; a++) atoms.setMatrixAt(i * 5 + a, tmp.multiplyMatrices(M, atomLocal[a]));
    for (let b = 0; b < 4; b++) bonds.setMatrixAt(i * 4 + b, tmp.multiplyMatrices(M, bondLocal[b]));
    molGlow.pos.set([m.x, 2.2 + Math.sin(TIME.value * 1.6 + m.ph) * 0.35, m.z], i * 3);
    molGlow.size[i] = 2.6 * sc;
  });
  atoms.instanceMatrix.needsUpdate = bonds.instanceMatrix.needsUpdate = true;
  molGlow.dirty();
}
function colorMols() {
  mols.forEach((m, i) => {
    const c = new THREE.Color(LINEAGES[MOLMAIN[m.type]].color);
    for (let a = 0; a < 5; a++) atoms.setColorAt(i * 5 + a, a === 0 ? c : _c.copy(c).lerp(new THREE.Color('#ffffff'), 0.2));
    for (let b = 0; b < 4; b++) bonds.setColorAt(i * 4 + b, c);
    molGlow.col.set([c.r * 0.22, c.g * 0.22, c.b * 0.22], i * 3);
  });
  atoms.instanceColor.needsUpdate = bonds.instanceColor.needsUpdate = true;
}
colorMols(); placeMolInstances();

// ───────────────────────── FX particles & ripples
const FXN = 700, fx = makePoints(FXN), fxLife = new Float32Array(FXN), fxMax = new Float32Array(FXN), fxV = new Float32Array(FXN * 3), fxBase = new Float32Array(FXN * 3);
let fxHead = 0;
scene.add(fx.pts);
function emit(x, y, z, color, count = 24, speed = 6, { up = 1, swirl = 0, size = 0.35 } = {}) {
  const c = new THREE.Color(color);
  for (let k = 0; k < count; k++) {
    const i = fxHead; fxHead = (fxHead + 1) % FXN;
    const a = Math.random() * TAU, el = (Math.random() - 0.3) * up, sp = speed * (0.4 + Math.random() * 0.8);
    fx.pos.set([x, y, z], i * 3);
    fxV.set([Math.cos(a) * sp + Math.sin(a) * swirl, el * sp, Math.sin(a) * sp - Math.cos(a) * swirl], i * 3);
    fxBase.set([c.r, c.g, c.b], i * 3); fxMax[i] = fxLife[i] = 0.7 + Math.random() * 0.8; fx.size[i] = size * (0.6 + Math.random());
  }
}
function updateFX(dt) {
  const d = Math.exp(-2.4 * dt);
  for (let i = 0; i < FXN; i++) {
    if (fxLife[i] <= 0) continue;
    fxLife[i] -= dt; const k = Math.max(0, fxLife[i] / fxMax[i]);
    fxV[i * 3] *= d; fxV[i * 3 + 1] = fxV[i * 3 + 1] * d - 2 * dt; fxV[i * 3 + 2] *= d;
    fx.pos[i * 3] += fxV[i * 3] * dt; fx.pos[i * 3 + 1] = Math.max(0.1, fx.pos[i * 3 + 1] + fxV[i * 3 + 1] * dt); fx.pos[i * 3 + 2] += fxV[i * 3 + 2] * dt;
    fx.col[i * 3] = fxBase[i * 3] * k; fx.col[i * 3 + 1] = fxBase[i * 3 + 1] * k; fx.col[i * 3 + 2] = fxBase[i * 3 + 2] * k;
  }
  fx.dirty();
}
const ripples = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), addMat('#ffffff', 0)); m.rotation.x = -Math.PI / 2; m.position.y = 0.06; m.userData.t = 1; scene.add(m); return m; });
let ripHead = 0;
function ripple(x, z, color, size = 6) { const r = ripples[ripHead]; ripHead = (ripHead + 1) % ripples.length; r.position.x = x; r.position.z = z; r.material.color.set(color); r.userData = { t: 0, size }; }
function updateRipples(dt) { for (const r of ripples) { const u = r.userData; if (u.t >= 1) { r.material.opacity = 0; continue; } u.t = Math.min(1, u.t + dt * 1.4); r.scale.setScalar(1 + u.t * u.size); r.material.opacity = (1 - u.t) * 0.8; } }

// ───────────────────────── project landmarks
const W = { cell: '#46ff8f', dapi: '#4d7bff' };
const MODELS = {
  helix(col) {
    const o = new THREE.Group(), h = new THREE.Group(); o.add(h);
    const a = [], b = [], rungs = [];
    for (let i = 0; i <= 120; i++) {
      const u = i / 120, y = 0.8 + u * 7.2, th = u * TAU * 2.4;
      a.push(V(Math.cos(th) * 1.4, y, Math.sin(th) * 1.4)); b.push(V(Math.cos(th + Math.PI) * 1.4, y, Math.sin(th + Math.PI) * 1.4));
      if (i % 5 === 0) rungs.push(a[i].x, y, a[i].z, b[i].x, y, b[i].z);
    }
    h.add(poly(a, '#ff4fb8'), poly(b, '#58b8ff'), segs(rungs, '#ffffff', 0.45));
    const P = makePoints(48); a.concat(b).filter((_, i) => i % 5 === 0).forEach((v, i) => { if (i < 48) { P.pos.set([v.x, v.y, v.z], i * 3); P.col.set(i % 2 ? [1, 0.3, 0.7] : [0.35, 0.6, 1], i * 3); P.size[i] = 0.5; } });
    P.dirty(); h.add(P.pts);
    return { obj: o, core: 2.4, labelY: 9.5, update(t) { h.rotation.y = t * 0.5; } };
  },
  fluidfm(col) {
    const o = new THREE.Group();
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.16, 48), addMat(col, 0.06)); dish.position.y = 0.08; o.add(dish);
    const cell = cellBlob(1.2, W.cell); o.add(cell);
    const holder = box(1.5, 1.3, 1.5, col, 0.06); holder.position.set(-6, 2.6, 0); o.add(holder);
    const piv = new THREE.Group(); piv.position.set(-5.2, 2.38, 0); o.add(piv);
    const beam = box(5.3, 0.2, 0.85, col, 0.1); beam.position.x = 2.65; piv.add(beam);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, 4), glowMat({ color: col, fill: 0.3, rim: 1.1 })); tip.rotation.x = Math.PI; tip.position.set(5.2, -0.42, 0); piv.add(tip);
    piv.add(poly([V(0.1, 0, 0), V(5.2, 0, 0), V(5.2, -0.7, 0)], '#c8f0ff', 1));
    return {
      obj: o, core: 4.2, labelY: 7,
      update(t) {
        const s = (t % 7) / 7; let lift = 0, att = false;
        if (s < 0.3) lift = 0; else if (s < 0.72) { lift = (s - 0.3) / 0.42; att = true; } else lift = Math.max(0, 1 - (s - 0.72) / 0.2);
        piv.rotation.z = lift * 0.33;
        const tipY = 2.38 + Math.sin(lift * 0.33) * 5.2 - 0.75;
        let top = 1.68, bottom = 0.16, wide = 1.2;
        if (att) { if (lift < 0.55) { top = tipY; } else { top = tipY; bottom = tipY - 1.5; } }
        const hgt = Math.max(1.3, top - bottom); wide = 1.2 * Math.sqrt(1.52 / hgt);
        cell.position.y = lerp(cell.position.y, (top + bottom) / 2, att ? 1 : 0.08);
        cell.scale.y = lerp(cell.scale.y, hgt / 2.4, att ? 1 : 0.08); cell.scale.x = cell.scale.z = lerp(cell.scale.x, wide / 1.2, att ? 1 : 0.08);
      },
    };
  },
  plate(col) {
    const o = new THREE.Group(); const pl = box(9.4, 0.5, 6.4, col, 0.05); pl.position.y = 0.3; o.add(pl);
    const P = makePoints(96), ct = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) { const i = r * 12 + c; P.pos.set([-3.85 + c * 0.7, 0.62, -2.45 + r * 0.7], i * 3); P.size[i] = 0.55; ct.push(i % 7 === 3 ? 99 : 2 + ((i * 37) % 47) / 10); }
    o.add(P.pts);
    const curves = ['#46ff8f', '#ffe14f', '#2ff5d0'].map((c, k) => { const pts = []; for (let i = 0; i <= 60; i++) { const x = -4 + (i / 60) * 8; pts.push(V(x, 1.4 + 3 / (1 + Math.exp(-(x - (-1 + k * 1.4)) * 1.7)), -3.7)); } const l = poly(pts, c, 0.9); o.add(l); return l; });
    o.add(poly([V(-4.2, 1.3, -3.7), V(-4.2, 4.8, -3.7)], '#ffffff', 0.3), poly([V(-4.2, 1.3, -3.7), V(4.2, 1.3, -3.7)], '#ffffff', 0.3));
    return { obj: o, core: 5.2, labelY: 7, update(t) { const ph = (t % 9) / 9 * 9; for (let i = 0; i < 96; i++) { const k = 0.08 + 0.92 / (1 + Math.exp(-(ph - ct[i]) * 2.4)); P.col.set([0.15 * k, 1 * k, 0.45 * k], i * 3); } P.dirty(); curves.forEach((l) => l.geometry.setDrawRange(0, Math.floor((ph / 9) * 61))); } };
  },
  hydrogel(col) {
    const o = new THREE.Group(), g = new THREE.Group(); g.position.y = 2.6; o.add(g);
    g.add(box(7, 4.2, 7, col, 0.035, 0.7));
    const nodes = Array.from({ length: 80 }, () => V(R(-3.4, 3.4), R(-2, 2), R(-3.4, 3.4))), f = [];
    nodes.forEach((a) => { nodes.map((b) => [b, a.distanceTo(b)]).sort((x, y) => x[1] - y[1]).slice(1, 4).forEach(([b]) => f.push(a.x, a.y, a.z, b.x, b.y, b.z)); });
    g.add(segs(f, '#7fd0ff', 0.45));
    const P = makePoints(80); nodes.forEach((v, i) => { P.pos.set([v.x, v.y, v.z], i * 3); P.col.set([0.4, 0.8, 1], i * 3); P.size[i] = 0.22; }); P.dirty(); g.add(P.pts);
    [[-1.6, -0.4, -1.2], [1.5, 0.5, 0.9], [0.2, -0.6, 1.9], [-0.9, 0.9, 1.4]].forEach(([x, y, z]) => {
      const c = cellBlob(0.75, '#58b8ff'); c.position.set(x, y, z); g.add(c);
      const halo = sphere(1.15, '#ff7ad9', { fill: 0.02, rim: 0.7, pow: 3, wob: 0.1 }); halo.position.copy(c.position); g.add(halo);
    });
    return { obj: o, core: 4.8, labelY: 8, update(t) { g.rotation.y = t * 0.12; } };
  },
  vessel(col) {
    const o = new THREE.Group(), v = new THREE.Group(); v.position.y = 2.3; o.add(v);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 11, 40, 1, true), glowMat({ color: col, fill: 0.04, rim: 1.1, pow: 2, side: THREE.DoubleSide })); tube.rotation.z = Math.PI / 2; v.add(tube);
    for (let i = -5; i <= 5; i += 1.25) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.035, 6, 40), addMat(col, 0.7)); r.rotation.y = Math.PI / 2; r.position.x = i; v.add(r); }
    [[-3, 0.5], [0.5, 2.4], [3.2, 4.4], [-0.8, 5.5]].forEach(([x, a]) => { const p = sphere(0.42, '#ff5ce1', { fill: 0.15, rim: 1 }); p.scale.set(2.2, 0.6, 0.8); p.position.set(x, Math.cos(a) * 1.75, Math.sin(a) * 1.75); v.add(p); });
    [[-3.4, 2.9, 2.2], [2.2, 3.1, 2.4], [0, 3.2, -2.6]].forEach(([x, y, z]) => {
      const s = sphere(0.5, '#ff8f3d', { fill: 0.25, rim: 1.1 }); s.position.set(x, y, z); v.add(s);
      const f = []; for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU; const e = V(x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.1, z + Math.sin(a * 1.7) * 0.8); f.push(x, y, z, e.x, e.y, e.z); }
      const foot = V(x * 0.9, Math.sign(y) * 1.1, Math.sign(z) * 1.2); f.push(x, y, z, foot.x, foot.y, foot.z); v.add(segs(f, '#ff8f3d', 0.8));
      const ef = sphere(0.18, '#ff8f3d', { fill: 0.6 }); ef.position.copy(foot); v.add(ef);
    });
    const F = makePoints(46), fl = [];
    for (let i = 0; i < 46; i++) { const a = R(0, TAU), r = R(0, 1.2); fl.push([R(-5.4, 5.4), Math.cos(a) * r, Math.sin(a) * r, R(2, 4)]); F.col.set(i % 3 ? [1, 0.25, 0.3] : [1, 0.85, 0.3], i * 3); F.size[i] = 0.35; }
    v.add(F.pts);
    return { obj: o, core: 5.2, labelY: 7.4, update(t, dt) { fl.forEach((p, i) => { p[0] += p[3] * dt; if (p[0] > 5.4) p[0] = -5.4; F.pos.set([p[0], p[1], p[2]], i * 3); }); F.dirty(); } };
  },
  chip(col) {
    const o = new THREE.Group(); const b = box(10.4, 0.4, 5.6, col, 0.05); b.position.y = 0.25; o.add(b);
    [-1.4, 0, 1.4].forEach((z, k) => { const l = box(9.4, 0.3, 0.95, k === 1 ? '#ff5ce1' : col, k === 1 ? 0.12 : 0.04, 0.8); l.position.set(0, 0.62, z); o.add(l); });
    for (let i = 0; i < 14; i++) { const vi = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.75, 4, 8), glowMat({ color: col, fill: 0.2, rim: 1.2 })); vi.position.set(-4.3 + i * 0.66, 1.25, -1.4); o.add(vi); }
    [[-5.1, -1.4], [5.1, -1.4], [-5.1, 1.4], [5.1, 1.4]].forEach(([x, z]) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.9, 16), addMat(col, 0.25)); c.position.set(x, 0.9, z); o.add(c); });
    const F = makePoints(40), fl = [];
    for (let i = 0; i < 40; i++) { fl.push([R(-4.6, 4.6), i % 2 ? -1.4 : 1.4, R(1.5, 3)]); F.col.set(i % 2 ? [0.8, 0.6, 1] : [0.5, 0.9, 1], i * 3); F.size[i] = 0.3; }
    o.add(F.pts);
    return { obj: o, core: 5.2, labelY: 5.5, update(t, dt) { fl.forEach((p, i) => { p[0] += p[2] * dt; if (p[0] > 4.6) p[0] = -4.6; F.pos.set([p[0], 0.75, p[1]], i * 3); }); F.dirty(); } };
  },
  marrow(col) {
    const o = new THREE.Group();
    [[-1.6, 0.8, -0.6, 0.8], [0.4, 0.7, 0.9, 0.65], [1.8, 0.8, -0.8, 0.75], [-0.4, 0.6, -1.9, 0.55], [-2.2, 0.6, 1.5, 0.6], [2.4, 0.55, 1.6, 0.5]].forEach(([x, y, z, r]) => { const c = cellBlob(r, col); c.position.set(x, y, z); o.add(c); });
    for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.17, 8, 24), glowMat({ color: '#ff3d5a', fill: 0.2, rim: 1 })); t.position.set(R(-3, 3), R(0.6, 2.2), R(-2.6, 2.6)); t.rotation.set(R(0, 3), R(0, 3), 0); o.add(t); }
    const layers = [3, 5, 5, 2], nodes = [], edges = [];
    layers.forEach((n, L) => { for (let i = 0; i < n; i++) nodes.push({ L, v: V(-3 + L * 2, 4.2 + (i - (n - 1) / 2) * 0.85, -1.2) }); });
    nodes.forEach((a) => nodes.forEach((b) => { if (b.L === a.L + 1) edges.push([a.v, b.v]); }));
    o.add(segs(edges.flatMap(([a, b]) => [a.x, a.y, a.z, b.x, b.y, b.z]), col, 0.28));
    nodes.forEach((n) => { const s = sphere(0.2, col, { fill: 0.7, rim: 1 }); s.position.copy(n.v); o.add(s); });
    const P = makePoints(12), pul = Array.from({ length: 12 }, () => ({ e: Math.floor(R(0, edges.length)), u: R(0, 1) }));
    for (let i = 0; i < 12; i++) { P.col.set([1, 0.95, 0.5], i * 3); P.size[i] = 0.45; }
    o.add(P.pts);
    return { obj: o, core: 3.8, labelY: 8, update(t, dt) { pul.forEach((p, i) => { p.u += dt * 0.9; if (p.u > 1) { p.u = 0; p.e = Math.floor(Math.random() * edges.length); } const [a, b] = edges[p.e]; P.pos.set([lerp(a.x, b.x, p.u), lerp(a.y, b.y, p.u), lerp(a.z, b.z, p.u)], i * 3); }); P.dirty(); } };
  },
  organoid(col) {
    const o = new THREE.Group();
    for (let i = 0; i < 7; i++) { const s = box(1.2, 1.1, 6, new THREE.Color('#ff5ce1').lerp(new THREE.Color('#2ff5d0'), i / 6), 0.07, 0.35); s.position.set(-3.6 + i * 1.2, 0.6, 0); o.add(s); }
    const geo = new THREE.IcosahedronGeometry(2.2, 24), pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) { _p.fromBufferAttribute(pa, i); const n = Math.sin(_p.x * 2.1 + Math.sin(_p.y * 2.7)) * Math.cos(_p.y * 1.9 + Math.sin(_p.z * 2.3)) * Math.sin(_p.z * 1.6 + _p.x * 1.1); _p.multiplyScalar(1 + 0.12 * n); pa.setXYZ(i, _p.x, _p.y, _p.z); }
    geo.computeVertexNormals();
    const brain = new THREE.Group(); brain.position.y = 3.6; o.add(brain);
    brain.add(new THREE.Mesh(geo, glowMat({ color: '#ff5ce1', fill: 0.05, rim: 1.2, pow: 1.8 })));
    const P = makePoints(60); for (let i = 0; i < 60; i++) { const v = V(R(-1, 1), R(-1, 1), R(-1, 1)).normalize().multiplyScalar(R(0.3, 1.8)); P.pos.set([v.x, v.y, v.z], i * 3); P.col.set(i % 3 ? [1, 0.4, 0.9] : [0.4, 0.6, 1], i * 3); P.size[i] = 0.28; }
    P.dirty(); brain.add(P.pts);
    return { obj: o, core: 4.6, labelY: 8, update(t) { brain.rotation.y = t * 0.25; brain.position.y = 3.6 + Math.sin(t) * 0.2; } };
  },
  bandage(col) {
    const o = new THREE.Group(); const pad = box(7, 0.35, 3.2, '#ffb13d', 0.08); pad.position.y = 0.35; o.add(pad);
    const z = []; for (let i = 0; i <= 12; i++) { z.push(V(-3 + i * 0.5, 0.6, i % 2 ? 1.1 : -1.1)); }
    const wire = poly(z, '#ff7a2f', 1); o.add(wire);
    const waves = [0, 1, 2, 3].map((k) => { const pts = []; for (let i = 0; i <= 24; i++) { const y = (i / 24) * 2; pts.push(V(-2.2 + k * 1.5 + Math.sin(y * 4 + k) * 0.22, y, 0)); } const l = poly(pts, '#ffb13d', 0.6); o.add(l); return l; });
    return { obj: o, core: 3.8, labelY: 5.6, update(t) { wire.material.opacity = 0.6 + 0.4 * Math.sin(t * 3); waves.forEach((l, k) => { const f = (t * 0.45 + k / 4) % 1; l.position.y = 0.7 + f * 2.2; l.material.opacity = Math.sin(f * Math.PI) * 0.75; }); } };
  },
  robot(col) {
    const o = new THREE.Group(), r = new THREE.Group(); o.add(r);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(1.05, 2.6, 8, 24), glowMat({ color: col, fill: 0.07, rim: 1.25, pow: 2 })); body.rotation.z = Math.PI / 2; r.add(body);
    const eye = sphere(0.42, '#2ff5d0', { fill: 0.9, rim: 1 }); eye.position.x = 2.3; r.add(eye);
    const props = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(-2.5, 0, s * 0.95); p.add(new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 6, 24), addMat(col, 0.8))); const bl = box(0.12, 1, 0.08, col, 0.4); p.add(bl); const bl2 = bl.clone(); bl2.rotation.x = Math.PI / 2; p.add(bl2); p.rotation.y = Math.PI / 2; r.add(p); return p; });
    r.add(segs([0.5, 1, 0, 0.5, 1.8, 0], col, 0.8)); const ant = sphere(0.14, '#ff3d5a', { fill: 1 }); ant.position.set(0.5, 1.85, 0); r.add(ant);
    const B = makePoints(24), bub = Array.from({ length: 24 }, () => [R(-3.4, -2.6), R(0, 5), R(-1, 1)]);
    for (let i = 0; i < 24; i++) { B.col.set([0.5, 0.85, 1], i * 3); B.size[i] = R(0.15, 0.35); }
    o.add(B.pts);
    return { obj: o, core: 3.6, labelY: 6.5, update(t, dt) { r.position.y = 2.6 + Math.sin(t * 1.3) * 0.35; r.rotation.z = Math.sin(t * 0.9) * 0.07; r.rotation.y = Math.sin(t * 0.3) * 0.5; props.forEach((p) => { p.rotation.z += dt * 12; }); ant.material.uniforms.uOpacity.value = 0.5 + 0.5 * Math.sin(t * 5); bub.forEach((b, i) => { b[1] += dt * 1.4; if (b[1] > 6.5) b[1] = 1; B.pos.set([b[0], b[1], b[2]], i * 3); }); B.dirty(); } };
  },
  rheometer(col) {
    const o = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 0.3, 48), addMat(col, 0.08)); base.position.y = 0.15; o.add(base);
    const rim1 = new THREE.Mesh(new THREE.TorusGeometry(3, 0.04, 6, 64), addMat(col, 0.8)); rim1.rotation.x = Math.PI / 2; o.add(rim1);
    const gel = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.25, 48), glowMat({ color: '#58b8ff', fill: 0.35, rim: 1 })); gel.position.y = 0.45; o.add(gel);
    const top = new THREE.Group(); o.add(top);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.18, 48), addMat(col, 0.18)); plate.position.y = 0.68; top.add(plate);
    const rim2 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.04, 6, 64), addMat(col, 0.9)); rim2.rotation.x = Math.PI / 2; rim2.position.y = 0.68; top.add(rim2);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 3.6, 16), addMat(col, 0.25)); shaft.position.y = 2.55; top.add(shaft);
    const mark = box(0.1, 0.6, 1.2, '#ffffff', 0.3); mark.position.set(0, 2.6, 0.3); top.add(mark);
    const head = box(2.2, 1.4, 2.2, col, 0.05); head.position.y = 5; o.add(head);
    const mk = (c) => { const g = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 64 }, () => V())); const l = new THREE.Line(g, lineMat(c, 0.95)); o.add(l); return l; };
    const strain = mk('#58b8ff'), stress = mk('#ff5ce1');
    const draw = (l, t, ph) => { const a = l.geometry.attributes.position; for (let i = 0; i < 64; i++) { const x = -3.2 + (i / 63) * 6.4; a.setXYZ(i, x, 7.4 + Math.sin(x * 1.6 - t * 2 + ph) * 0.6, -1); } a.needsUpdate = true; };
    return { obj: o, core: 3.4, labelY: 9.2, update(t) { top.rotation.y = Math.sin(t * 2) * 0.55; draw(strain, t, 0); draw(stress, t, 0.7); } };
  },
  zstack(col) {
    const o = new THREE.Group(), seg = ['#ff5ce1', '#ffe14f', '#2ff5d0', '#58b8ff', '#ff8f3d', '#ab8cff', '#46ff8f'];
    const nucs = Array.from({ length: 7 }, (_, i) => ({ x: R(-2.2, 2.2), z: R(-2.2, 2.2), y: R(1.6, 3.8), r: R(0.6, 1.0), c: seg[i] }));
    for (let L = 0; L < 5; L++) {
      const y = 0.8 + L * 0.9, pl = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 6.2), addMat(col, 0.035)); pl.rotation.x = -Math.PI / 2; pl.position.y = y; o.add(pl);
      o.add(segs([-3.1, y, -3.1, 3.1, y, -3.1, 3.1, y, -3.1, 3.1, y, 3.1, 3.1, y, 3.1, -3.1, y, 3.1, -3.1, y, 3.1, -3.1, y, -3.1], col, 0.4));
      nucs.forEach((n) => { const d = y - n.y; if (Math.abs(d) >= n.r * 1.2) return; const rr = Math.sqrt(Math.max(0.02, (n.r * 1.2) ** 2 - d * d)); const pts = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU; pts.push(V(n.x + Math.cos(a) * rr, y + 0.02, n.z + Math.sin(a) * rr * 0.85)); } o.add(poly(pts, n.c, 0.95)); });
    }
    const scan = box(6.4, 0.02, 6.4, '#ffffff', 0.05, 0.9); o.add(scan);
    return { obj: o, core: 4.4, labelY: 7.4, update(t) { scan.position.y = 0.8 + (0.5 + 0.5 * Math.sin(t * 0.8)) * 3.6; } };
  },
  radar(col) {
    const o = new THREE.Group();
    [1.4, 2.8, 4.2].forEach((r) => { const m = new THREE.Mesh(new THREE.RingGeometry(r - 0.04, r, 72), addMat(col, 0.5)); m.rotation.x = -Math.PI / 2; m.position.y = 0.08; o.add(m); });
    o.add(segs([-4.2, 0.08, 0, 4.2, 0.08, 0, 0, 0.08, -4.2, 0, 0.08, 4.2], col, 0.35));
    const sweep = new THREE.Mesh(new THREE.CircleGeometry(4.2, 32, 0, 0.75), addMat(col, 0.22)); sweep.rotation.x = -Math.PI / 2; const sw = new THREE.Group(); sw.position.y = 0.1; sw.add(sweep); o.add(sw);
    const blips = Array.from({ length: 10 }, () => { const a = R(0, TAU), r = R(1, 4); const b = box(0.45, 0.06, 0.6, '#ffffff', 0.5, 1); b.position.set(Math.cos(a) * r, 0.15, -Math.sin(a) * r); b.userData.a = a; o.add(b); return b; });
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8), addMat(col, 0.6)); ant.position.y = 1.2; o.add(ant);
    const tipS = sphere(0.22, col, { fill: 0.8 }); tipS.position.y = 2.5; o.add(tipS);
    return { obj: o, core: 1.2, labelY: 5, update(t) { const a = (t * 1.2) % TAU; sw.rotation.y = a; blips.forEach((b) => { const d = (((a + 0.75 - b.userData.a) % TAU) + TAU) % TAU; const k = d < 0.9 ? 1 - d / 0.9 : 0; b.children[0].material.opacity = 0.05 + k * 0.6; b.children[1].material.opacity = 0.15 + k * 0.85; b.position.y = 0.15 + k * 0.6; }); } };
  },
  crystal(col) {
    const o = new THREE.Group();
    const mk = (r, c, x, y) => { const g = new THREE.Group(); g.position.set(x, y, 0); const geo = new THREE.OctahedronGeometry(r, 0); g.add(new THREE.Mesh(geo, glowMat({ color: c, fill: 0.12, rim: 1.2, pow: 1.4 }))); g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), lineMat(c, 1))); o.add(g); return g; };
    const a = mk(1.7, '#ffe14f', -1.6, 3.4), b = mk(1.25, '#ff5ce1', 1.8, 2.8);
    const P = makePoints(30); for (let i = 0; i < 30; i++) { P.col.set(i % 2 ? [1, 0.9, 0.4] : [1, 0.4, 0.9], i * 3); P.size[i] = R(0.15, 0.32); } o.add(P.pts);
    return { obj: o, core: 3, labelY: 7.4, update(t) { a.rotation.y = t * 0.6; b.rotation.y = -t * 0.8; a.position.y = 3.4 + Math.sin(t) * 0.3; b.position.y = 2.8 + Math.cos(t * 1.2) * 0.3; for (let i = 0; i < 30; i++) { const an = t * 0.5 + (i / 30) * TAU, r = 3 + Math.sin(i * 1.7) * 0.6; P.pos.set([Math.cos(an) * r, 2 + Math.sin(an * 2 + i) * 1.4, Math.sin(an) * r], i * 3); } P.dirty(); } };
  },
  book(col) {
    const o = new THREE.Group(), bk = new THREE.Group(); bk.position.y = 1.1; o.add(bk);
    [-1, 1].forEach((s) => { const pg = box(2.7, 0.1, 3.6, '#ffffff', 0.06, 0.8); pg.position.x = s * 1.38; pg.rotation.z = -s * 0.22; bk.add(pg); const ln = []; for (let i = 0; i < 9; i++) { const z = -1.4 + i * 0.35, w = R(1.2, 2.1); ln.push(-w / 2, 0.08, z, w / 2, 0.08, z); } const L = segs(ln, col, 0.75); L.position.copy(pg.position); L.rotation.copy(pg.rotation); bk.add(L); });
    const geo = new THREE.IcosahedronGeometry(1.1, 0), ico = new THREE.Group(); ico.position.set(3.2, 3.6, -1); ico.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), lineMat('#2ff5d0', 1))); o.add(ico);
    const VP = makePoints(12); for (let i = 0; i < 12; i++) { _p.fromBufferAttribute(geo.attributes.position, i * 3 % geo.attributes.position.count); VP.pos.set([_p.x, _p.y, _p.z], i * 3); VP.col.set([0.6, 1, 0.9], i * 3); VP.size[i] = 0.3; } VP.dirty(); ico.add(VP.pts);
    const P = makePoints(28), let_ = Array.from({ length: 28 }, () => [R(-2, 2), R(1, 6), R(-1.4, 1.4)]); for (let i = 0; i < 28; i++) { P.col.set(i % 2 ? [1, 0.45, 0.9] : [1, 1, 1], i * 3); P.size[i] = R(0.12, 0.28); } o.add(P.pts);
    return { obj: o, core: 3.4, labelY: 7.2, update(t, dt) { ico.rotation.y = t * 0.7; ico.rotation.x = t * 0.3; let_.forEach((l, i) => { l[1] += dt * 0.8; if (l[1] > 6.5) l[1] = 1.3; P.pos.set([l[0] + Math.sin(t + i) * 0.2, l[1], l[2]], i * 3); }); P.dirty(); } };
  },
  golgi(col) {
    const o = new THREE.Group(), st = new THREE.Group(); st.position.y = 1.4; o.add(st);
    for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(2.4 - i * 0.18, 0.2, 8, 40, Math.PI * 0.95), glowMat({ color: i % 2 ? '#ff5ce1' : '#ff4fb8', fill: 0.12, rim: 1 })); t.rotation.x = -Math.PI / 2 + 0.25; t.rotation.z = 0.02 * i; t.position.y = i * 0.55; st.add(t); }
    const ves = Array.from({ length: 9 }, (_, i) => { const s = sphere(0.28, i % 3 ? '#ff5ce1' : '#ffe14f', { fill: 0.4, rim: 1.2 }); o.add(s); return { s, a: R(0, TAU), u: i / 9 }; });
    return { obj: o, core: 3.4, labelY: 6.6, update(t, dt) { ves.forEach((v) => { v.u += dt * 0.18; if (v.u > 1) { v.u = 0; v.a = R(0, TAU); } const r = 2.2 + v.u * 4; v.s.position.set(Math.cos(v.a) * r, 2 + v.u * 2.4, Math.sin(v.a) * r); v.s.material.uniforms.uOpacity.value = Math.sin(v.u * Math.PI); }); } };
  },
};

const labelsEl = $('#labels');
const stations = PROJECTS.map((p) => {
  const g = new THREE.Group(); g.position.set(p.x, 0, p.z); scene.add(g);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(6.6, 64), new THREE.ShaderMaterial({
    uniforms: { uC: { value: new THREE.Color(p.color) }, uH: { value: 0 }, uTime: TIME },
    vertexShader: `varying vec2 vU; void main(){ vU = position.xy / 6.6; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uC; uniform float uH; uniform float uTime; varying vec2 vU; void main(){ float r = length(vU); float a = 0.05 * (1.0 - r) + smoothstep(0.93, 0.975, r) * smoothstep(1.0, 0.975, r) * 0.6; a += uH * (0.22 * exp(-pow((r - fract(uTime * 0.5)) * 8.0, 2.0)) + 0.035); gl_FragColor = vec4(uC * a, 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.05; g.add(disc);
  const m = MODELS[p.model](p.color, p); g.add(m.obj);
  const label = document.createElement('div');
  label.className = 'lbl' + (visited.has(p.id) ? ' seen' : '');
  label.style.setProperty('--c', p.color);
  label.innerHTML = `<b>${esc(p.title)}</b><span>${esc(p.zoneName)}</span>`;
  labelsEl.append(label);
  return { p, g, m, disc, label, hl: 0, lx: -1, ly: -1, lo: -1 };
});
const molLabel = document.createElement('div'); molLabel.className = 'lbl mol'; molLabel.style.opacity = 0; labelsEl.append(molLabel);

// ───────────────────────── the player cell
const MORPH = {
  ipsc: { s: [1, 0.9, 1], size: 1, nuc: 0.62, wob: 0.1, stripes: 0, beat: 0, halo: 0, ring: 0, villi: 0, mm: 0.6, speed: 1 },
  neuron: { s: [0.82, 0.78, 0.82], size: 0.95, nuc: 0.56, wob: 0.06, stripes: 0, beat: 0, halo: 0, ring: 0, villi: 0, mm: 0, speed: 1.25 },
  astrocyte: { s: [0.9, 0.78, 0.9], size: 1, nuc: 0.5, wob: 0.14, stripes: 0, beat: 0, halo: 0, ring: 0, villi: 0, mm: 0, speed: 0.95 },
  endothelial: { s: [1.9, 0.42, 1.05], size: 1, nuc: 0.42, wob: 0.06, stripes: 0, beat: 0, halo: 0, ring: 1, villi: 0, mm: 0, speed: 1.15 },
  cardio: { s: [2, 0.78, 0.85], size: 1, nuc: 0.36, wob: 0.04, stripes: 1, beat: 1, halo: 0, ring: 0, villi: 0, mm: 0, speed: 1 },
  chondro: { s: [1, 1, 1], size: 1.02, nuc: 0.46, wob: 0.08, stripes: 0, beat: 0, halo: 1, ring: 0, villi: 0, mm: 0, speed: 0.82 },
  hsc: { s: [1, 1, 1], size: 0.78, nuc: 0.6, wob: 0.12, stripes: 0, beat: 0, halo: 0, ring: 0, villi: 0, mm: 0.25, speed: 1.35 },
  entero: { s: [0.85, 1.4, 0.85], size: 1, nuc: 0.42, wob: 0.05, stripes: 0, beat: 0, halo: 0, ring: 0, villi: 1, mm: 0, speed: 1 },
};
const PS = 1.6; // player scale relative to a neighbour cell
const P = { x: 0, z: 8, vx: 0, vz: 0, heading: Math.PI / 2, speed: 0, radius: 1.3, h: 1.3 };
const M = { ...MORPH.ipsc, s: [...MORPH.ipsc.s], color: new THREE.Color(IPSC.color), marker: new THREE.Color('#ff4fb8') };
let MT = MORPH.ipsc, MTcolor = new THREE.Color(IPSC.color), MTmarker = new THREE.Color('#ff4fb8');
const player = new THREE.Group(); scene.add(player);
const heading = new THREE.Group(); player.add(heading);
const body = new THREE.Group(); heading.add(body);
const memMat = glowMat({ color: IPSC.color, fill: 0.035, rim: 1.05, pow: 2.3, wob: 0.1, player: true });
const membrane = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 16), memMat); body.add(membrane);
const nucMat = glowMat({ color: '#3f6dff', marker: '#ff4fb8', nucleus: true, fill: 0.42, rim: 0.45, pow: 1.5 });
const nucleus = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 8), nucMat); body.add(nucleus);
const nucleoli = [V(0.25, 0.15, 0.1), V(-0.2, -0.1, -0.2)].map((v) => { const s = sphere(0.16, '#a8c4ff', { fill: 0.35, rim: 0.3, detail: 2 }); s.position.copy(v); nucleus.add(s); return s; });
const puncta = makePoints(220), mito = makePoints(140);
for (let i = 0; i < 220; i++) { const v = V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(1.01); puncta.pos.set([v.x, v.y, v.z], i * 3); puncta.size[i] = 0.07 + Math.random() * 0.06; }
for (let i = 0; i < 140; i++) { const v = V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(0.7 + Math.random() * 0.25); mito.pos.set([v.x, v.y, v.z], i * 3); mito.col.set([0.45, 0.08, 0.03], i * 3); mito.size[i] = 0.06 + Math.random() * 0.07; }
puncta.dirty(); mito.dirty(); body.add(puncta.pts, mito.pts);
function tintPuncta(c) { for (let i = 0; i < 220; i++) puncta.col.set([c.r * 0.4, c.g * 0.4, c.b * 0.4], i * 3); puncta.dirty(); }
tintPuncta(new THREE.Color('#ff4fb8'));
const ringMat = addMat('#2ff5d0', 0);
const jring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.035, 6, 80), ringMat); jring.rotation.x = Math.PI / 2; body.add(jring);
const villiMat = glowMat({ color: '#ab8cff', fill: 0.07, rim: 0.45, opacity: 0 });
const villi = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.045, 0.3, 2, 6), villiMat, 70);
for (let i = 0; i < 70; i++) { const a = i * 2.39996, r = Math.sqrt(i / 70) * 0.62; const y = Math.sqrt(Math.max(0, 1 - r * r)); villi.setMatrixAt(i, _m.compose(_p.set(Math.cos(a) * r, y + 0.12, Math.sin(a) * r), _q.setFromUnitVectors(V(0, 1, 0), V(Math.cos(a) * r * 0.6, 1, Math.sin(a) * r * 0.6).normalize()), _s.set(1, 1, 1))); }
villi.frustumCulled = false; body.add(villi);
const haloMat = glowMat({ color: '#ff7ad9', fill: 0.02, rim: 0.85, pow: 3, wob: 0.1, opacity: 0 });
const halo = new THREE.Mesh(new THREE.IcosahedronGeometry(1.75, 10), haloMat); heading.add(halo);
const pglow = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), new THREE.ShaderMaterial({
  uniforms: { uC: { value: new THREE.Color(IPSC.color) }, uI: { value: 0.2 } },
  vertexShader: `varying vec2 vU; void main(){ vU = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 uC; uniform float uI; varying vec2 vU; void main(){ float r = length(vU) * 2.0; gl_FragColor = vec4(uC * uI * exp(-r * r * 10.0), 1.0); }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
}));
pglow.rotation.x = -Math.PI / 2; pglow.position.y = 0.07; player.add(pglow);

// processes (neurites, astrocyte arms) grow in and out
let proc = null, procOld = null;
function buildProcesses(type, color) {
  if (type !== 'neuron' && type !== 'astrocyte') return null;
  const g = new THREE.Group(), mat = glowMat({ color, fill: 0.45, rim: 1.1, pow: 1.6 });
  const tube = (pts, r) => g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), pts.length * 10, r, 6, false), mat));
  const bulb = (p, r) => { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), mat); s.position.set(...p); g.add(s); };
  if (type === 'neuron') {
    const ax = [[-0.7, 0, 0], [-2.6, 0.15, 0.5], [-5, 0.1, -0.4], [-7.6, 0.2, 0.35], [-9.4, 0.15, 0.9]];
    tube(ax, 0.085); tube([ax[4], [-10.4, 0.15, 1.8]], 0.05); tube([ax[4], [-10.6, 0.1, 0.4]], 0.05); bulb([-9.4, 0.15, 0.9], 0.2);
    for (let i = 0; i < 5; i++) {
      const a = ((-80 + i * 40) * Math.PI) / 180, d = [Math.cos(a), 0, Math.sin(a)], q = [-d[2], 0, d[0]], j = Math.random() - 0.5, L = 2.6 + Math.random();
      const mid = [d[0] * 1.8 + q[0] * j * 0.6, 0.15, d[2] * 1.8 + q[2] * j * 0.6];
      tube([[d[0] * 0.65, 0.05, d[2] * 0.65], mid, [d[0] * L + q[0] * j, 0.1, d[2] * L + q[2] * j]], 0.07);
      const b2 = a + (j > 0 ? 0.6 : -0.6); tube([mid, [mid[0] + Math.cos(b2) * 1.2, 0.2, mid[2] + Math.sin(b2) * 1.2]], 0.045);
    }
  } else {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + Math.random() * 0.4, el = Math.random() * 0.6 - 0.15, d = [Math.cos(a), el, Math.sin(a)], L = 2.4 + Math.random() * 1.2;
      const mid = [d[0] * 1.6, d[1] * 1.6, d[2] * 1.6], end = [d[0] * L + (Math.random() - 0.5) * 0.6, d[1] * L, d[2] * L + (Math.random() - 0.5) * 0.6];
      tube([[d[0] * 0.6, d[1] * 0.6, d[2] * 0.6], mid, end], 0.075); bulb(end, 0.15);
      const b = a + 0.7; tube([mid, [mid[0] + Math.cos(b) * 1.1, mid[1] + 0.3, mid[2] + Math.sin(b) * 1.1]], 0.045);
    }
  }
  g.userData = { grow: 0, mat }; g.scale.setScalar(0.001); heading.add(g); return g;
}

function setMorph(type) {
  MT = MORPH[type];
  const L = type === 'ipsc' ? IPSC : LINEAGES[type];
  MTcolor = new THREE.Color(L.color);
  MTmarker = new THREE.Color(type === 'ipsc' ? '#ff4fb8' : L.color);
  if (proc) { procOld?.removeFromParent(); procOld = proc; }
  proc = buildProcesses(type, L.color);
  tintPuncta(type === 'ipsc' ? new THREE.Color('#ff4fb8') : new THREE.Color(L.color).lerp(new THREE.Color('#ffffff'), 0.25));
}

// ───────────────────────── fate logic
function commit(k) {
  const L = LINEAGES[k];
  fate.current = k; const first = !found.has(k); found.add(k); persist();
  setMorph(k);
  const by = P.h + 1;
  emit(P.x, by, P.z, L.color, 90, 11, { up: 1.4, size: 0.45 }); emit(P.x, by, P.z, '#ffffff', 30, 7);
  ripple(P.x, P.z, L.color, 12);
  [0, 2, 4, 6].forEach((n, i) => Sound.tone(PENTA[n] * 0.5, 0.9, 'triangle', 0.12, i * 0.09));
  const link = L.link && PROJECTS.find((p) => p.id === L.link);
  toast(`<h3>You became ${/^[aeiou]/i.test(L.name) ? 'an' : 'a'} ${esc(L.name.toLowerCase())}</h3>${esc(L.fact)}${link ? `<br><span style="color:var(--mute)">Linked landmark: <b>${esc(link.title)}</b> is now glowing on the map.</span>` : ''}<span class="src">Based on ${esc(L.source)} · ${coarse ? 'tap Papers' : 'press B'} for the full references</span>`, { color: L.color, big: true, ms: 7000 });
  if (first && found.size === ORDER.length) setTimeout(() => toast(`<h3>Waddington would be proud</h3>All ${ORDER.length} fates discovered.`, { color: '#ffe14f', big: true, ms: 6000 }), 1800);
  renderFate();
}
function bump(k, v) {
  if (fate.current !== 'ipsc') return;
  fate.scores[k] = clamp(fate.scores[k] + v, 0, 100);
  if (fate.scores[k] >= 100) commit(k);
}
let lastCommittedNote = 0;
function collect(m) {
  const mol = MOLECULES[m.type], main = LINEAGES[MOLMAIN[m.type]];
  m.active = false; m.wait = R(10, 18);
  emit(m.x, 2.2, m.z, main.color, 26, 6);
  Sound.tone(PENTA[ORDER.indexOf(MOLMAIN[m.type])], 0.22, 'sine', 0.15); Sound.tone(PENTA[ORDER.indexOf(MOLMAIN[m.type])] * 2, 0.18, 'sine', 0.05, 0.04);
  popup('+ ' + mol.name, main.color);
  if (fate.current === 'ipsc') {
    for (const k of ORDER) { if (!mol.fx[k]) fate.scores[k] = Math.max(0, fate.scores[k] - 3); }
    const best = Object.entries(mol.fx).sort((a, b) => b[1] - a[1]);
    for (const [k, v] of best) { bump(k, v); if (fate.current !== 'ipsc') break; }
    if (fate.current === 'ipsc') cue(`<b>${esc(mol.name)}</b> · ${esc(mol.role)} → ${Object.keys(mol.fx).map((k) => esc(LINEAGES[k].name)).join(', ')}`, 2400);
  } else if (performance.now() - lastCommittedNote > 9000) {
    lastCommittedNote = performance.now();
    toast(`You are already committed as ${/^[aeiou]/i.test(LINEAGES[fate.current].name) ? 'an' : 'a'} <b>${esc(LINEAGES[fate.current].name.toLowerCase())}</b>. Reprogram to choose again.`, { color: '#ff4fb8' });
  }
  renderFate();
}
let pokeV = 0, pokeS = 0, flash = 0;
function poke() {
  pokeV -= 10; flash = 1;
  ripple(P.x, P.z, fate.current === 'ipsc' ? '#58b8ff' : LINEAGES[fate.current].color, 4);
  Sound.tone(150, 0.2, 'sine', 0.25, 0, 0.55);
  if (fate.current === 'ipsc') { bump('chondro', 8); cue('<b>Compression</b> · YAP/TAZ to the nucleus → chondrocyte', 1600); popup('compression', '#58b8ff'); }
  else if (fate.current === 'neuron') { popup('action potential!', LINEAGES.neuron.color); Sound.tone(880, 0.12, 'square', 0.04); }
  else if (fate.current === 'cardio') popup('ba-dum', LINEAGES.cardio.color);
  renderFate();
}
function reprogram() {
  const any = Object.values(fate.scores).some((v) => v > 0);
  if (fate.current === 'ipsc' && !any) { $('#fate').classList.remove('shake'); void $('#fate').offsetWidth; $('#fate').classList.add('shake'); toast('Already pluripotent: you can still become anything.', { color: '#46ff8f' }); return; }
  fate.current = 'ipsc'; for (const k of ORDER) fate.scores[k] = 0;
  setMorph('ipsc');
  emit(P.x, P.h + 0.5, P.z, '#ff4fb8', 80, 5, { swirl: 9, up: 0.8 }); emit(P.x, P.h + 0.5, P.z, '#46ff8f', 40, 4, { swirl: -7 });
  ripple(P.x, P.z, '#ff4fb8', 10);
  Sound.tone(220, 1.1, 'triangle', 0.12, 0, 4);
  toast('Reprogrammed with <b>OCT4 · SOX2 · KLF4 · c-MYC</b>. Pluripotent again.', { color: '#ff4fb8' });
  renderFate();
}
$('#reprogram').onclick = $('#rMini').onclick = () => { Sound.init(); reprogram(); };

// floating popups
const pops = [];
function popup(text, color) { const el = document.createElement('div'); el.className = 'pop'; el.style.setProperty('--c', color); el.textContent = text; labelsEl.append(el); pops.push({ el, t: 0, x: P.x, z: P.z, y: P.h + 2.2 }); }

// ───────────────────────── input
const keys = new Set();
let started = false, steer = null, autopilot = null, hintTimer = 0;
const pointers = new Map(); let pinch = null;
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { for (const k of ['list', 'help', 'refs']) if (overlays[k].classList.contains('show')) return showOverlay(k, false); if (cardFor) { dismissed = cardFor; closeCard(); } return; }
  if (anyOverlay() || e.target.closest?.('input,textarea') || e.metaKey || e.ctrlKey) return;
  const k = e.key.toLowerCase();
  if (k === 'p') return showOverlay('list');
  if (k === 'h' || k === '?') return showOverlay('help');
  if (k === 'b') return showOverlay('refs');
  if (k === 'r') return reprogram();
  if (k === ' ') { e.preventDefault(); return poke(); }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  keys.add(k); autopilot = null;
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(V(0, 1, 0), 0), hitV = V();
function floorAt(cx, cy) { ndc.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(ground, hitV); }
function onPlayer(cx, cy) {
  const c = V(P.x, P.h, P.z).project(camera), e = V(P.x, P.h, P.z).add(V().setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(P.radius * 1.3)).project(camera);
  const sx = (c.x * 0.5 + 0.5) * innerWidth, sy = (-c.y * 0.5 + 0.5) * innerHeight, rx = (e.x * 0.5 + 0.5) * innerWidth;
  return Math.hypot(cx - sx, cy - sy) < Math.max(26, Math.abs(rx - sx));
}
canvas.addEventListener('pointerdown', (e) => {
  if (!started) return;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.dT }; steer = null; return; }
  Sound.init();
  if (onPlayer(e.clientX, e.clientY)) { poke(); return; }
  steer = { x: e.clientX, y: e.clientY }; autopilot = null;
  canvas.style.cursor = 'grabbing';
});
canvas.addEventListener('pointermove', (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && pointers.size === 2) { const [a, b] = [...pointers.values()]; cam.dT = clamp(pinch.z * (pinch.d / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y))), 20, 100); return; }
  if (steer) { steer.x = e.clientX; steer.y = e.clientY; }
});
const endPtr = (e) => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null; if (!pointers.size) { steer = null; canvas.style.cursor = ''; } };
canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', endPtr);
canvas.addEventListener('wheel', (e) => { e.preventDefault(); cam.dT = clamp(cam.dT * Math.exp(e.deltaY * 0.0012), 20, 100); }, { passive: false });

function swimTo(p) { if (!p) return; autopilot = { x: p.x, z: p.z + 7.5, p }; dismissed = null; cue(`Swimming to <b>${esc(p.id === 'about' ? 'About me' : p.title)}</b> by chemotaxis…`, 2500); }

// channels & toggles
const CH = { dapi: [nuclei, nucleus], actin: [shells, membrane], mol: [atoms, bonds, molGlow.pts, haze.pts], ecm: [fibers] };
document.querySelectorAll('#chan button').forEach((b) => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); CH[b.dataset.ch].forEach((o) => (o.visible = on)); }));
$('#bSound').onclick = () => { const on = !Sound.on; if (on) Sound.init(); Sound.set(on); $('#bSound').setAttribute('aria-pressed', on); };
$('#bGfx').onclick = () => { gfxHigh = !gfxHigh; bloom.strength = gfxHigh ? 0.7 : 0.45; renderer.setPixelRatio(maxPR()); resize(); $('#bGfx').setAttribute('aria-pressed', gfxHigh); toast(gfxHigh ? 'High quality glow' : 'Battery-friendly mode', { color: '#ffe14f', ms: 1800 }); };
$('#bGfx').setAttribute('aria-pressed', gfxHigh);
if (!gfxHigh) bloom.strength = 0.45;

// ───────────────────────── minimap
const mm = $('#minimap'), mctx = mm.getContext('2d');
function sizeMap() { const r = mm.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); mm.width = Math.max(1, r.width * d); mm.height = Math.max(1, r.height * d); }
function drawMap() {
  const w = mm.width, h = mm.height, s = (w / 2 - 6) / WORLD_R, cx = w / 2, cy = h / 2, d = w / 168;
  mctx.clearRect(0, 0, w, h);
  mctx.fillStyle = 'rgba(0,0,0,0.25)'; mctx.beginPath(); mctx.arc(cx, cy, w / 2 - 2, 0, TAU); mctx.fill();
  mctx.strokeStyle = 'rgba(155,107,255,0.7)'; mctx.lineWidth = 2 * d; mctx.beginPath(); mctx.arc(cx, cy, WORLD_R * s, 0, TAU); mctx.stroke();
  for (const m of mols) { if (!m.active) continue; mctx.fillStyle = LINEAGES[MOLMAIN[m.type]].color; mctx.globalAlpha = 0.55; mctx.fillRect(cx + m.x * s - d, cy + m.z * s - d, 2 * d, 2 * d); }
  mctx.globalAlpha = 1;
  for (const st of stations) {
    const x = cx + st.p.x * s, y = cy + st.p.z * s;
    mctx.strokeStyle = mctx.fillStyle = st.p.color; mctx.lineWidth = 1.6 * d;
    mctx.beginPath(); mctx.arc(x, y, 4 * d, 0, TAU); visited.has(st.p.id) ? mctx.fill() : mctx.stroke();
    if (st.hl > 0.05) { mctx.globalAlpha = st.hl * (0.5 + 0.5 * Math.sin(TIME.value * 5)); mctx.beginPath(); mctx.arc(x, y, 8 * d, 0, TAU); mctx.stroke(); mctx.globalAlpha = 1; }
  }
  const px = cx + P.x * s, py = cy + P.z * s, a = -P.heading;
  mctx.save(); mctx.translate(px, py); mctx.rotate(a); mctx.fillStyle = '#fff'; mctx.shadowColor = M.color.getStyle(); mctx.shadowBlur = 8 * d;
  mctx.beginPath(); mctx.moveTo(7 * d, 0); mctx.lineTo(-4.5 * d, 4.5 * d); mctx.lineTo(-2 * d, 0); mctx.lineTo(-4.5 * d, -4.5 * d); mctx.closePath(); mctx.fill(); mctx.restore();
}
mm.addEventListener('click', (e) => {
  if (!started) return;
  const r = mm.getBoundingClientRect(), s = (r.width / 2 - 6 * (r.width / 168)) / WORLD_R;
  const x = (e.clientX - r.left - r.width / 2) / s, z = (e.clientY - r.top - r.height / 2) / s;
  let best = null, bd = 14; for (const st of stations) { const dd = Math.hypot(st.p.x - x, st.p.z - z); if (dd < bd) { bd = dd; best = st.p; } }
  if (best) swimTo(best); else autopilot = { x, z, p: null };
});

// ───────────────────────── camera & resize
const cam = { d: 130, dT: innerWidth / innerHeight < 0.8 ? 62 : 47, look: V(0, 0, 0), orbit: 0.6 };
const ELEV = (56 * Math.PI) / 180;
function resize() {
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); composer.setPixelRatio?.(renderer.getPixelRatio());
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); updateProj(); sizeMap();
}
addEventListener('resize', resize);
sizeMap();

// ───────────────────────── main loop
const tmpV = V();
let last = performance.now(), frameN = 0, shearT = 0, idle = 0;
function update(dt) {
  const t = (TIME.value += dt);
  // input → acceleration
  let ix = 0, iz = 0, sprint = keys.has('shift');
  if (started && !anyOverlay()) {
    if (keys.has('w') || keys.has('arrowup')) iz -= 1;
    if (keys.has('s') || keys.has('arrowdown')) iz += 1;
    if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
    if (keys.has('d') || keys.has('arrowright')) ix += 1;
    if (steer) {
      const f = floorAt(steer.x, steer.y);
      if (f) { const dx = f.x - P.x, dz = f.z - P.z, d = Math.hypot(dx, dz); if (d > 0.8) { const k = clamp(d / 6, 0, 1); ix = (dx / d) * k; iz = (dz / d) * k; if (d > 17) sprint = true; } }
    }
    if (autopilot && !ix && !iz) {
      const dx = autopilot.x - P.x, dz = autopilot.z - P.z, d = Math.hypot(dx, dz);
      if (d < 2.5) autopilot = null; else { ix = dx / d; iz = dz / d; sprint = d > 25; }
    }
  }
  const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; }
  if (il > 0.1) { idle = 0; hintTimer += dt; } else idle += dt;
  const A = 60 * M.speed * (sprint ? 1.8 : 1);
  P.vx += ix * A * dt; P.vz += iz * A * dt;
  const damp = Math.exp(-5.2 * dt); P.vx *= damp; P.vz *= damp;
  P.x += P.vx * dt; P.z += P.vz * dt;
  P.speed = Math.hypot(P.vx, P.vz);
  if (P.speed > 0.6) P.heading = angLerp(P.heading, Math.atan2(-P.vz, P.vx), 1 - Math.exp(-6 * dt));
  // shear stress from sprinting
  if (P.speed > 14 && fate.current === 'ipsc') {
    bump('endothelial', 5.5 * dt); shearT += dt;
    if (shearT > 1.6) { shearT = 0; popup('shear stress', LINEAGES.endothelial.color); cue('<b>Fluid shear stress</b> → brain endothelial cell', 1600); }
    if (frameN % 10 === 0) renderFate();
  }
  // collisions: world edge, landmarks
  const rr = Math.hypot(P.x, P.z), lim = WORLD_R - 4.5;
  if (rr > lim) { P.x *= lim / rr; P.z *= lim / rr; const nx = P.x / rr, nz = P.z / rr, vn = P.vx * nx + P.vz * nz; if (vn > 0) { P.vx -= nx * vn; P.vz -= nz * vn; } }
  for (const st of stations) {
    const dx = P.x - st.p.x, dz = P.z - st.p.z, d = Math.hypot(dx, dz) || 0.001, min = st.m.core + P.radius * 0.8;
    if (d < min) { P.x += (dx / d) * (min - d); P.z += (dz / d) * (min - d); }
  }
  // morph toward target
  const k = 1 - Math.exp(-2.6 * dt);
  for (const key of ['size', 'nuc', 'wob', 'stripes', 'beat', 'halo', 'ring', 'villi', 'mm', 'speed']) M[key] = lerp(M[key], MT[key], k);
  for (let i = 0; i < 3; i++) M.s[i] = lerp(M.s[i], MT.s[i], k);
  M.color.lerp(MTcolor, k); M.marker.lerp(MTmarker, k);
  pokeV += (-120 * pokeS - 9 * pokeV) * dt; pokeS += pokeV * dt; flash *= Math.exp(-4 * dt);
  let beat = 0; if (M.beat > 0.02) { const ph = (t * 1.15) % 1; beat = ph < 0.2 ? Math.sin((ph / 0.2) * Math.PI) * M.beat : 0; }
  const sq = clamp(pokeS, -0.6, 0.6);
  const sx = PS * M.s[0] * M.size * (1 - beat * 0.13) * (1 - sq * 0.22), sy = PS * M.s[1] * M.size * (1 + sq * 0.42), sz = PS * M.s[2] * M.size * (1 + beat * 0.04) * (1 - sq * 0.22);
  P.radius = PS * 1.1 * M.size * (M.s[0] + M.s[2]) * 0.5; P.h = 0.25 + PS * M.s[1] * M.size;
  player.position.set(P.x, 0, P.z); heading.rotation.y = P.heading;
  body.position.y = P.h; body.scale.set(sx, sy, sz);
  halo.position.y = P.h; halo.scale.setScalar(PS * M.size * (1 + Math.sin(t * 1.4) * 0.03));
  memMat.uniforms.uColor.value.copy(M.color); memMat.uniforms.uWob.value = M.wob; memMat.uniforms.uStretch.value = clamp(P.speed / 12, 0, 1) * 0.8;
  memMat.uniforms.uStripes.value = M.stripes; memMat.uniforms.uFlash.value = flash * 0.5 + beat * 0.35;
  nucleus.scale.set(M.nuc / Math.sqrt(M.s[0]), M.nuc / Math.sqrt(M.s[1]), M.nuc / Math.sqrt(M.s[2]));
  nucMat.uniforms.uMarker.value.copy(M.marker); nucMat.uniforms.uMarkerMix.value = M.mm; nucMat.uniforms.uFlash.value = flash * 0.5;
  ringMat.opacity = M.ring * 0.9; ringMat.color.copy(M.color); jring.visible = M.ring > 0.02;
  villiMat.uniforms.uOpacity.value = M.villi; villiMat.uniforms.uColor.value.copy(M.color); villi.visible = M.villi > 0.02;
  haloMat.uniforms.uOpacity.value = M.halo; halo.visible = M.halo > 0.02;
  pglow.material.uniforms.uC.value.copy(M.color); pglow.material.uniforms.uI.value = 0.18 + flash * 0.3 + beat * 0.25;
  if (proc) { proc.userData.grow = Math.min(1, proc.userData.grow + dt * 0.7); proc.scale.setScalar(PS * Math.max(0.001, 1 - (1 - proc.userData.grow) ** 3)); proc.position.y = P.h; proc.userData.mat.uniforms.uFlash.value = flash * 1.2; }
  if (procOld) { procOld.userData.grow -= dt * 1.4; procOld.scale.setScalar(PS * Math.max(0.001, procOld.userData.grow)); if (procOld.userData.grow <= 0) { procOld.removeFromParent(); procOld.traverse((o) => o.geometry?.dispose()); procOld = null; } }
  if (fate.current === 'cardio' && beat > 0.95 && frameN % 2 === 0 && Math.random() < 0.3) ripple(P.x, P.z, LINEAGES.cardio.color, 3);

  // neighbours
  let moved = false, recol = false;
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i], cx = c.hx + c.ox, cz = c.hz + c.oz, dx = cx - P.x, dz = cz - P.z, minD = P.radius + c.r * 0.85, d2 = dx * dx + dz * dz;
    if (d2 < minD * minD) {
      const d = Math.sqrt(d2) || 0.001, push = minD - d, nx = dx / d, nz = dz / d;
      c.ox += nx * push * 0.7; c.oz += nz * push * 0.7; c.vx += nx * push * 3; c.vz += nz * push * 3;
      P.x -= nx * push * 0.2; P.z -= nz * push * 0.2;
      if (c.ex < 0.5) Sound.tone(R(280, 360), 0.08, 'sine', 0.025);
      c.ex = 1; recol = true;
    }
    if (c.ox || c.oz || c.vx || c.vz) {
      const kk = c.wall ? 40 : 10;
      c.vx += (-kk * c.ox - 5 * c.vx) * dt; c.vz += (-kk * c.oz - 5 * c.vz) * dt; c.ox += c.vx * dt; c.oz += c.vz * dt;
      if (Math.abs(c.ox) + Math.abs(c.oz) + Math.abs(c.vx) + Math.abs(c.vz) < 0.004) c.ox = c.oz = c.vx = c.vz = 0;
      setCellMatrix(i); moved = true;
    }
    if (c.ex > 0) { c.ex = Math.max(0, c.ex - dt * 1.6); shells.setColorAt(i, _c.copy(shellCol[i]).multiplyScalar(1 + c.ex * 1.6)); recol = true; }
  }
  if (moved) { shells.instanceMatrix.needsUpdate = true; nuclei.instanceMatrix.needsUpdate = true; }
  if (recol) shells.instanceColor.needsUpdate = true;

  // name beads
  if (beads) updateBeads(dt);

  // molecules
  let near = null, nd = 9;
  for (const m of mols) {
    if (!m.active) { m.wait -= dt; if (m.wait <= 0) { [m.x, m.z] = molSpot(false); m.active = true; m.s = 0; } continue; }
    m.s = Math.min(1, m.s + dt * 1.5);
    m.vx += (Math.random() - 0.5) * 3 * dt; m.vz += (Math.random() - 0.5) * 3 * dt; m.vx *= 0.98; m.vz *= 0.98;
    m.x += m.vx * dt; m.z += m.vz * dt;
    const r2 = Math.hypot(m.x, m.z); if (r2 > WORLD_R - 8) { m.vx -= (m.x / r2) * dt * 4; m.vz -= (m.z / r2) * dt * 4; }
    const d = Math.hypot(m.x - P.x, m.z - P.z);
    if (started && d < P.radius + 1.1) { collect(m); continue; }
    if (d < nd) { nd = d; near = m; }
  }
  placeMolInstances();
  if (near && started) {
    const mol = MOLECULES[near.type], c = LINEAGES[MOLMAIN[near.type]].color;
    if (molLabel.dataset.id !== String(near.type)) { molLabel.dataset.id = near.type; molLabel.innerHTML = `${esc(mol.name)} <i>· ${esc(mol.role)}</i>`; molLabel.style.setProperty('--c', c); }
    placeLabel(molLabel, tmpV.set(near.x, 3.3, near.z), 1 - nd / 9);
  } else molLabel.style.opacity = 0;

  // stations
  let closest = null, cd = Infinity;
  for (const st of stations) {
    st.m.update(t, dt);
    const d = Math.hypot(P.x - st.p.x, P.z - st.p.z);
    if (d < cd) { cd = d; closest = st; }
    const linked = fate.current !== 'ipsc' && (LINEAGES[fate.current].link === st.p.id || st.p.cell === fate.current);
    st.hl = lerp(st.hl, linked ? 1 : 0, 1 - Math.exp(-3 * dt));
    st.disc.material.uniforms.uH.value = st.hl + (d < 8.5 ? 0.35 : 0);
    st.label.classList.toggle('glow', linked);
  }
  if (started) {
    if (closest && cd < 8.5) { if (dismissed !== closest.p) openCard(closest.p); }
    else { if (cardFor && cd > 11) closeCard(); if (cd > 11) dismissed = null; }
  }

  // camera
  cam.d = lerp(cam.d, started ? cam.dT : 125, 1 - Math.exp(-(started ? 2.2 : 0.8) * dt));
  cam.orbit = started ? angLerp(cam.orbit, 0, 1 - Math.exp(-1.6 * dt)) : cam.orbit + dt * 0.04;
  const lookTarget = started ? tmpV.set(P.x + P.vx * 0.28, 0.6, P.z + P.vz * 0.28) : tmpV.set(0, 0, -6);
  cam.look.lerp(lookTarget, 1 - Math.exp(-(started ? 4.5 : 1) * dt));
  camera.position.set(cam.look.x + Math.sin(cam.orbit) * Math.cos(ELEV) * cam.d, cam.look.y + Math.sin(ELEV) * cam.d, cam.look.z + Math.cos(cam.orbit) * Math.cos(ELEV) * cam.d);
  camera.lookAt(cam.look);

  updateFX(dt); updateRipples(dt);
  if (started && hintTimer > 7) $('#hint').style.opacity = 0;
}

function placeLabel(el, v, op) {
  _p.copy(v).project(camera);
  if (_p.z > 1 || op <= 0.01) { el.style.opacity = 0; return; }
  el.style.opacity = op.toFixed(2);
  el.style.transform = `translate(${((_p.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px,${((-_p.y * 0.5 + 0.5) * innerHeight).toFixed(1)}px) translate(-50%,-150%)`;
}
function updateLabels(dt) {
  for (const st of stations) {
    _p.set(st.p.x, st.m.labelY, st.p.z).project(camera);
    const d = Math.hypot(st.p.x - cam.look.x, st.p.z - cam.look.z), op = _p.z > 1 ? 0 : clamp(1.3 - d / 70, 0, 1);
    const x = (_p.x * 0.5 + 0.5) * innerWidth, y = (-_p.y * 0.5 + 0.5) * innerHeight;
    if (Math.abs(x - st.lx) > 0.3 || Math.abs(y - st.ly) > 0.3) { st.label.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; st.lx = x; st.ly = y; }
    if (Math.abs(op - st.lo) > 0.02) { st.label.style.opacity = op.toFixed(2); st.lo = op; }
  }
  for (let i = pops.length - 1; i >= 0; i--) {
    const p = pops[i]; p.t += dt;
    if (p.t > 1.3) { p.el.remove(); pops.splice(i, 1); continue; }
    _p.set(p.x, p.y + p.t * 2.2, p.z).project(camera);
    p.el.style.opacity = Math.min(1, (1.3 - p.t) * 2).toFixed(2);
    p.el.style.transform = `translate(${((_p.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px,${((-_p.y * 0.5 + 0.5) * innerHeight).toFixed(1)}px) translate(-50%,-50%)`;
  }
  // scale bar tracks zoom: 10 µm = 4 world units
  const a = V(cam.look.x, 0, cam.look.z).project(camera), b = V(cam.look.x + 4, 0, cam.look.z).project(camera);
  $('#sbar').style.width = clamp(((b.x - a.x) * 0.5 * innerWidth), 10, 200).toFixed(0) + 'px';
}

let perfN = 0, perfT = 0, perfDone = false;
function frame(now) {
  const raw = (now - last) / 1000;
  const dt = Math.min(0.05, raw); last = now; frameN++;
  if (started && !perfDone && frameN > 30) { perfN++; perfT += raw; if (perfN === 150) { perfDone = true; if (perfT / perfN > 0.03 && gfxHigh) $('#bGfx').click(); } }
  update(dt); updateLabels(dt);
  if (frameN % 2 === 0) drawMap();
  if (frameN % 15 === 0) renderCue();
  composer.render();
  requestAnimationFrame(frame);
}

// ───────────────────────── name in pushable beads
let beads = null;
function buildBeads() {
  const lines = [['MELINDA', -16.5], ['SZEGEDI', -6.5]], pts = [], pal = ['#58b8ff', '#ff5ce1', '#46ff8f', '#ffe14f', '#ff8f3d', '#ab8cff', '#2ff5d0'];
  const c = document.createElement('canvas'), ctx = c.getContext('2d', { willReadFrequently: true }), font = '400 150px Audiowide, "Arial Black", sans-serif';
  let li = 0;
  for (const [text, zc] of lines) {
    ctx.font = font; const w = Math.ceil(ctx.measureText(text).width), H = 200; c.width = w + 20; c.height = H;
    ctx.font = font; ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(text, 10, H / 2 + 6);
    const data = ctx.getImageData(0, 0, c.width, H).data, S = 44 / w, step = 9;
    const bounds = []; for (let k = 1; k <= text.length; k++) bounds.push(10 + ctx.measureText(text.slice(0, k)).width);
    for (let y = 0; y < H; y += step) for (let x = (y / step) % 2 ? step / 2 : 0; x < c.width; x += step) {
      if (data[(y * c.width + Math.floor(x)) * 4 + 3] < 140) continue;
      const letter = bounds.findIndex((b) => x < b);
      pts.push({ hx: (x - c.width / 2) * S, hz: zc + (y - H / 2) * S, ox: 0, oz: 0, oy: 0, vx: 0, vz: 0, vy: 0, col: pal[(Math.max(0, letter) + li * 3) % pal.length] });
    }
    li++;
  }
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), glowMat({ fill: 0.16, rim: 0.85, pow: 1.8 }), pts.length);
  mesh.frustumCulled = false;
  pts.forEach((b, i) => { mesh.setColorAt(i, new THREE.Color(b.col).multiplyScalar(R(0.75, 1.05))); mesh.setMatrixAt(i, _m.compose(_p.set(b.hx, 0.3, b.hz), _q.identity(), _s.set(0.27, 0.27, 0.27))); });
  scene.add(mesh); CH.actin.push(mesh);
  beads = { pts, mesh };
}
function updateBeads(dt) {
  const { pts, mesh } = beads; let moved = false; const pr = P.radius + 0.3;
  if (Math.abs(P.z + 11.5) < 12 && Math.abs(P.x) < 28) {
    for (const b of pts) {
      const dx = b.hx + b.ox - P.x, dz = b.hz + b.oz - P.z, d2 = dx * dx + dz * dz;
      if (d2 < pr * pr) { const d = Math.sqrt(d2) || 0.01, push = pr - d, sp = 4 + P.speed * 0.6; b.vx += (dx / d) * sp + P.vx * 0.4; b.vz += (dz / d) * sp + P.vz * 0.4; b.vy += 2 + P.speed * 0.25; b.ox += (dx / d) * push; b.oz += (dz / d) * push; }
    }
  }
  pts.forEach((b, i) => {
    if (!(b.ox || b.oz || b.oy || b.vx || b.vz || b.vy)) return;
    b.vy -= 22 * dt; b.oy += b.vy * dt; if (b.oy < 0) { b.oy = 0; b.vy *= -0.35; if (Math.abs(b.vy) < 0.4) b.vy = 0; }
    const grounded = b.oy < 0.05, kk = grounded ? 3.2 : 0.6, damp = grounded ? 2.6 : 0.4;
    b.vx += (-kk * b.ox - damp * b.vx) * dt; b.vz += (-kk * b.oz - damp * b.vz) * dt; b.ox += b.vx * dt; b.oz += b.vz * dt;
    if (Math.abs(b.ox) + Math.abs(b.oz) + b.oy + Math.abs(b.vx) + Math.abs(b.vz) + Math.abs(b.vy) < 0.004) b.ox = b.oz = b.oy = b.vx = b.vz = b.vy = 0;
    mesh.setMatrixAt(i, _m.compose(_p.set(b.hx + b.ox, 0.3 + b.oy, b.hz + b.oz), _q.identity(), _s.set(0.27, 0.27, 0.27))); moved = true;
  });
  if (moved) mesh.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── start
function startGame() {
  if (started) return;
  started = true; Sound.init();
  showOverlay('intro', false);
  canvas.focus();
  setTimeout(() => toast('You are an <b>iPSC</b>. Swim into growth factors to pick a fate, or find my projects around the organoid.', { color: '#46ff8f', ms: 5200 }), 1600);
}
$('#start').onclick = startGame;
$('#skip').onclick = () => { startGame(); showOverlay('list'); };

async function boot() {
  try { await Promise.race([document.fonts.load('400 150px Audiowide'), new Promise((r) => setTimeout(r, 2500))]); } catch {}
  buildBeads();
  floorText('Biomedical scientist · founder · maker', 0, 0.6, { size: 1.5, color: '#c9d0ff', opacity: 0.38, weight: 700, font: 'Arial' });
  for (const [k, z] of Object.entries(ZONES)) { const zp = zonePos(k); floorText(z.name, zp.x, zp.z, { size: 3.2, color: z.color, opacity: 0.22 }); }
  floorText('hold & drag to swim', 0, 15.5, { size: 1.1, color: '#ffffff', opacity: 0.2, weight: 700, font: 'Arial' });
  renderFate();
  requestAnimationFrame((n) => { last = n; requestAnimationFrame(frame); });
  window.__organoidReady = true;
  $('#start').disabled = false; $('#start').textContent = 'Start swimming';
  $('#loadmsg').textContent = coarse ? 'Hold and drag to swim. Tap your cell to poke it.' : 'Tip: turn the sound on, it has its own soundtrack.';
  if (coarse) $('#hint').innerHTML = 'Hold &amp; drag to swim · tap your cell to poke it';
}
renderFate();
boot();

// handles for automated checks
window.__organoid = { sound: Sound, P, fate, commit: (k) => commit(k), reprogram, poke, swimTo: (id) => swimTo(PROJECTS.find((p) => p.id === id)), teleport: (x, z) => { P.x = x; P.z = z; cam.look.set(x, 0.6, z); }, zoom: (d) => { cam.dT = d; cam.d = d; }, start: startGame };
}
