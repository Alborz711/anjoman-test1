/* صحنهٔ سه‌بعدی «گل یا پوچ» — بازیکنان Mixamo (همان آدمک‌های والیبال) */
import * as THREE from "three";
import { GLTFLoader } from "../volleyball/lib/jsm/GLTFLoader.js";

const ASSET = "../volleyball/assets/";
const MODELS = ["Ch42", "Ch02", "Ch38", "Ch47"]; // مرد، زن، مرد، زن
const TEAM_ORDER = [[0, 1, 2, 3], [2, 3, 0, 1]];
const norm = (n) => n.replace(/^mixamorig\d*/, "");
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const V3 = THREE.Vector3, Q = THREE.Quaternion;
const _v1 = new V3(), _v2 = new V3(), _v3 = new V3(), _v4 = new V3(), _v5 = new V3();
const _q1 = new Q(), _q2 = new Q(), _q3 = new Q(), _q4 = new Q(), _e = new THREE.Euler();
const FING = ["Index", "Middle", "Ring", "Pinky"];
/* عکس واقعی دست‌ها: اندازه (متر) و جای مچ از پایین تصویر */
const HK = 1.4;
const PH = { open: { h: 0.222, wr: 0.146, up: 0.056 }, fist: { h: 0.168, wr: 0.193, up: 0.043 } };
const TEX = {};

let R, S, C, clock, wrap, canvas, overlay;
let chars = [], clips = {}, ready = false, loading = null, failed = false;
let N = 3, team = 0, vis = [], hands = [], ringColor = 0xffb400, mode = "play", raf = 0, W = 0, H = 0;
let flowers = [], lastDir = "";

function prepClip(clip, srcRestY) {
  const c = clip.clone();
  c.tracks = c.tracks.filter((t) => t.name.endsWith(".quaternion") || /Hips\.position$/.test(t.name)).map((t) => { const i = t.name.lastIndexOf("."); t.name = norm(t.name.slice(0, i)) + t.name.slice(i); return t; });
  c.userData = { srcRestY };
  return c;
}
function restOf(g) { let y = null; g.scene.traverse((o) => { if (y === null && norm(o.name) === "Hips") y = o.position.y; }); return y || 1; }

class Char {
  constructor(g, k) {
    this.root = g.scene; this.k = k;
    this.root.traverse((o) => { if (o.isBone) o.name = norm(o.name); if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; if (o.material) { o.material.metalness = 0; o.material.roughness = Math.max(0.5, o.material.roughness || 0.6); } } });
    this.b = {}; this.rest = {};
    this.root.traverse((o) => { if (o.isBone && !this.b[o.name]) { this.b[o.name] = o; this.rest[o.name] = o.quaternion.clone(); } });
    this.hipsY = this.b.Hips.position.y;
    this.mixer = new THREE.AnimationMixer(this.root);
    this.act = {};
    for (const n in clips) {
      const src = clips[n], c = src.clone(), k2 = this.hipsY / src.userData.srcRestY, hx = this.b.Hips.position.x, hz = this.b.Hips.position.z;
      c.tracks.forEach((t) => { if (t.name === "Hips.position") { const v = t.values; for (let j = 0; j < v.length; j += 3) { v[j] = hx; v[j + 1] *= k2; v[j + 2] = hz; } } });
      const a = this.mixer.clipAction(c); a.play(); a.setEffectiveWeight(n === "idle" ? 1 : 0); this.act[n] = a;
    }
    this.act.idle.time = Math.random() * this.act.idle.getClip().duration;
    if (this.act.win) { this.act.win.setLoop(THREE.LoopRepeat); }
    if (this.act.lose) { this.act.lose.setLoop(THREE.LoopOnce); this.act.lose.clampWhenFinished = true; }
    this.tell = null; this.trem = null; this.head = { x: 0, y: 0 }; this.idleHead = { x: 0, y: 0, t: 0 };
    this.open = [0, 0]; this.openT = [0, 0];
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false }));
    this.ring.rotation.x = -Math.PI / 2; this.ring.position.y = 0.012;
    this.root.add(this.ring);
    this.spr = [0, 1].map((h) => { const m = new THREE.SpriteMaterial({ map: TEX["fist-" + h], transparent: true, depthTest: false }); const sp = new THREE.Sprite(m); sp.renderOrder = 10; sp.visible = false; return sp; });
  }
  /* دست Mixamo پنهان می‌شود و عکس واقعی دست جایش می‌نشیند */
  photos(show) {
    for (let h = 0; h < 2; h++) {
      const s = h === 0 ? "Right" : "Left", hb = this.b[s + "Hand"], sp = this.spr[h];
      hb.scale.setScalar(show ? 0.001 : 1);
      sp.visible = show && this.root.visible;
      if (!sp.visible) continue;
      const o = this.openT[h], kind = o > 0.5 ? "open" : "fist", P = PH[kind], tex = TEX[kind + "-" + h];
      if (sp.material.map !== tex) { sp.material.map = tex; sp.material.needsUpdate = true; }
      const pop = 1 - 0.22 * (1 - Math.abs(2 * o - 1));
      const hh = P.h * HK * pop, ww = hh * tex.image.width / tex.image.height;
      sp.center.set(0.5, P.wr); sp.scale.set(ww, hh, 1);
      hb.getWorldPosition(sp.position); sp.position.z += 0.06;
    }
  }
  aim(bn, cn, dir, w) {
    const b = this.b[bn], c = this.b[cn]; if (!b || !c) return;
    const bp = b.getWorldPosition(_v1), cp = c.getWorldPosition(_v2), cur = _v3.copy(cp).sub(bp).normalize();
    _q1.setFromUnitVectors(cur, _v4.copy(dir).normalize());
    b.getWorldQuaternion(_q2); _q3.copy(_q1).multiply(_q2);
    b.parent.getWorldQuaternion(_q4); _q4.invert().multiply(_q3);
    b.quaternion.slerp(_q4, w); b.updateMatrixWorld(true);
  }
  pose(dt, t) {
    const side = [["Right", -1], ["Left", 1]];
    const winW = this.act.win ? this.act.win.getEffectiveWeight() : 0, loseW = this.act.lose ? this.act.lose.getEffectiveWeight() : 0;
    const w = clamp(1 - winW - loseW, 0, 1);
    if (w <= 0.01) return;
    for (let h = 0; h < 2; h++) {
      const [s, sx] = side[h];
      this.openT[h] += ((this.open[h] ? 1 : 0) - this.openT[h]) * Math.min(1, dt * 7);
      const o = this.openT[h];
      let tx = 0, ty = 0;
      if (this.trem && this.trem.h === h && this.trem.t < this.trem.d) { tx = Math.sin(t * 61 + h) * 0.035; ty = Math.cos(t * 47) * 0.03; }
      this.aim(s + "Arm", s + "ForeArm", _v5.set(sx * 0.3, -0.55, 0.75), w);
      this.aim(s + "ForeArm", s + "Hand", _v5.set(-sx * 0.05 + tx, 1 + ty, 0.5), w);
      const hb = this.b[s + "Hand"];
      if (hb) {
        _q1.copy(this.rest[s + "Hand"]);
        _q2.setFromAxisAngle(_v1.set(0, 1, 0), -sx * Math.PI * o * 0.95); _q1.multiply(_q2);
        _q2.setFromAxisAngle(_v1.set(1, 0, 0), 0.15 * (1 - o) + 0.35 * o); _q1.multiply(_q2);
        /* مشت بسته: دست به اندازهٔ یک‌چهارم دور می‌چرخد تا انگشت‌های جمع‌شده رو به بیننده باشد */
        _q2.setFromAxisAngle(_v1.set(0, 1, 0), -sx * 1.57 * (1 - o)); _q1.multiply(_q2);
        hb.quaternion.slerp(_q1, w);
      }
      const curl = (1 - o);
      FING.forEach((f, fi) => {
        for (let j = 1; j <= 3; j++) {
          const bn = s + "Hand" + f + j, b = this.b[bn]; if (!b) continue;
          _q1.copy(this.rest[bn]);
          _q2.setFromAxisAngle(_v1.set(1, 0, 0), curl * (j === 1 ? 1.65 : j === 2 ? 1.95 : 1.35)); _q1.multiply(_q2);
          b.quaternion.slerp(_q1, w);
        }
      });
      for (let j = 1; j <= 3; j++) {
        const bn = s + "HandThumb" + j, b = this.b[bn]; if (!b) continue;
        _q1.copy(this.rest[bn]);
        const TH = [-0.6, 0.5, -0.9, 0.3];
        _q2.setFromAxisAngle(_v1.set(0, 0, 1), sx * curl * (j === 1 ? TH[0] : TH[2])); _q1.multiply(_q2);
        _q2.setFromAxisAngle(_v1.set(1, 0, 0), curl * (j === 1 ? TH[1] : TH[3])); _q1.multiply(_q2);
        b.quaternion.slerp(_q1, w);
      }
    }
    /* سر: نگاه‌های عادی + لو دادن */
    const I = this.idleHead; I.t -= dt;
    if (I.t <= 0) { I.t = 1.5 + Math.random() * 3; I.x = (Math.random() - 0.5) * 0.12; I.y = (Math.random() - 0.5) * 0.4; }
    let gx = I.x, gy = I.y;
    const T = this.tell;
    if (T && T.t < T.d) {
      T.t += dt;
      if (T.kind === "look") { gx = 0.45; gy = T.h === 0 ? -0.35 : 0.35; }
      else if (T.kind === "nerv") { gx = 0.1; gy = Math.sin(t * 20) * 0.12; }
      else if (T.kind === "glance") { gx = 0.05; gy = T.dir * 0.55; }
      else if (T.kind === "proud") { gx = -0.2; gy = 0; }
    }
    this.head.x += (gx - this.head.x) * Math.min(1, dt * 6); this.head.y += (gy - this.head.y) * Math.min(1, dt * 6);
    const hd = this.b.Head;
    if (hd) { _e.set(this.head.x, this.head.y, 0); _q1.setFromEuler(_e); hd.quaternion.multiply(_q1); }
    if (T && T.kind === "proud" && T.t < T.d && this.b.Spine2) { _e.set(-0.12, 0, 0); _q1.setFromEuler(_e); this.b.Spine2.quaternion.multiply(_q1); }
    if (this.trem) this.trem.t += dt;
  }
  palm(h, out) {
    const s = h === 0 ? "Right" : "Left";
    const P = this.openT[h] > 0.5 ? PH.open : PH.fist;
    this.b[s + "Hand"].getWorldPosition(out); out.y += P.up * HK; out.z += 0.08;
    return out;
  }
}

function makeFlower() {
  const outer = new THREE.Group(), g = new THREE.Group(); g.rotation.x = 1.45; outer.add(g);
  const pm = new THREE.MeshStandardMaterial({ color: 0xe01a3c, roughness: 0.55, emissive: 0x2a0008, emissiveIntensity: 0.25 });
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 10), pm);
    const a = (i / 6) * Math.PI * 2; p.position.set(Math.cos(a) * 0.036, 0.004, Math.sin(a) * 0.036); p.scale.set(1.5, 0.35, 0.8); p.rotation.y = -a; p.rotation.z = 0.25;
    g.add(p);
  }
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.018, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffb400, roughness: 0.6 }));
  c.position.y = 0.012; c.scale.y = 0.7; g.add(c);
  const lm = new THREE.MeshStandardMaterial({ color: 0x1f9e5a, roughness: 0.6 });
  [-0.6, 2.4].forEach((a) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 6), lm); l.scale.set(1.8, 0.25, 0.7); l.position.set(Math.cos(a) * 0.06, -0.004, Math.sin(a) * 0.06); l.rotation.y = -a; g.add(l); });
  outer.traverse((o) => { o.renderOrder = 11; if (o.material) { o.material.depthTest = false; o.material.transparent = true; } });
  outer.visible = false; outer.scale.setScalar(0.001);
  return outer;
}

function carpetTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d");
  const cols = ["#1d3fbb", "#00b3a4", "#ffb400", "#ff3d6e", "#fff4dc"];
  x.fillStyle = "#b8213f"; x.fillRect(0, 0, 512, 512);
  for (let r = 250, i = 0; r > 10; r -= 22, i++) { x.beginPath(); x.arc(256, 256, r, 0, Math.PI * 2); x.fillStyle = cols[i % cols.length]; x.globalAlpha = i % 2 ? 0.9 : 0.75; x.fill(); }
  x.globalAlpha = 1;
  for (let k = 0; k < 16; k++) { x.save(); x.translate(256, 256); x.rotate((k / 16) * Math.PI * 2); x.fillStyle = k % 2 ? "#fff4dc" : "#ffb400"; x.beginPath(); x.moveTo(0, -60); x.quadraticCurveTo(22, -130, 0, -205); x.quadraticCurveTo(-22, -130, 0, -60); x.fill(); x.restore(); }
  x.beginPath(); x.arc(256, 256, 50, 0, Math.PI * 2); x.fillStyle = "#1d3fbb"; x.fill();
  x.beginPath(); x.arc(256, 256, 26, 0, Math.PI * 2); x.fillStyle = "#ffb400"; x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function load(onProg) {
  if (loading) return loading;
  const L = new GLTFLoader(), got = {}, total = 2.7e6 * 4 + 5e5;
  const pr = (k) => (e) => { got[k] = e.loaded || 0; onProg && onProg(Math.min(0.99, Object.values(got).reduce((a, b) => a + b, 0) / total)); };
  const TL = new THREE.TextureLoader();
  const texP = Promise.all(["open-0", "open-1", "fist-0", "fist-1"].map((k) => TL.loadAsync("dast/" + k + ".webp").then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; TEX[k] = t; })));
  loading = Promise.all([texP, ...MODELS.map((m) => L.loadAsync(ASSET + m + ".glb", pr(m))), L.loadAsync(ASSET + "idle.glb", pr("idle")), L.loadAsync(ASSET + "victory.glb", pr("v")), L.loadAsync(ASSET + "defeated.glb", pr("d"))])
    .then((res) => {
      res.shift();
      clips.idle = prepClip(res[4].animations[0], restOf(res[4]));
      clips.win = prepClip(res[5].animations[0], restOf(res[5]));
      clips.lose = prepClip(res[6].animations[0], restOf(res[6]));
      setup();
      chars = res.slice(0, 4).map((g, i) => { const c = new Char(g, i); S.add(c.root); c.root.visible = false; c.spr.forEach((sp) => S.add(sp)); return c; });
      for (let i = 0; i < 8; i++) { const f = makeFlower(); S.add(f); flowers.push(f); }
      ready = true; onProg && onProg(1);
    }).catch((e) => { console.error(e); failed = true; onProg && onProg(-1); throw e; });
  return loading;
}

function setup() {
  wrap = document.createElement("div"); wrap.className = "stage3d";
  R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.outputColorSpace = THREE.SRGBColorSpace;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  canvas = R.domElement; wrap.appendChild(canvas);
  overlay = document.createElement("div"); overlay.className = "ovl"; wrap.appendChild(overlay);
  S = new THREE.Scene();
  S.add(new THREE.HemisphereLight(0xfff6e8, 0x7a5a8a, 2.2));
  const d = new THREE.DirectionalLight(0xffffff, 2.4); d.position.set(1.5, 4, 4); d.castShadow = true; d.shadow.mapSize.set(1024, 1024);
  Object.assign(d.shadow.camera, { left: -3, right: 3, top: 3, bottom: -1, near: 0.5, far: 12 }); S.add(d);
  const rim = new THREE.DirectionalLight(0x9fd8ff, 1.2); rim.position.set(-3, 2.5, -2); S.add(rim);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.6, 64), new THREE.MeshStandardMaterial({ map: carpetTexture(), roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
  C = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  clock = new THREE.Clock();
}

function layout() {
  vis = [];
  chars.forEach((c) => { c.root.visible = false; c.spr.forEach((sp) => { sp.visible = false; }); });
  const order = TEAM_ORDER[team];
  const sp = 0.66;
  for (let p = 0; p < N; p++) {
    const c = chars[order[p]]; c.root.visible = true;
    c.root.position.set((p - (N - 1) / 2) * sp * (document.documentElement.dir === "rtl" ? -1 : 1), 0, 0);
    c.root.rotation.y = 0; c.ring.material.color.setHex(ringColor);
    vis.push(c);
  }
  resize();
}
function resize() {
  if (!wrap) return;
  const w = wrap.clientWidth || 360, h = wrap.clientHeight || 360;
  if (w === W && h === H) return; W = w; H = h;
  R.setSize(w, h, false); C.aspect = w / h;
  const halfW = ((N - 1) * 0.66) / 2 + 0.52, top = 1.95, bot = mode === "play" ? 0.62 : 0.0;
  const cy = (top + bot) / 2;
  const vf = Math.tan((C.fov * Math.PI) / 360);
  const dV = (top - bot) / 2 / vf, dH = halfW / (vf * C.aspect);
  const dist = Math.max(dV, dH) + 0.2;
  C.position.set(0, cy + 0.25, dist); C.lookAt(0, cy, 0); C.updateProjectionMatrix();
}

const _p = new V3();
function project(v) { _p.copy(v).project(C); return { x: (_p.x * 0.5 + 0.5) * W, y: (-_p.y * 0.5 + 0.5) * H }; }

function frame() {
  raf = requestAnimationFrame(frame);
  if (!ready || !wrap.isConnected) return;
  resize();
  const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  let fi = 0;
  vis.forEach((c, p) => {
    const tw = mode === "win" ? 1 : 0, tl = mode === "lose" ? 1 : 0;
    const k = Math.min(1, dt * 4);
    c.act.win.setEffectiveWeight(c.act.win.getEffectiveWeight() + (tw - c.act.win.getEffectiveWeight()) * k);
    c.act.lose.setEffectiveWeight(c.act.lose.getEffectiveWeight() + (tl - c.act.lose.getEffectiveWeight()) * k);
    c.act.idle.setEffectiveWeight(Math.max(0, 1 - c.act.win.getEffectiveWeight() - c.act.lose.getEffectiveWeight()));
    c.mixer.update(dt);
    c.root.updateMatrixWorld(true);
    const hs = hands[p] || [{}, {}];
    c.open[0] = !!hs[0].open; c.open[1] = !!hs[1].open;
    c.pose(dt, t + p);
    c.root.updateMatrixWorld(true);
    c.photos(mode === "play");
    for (let h = 0; h < 2; h++) {
      const f = flowers[fi++]; const show = !!hs[h].flower && mode === "play";
      if (show) {
        c.palm(h, f.position); f.position.z += 0.03; f.visible = true;
        f.userData.s = Math.min(1, (f.userData.s || 0) + dt * 3); f.scale.setScalar(Math.max(0.001, 1.5 * f.userData.s * c.openT[h])); f.rotation.y = Math.sin(t * 1.3 + h) * 0.35;
      } else { f.userData.s = Math.max(0, (f.userData.s || 0) - dt * 5); f.scale.setScalar(Math.max(0.001, 1.5 * f.userData.s)); if (f.userData.s <= 0) f.visible = false; }
    }
  });
  for (; fi < flowers.length; fi++) flowers[fi].visible = false;
  R.render(S, C);
  /* جای دکمه‌های دست و نام‌ها روی صحنه */
  overlay.querySelectorAll("[data-p][data-h]").forEach((el) => {
    const c = vis[+el.dataset.p]; if (!c) return;
    const q = project(c.palm(+el.dataset.h, _v5));
    el.style.transform = "translate(" + (q.x - el.offsetWidth / 2).toFixed(1) + "px," + (q.y - el.offsetHeight / 2).toFixed(1) + "px)";
  });
  overlay.querySelectorAll("[data-tag]").forEach((el) => {
    const c = vis[+el.dataset.tag]; if (!c) return;
    const hp = c.b.Head.getWorldPosition(_v5); hp.y += 0.24;
    const q = project(hp);
    el.style.transform = "translate(" + (q.x - el.offsetWidth / 2).toFixed(1) + "px," + (q.y - el.offsetHeight).toFixed(1) + "px)";
  });
}

window.GP3D = {
  load,
  get ready() { return ready; },
  get failed() { return failed; },
  mount(slot) { if (!ready) return null; slot.appendChild(wrap); W = H = 0; if (!raf) frame(); return overlay; },
  setTeam(tm, n, color, m) { const dir = document.documentElement.dir, ch = tm !== team || n !== N || (m && m !== mode) || dir !== lastDir; lastDir = dir; if (m && m !== mode) chars.forEach((c) => { c.act.win.time = 0; c.act.lose.reset(); c.act.lose.play(); c.act.lose.setEffectiveWeight(0); }); team = tm; N = n; ringColor = color; if (m) mode = m; if (ch || !vis.length) layout(); else vis.forEach((c) => c.ring.material.color.setHex(color)); W = 0; },
  setHands(arr) { hands = arr; },
  tell(p, kind, ms, h) { const c = vis[p]; if (!c) return; c.tell = { kind, t: 0, d: (ms || 1200) / 1000, h: h || 0, dir: Math.random() < 0.5 ? -1 : 1 }; },
  tremble(p, h, ms) { const c = vis[p]; if (!c) return; c.trem = { h, t: 0, d: (ms || 900) / 1000 }; },
  overlay() { return overlay; },
  get debug() { return { C, R, S, vis }; }
};
