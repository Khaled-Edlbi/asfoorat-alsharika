/* المشهد: المكتب والأثاث والشخصيات والتنقل */
const V3 = THREE.Vector3, canvas = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9fd8ec);
const cam = new THREE.PerspectiveCamera(68, 1, .05, 90); cam.rotation.order = 'YXZ';
const mats = {}, mat = (c, o) => o ? new THREE.MeshLambertMaterial({ color: c, ...o }) : (mats[c] ||= new THREE.MeshLambertMaterial({ color: c }));
const mesh = (g, c, x, y, z, par = scene, sh = 1) => { const m = new THREE.Mesh(g, c.isMaterial ? c : mat(c)); m.position.set(x, y, z); m.castShadow = !!sh; m.receiveShadow = true; par.add(m); return m; };
const box = (w, h, d, c, x, y, z, par, sh) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, par, sh);
const cyl = (a, b, h, c, x, y, z, par, n = 14) => mesh(new THREE.CylinderGeometry(a, b, h, n), c, x, y, z, par);
const ball = (r, c, x, y, z, par, n = 14) => mesh(new THREE.SphereGeometry(r, n, Math.ceil(n * .7)), c, x, y, z, par);
const HX = 18, HZ = 13, H = 3.3;
const solids = [], solid = (x, z, w, d) => solids.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);

const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const FONT = '"Baloo Bhaijaan 2",Tahoma,Arial';
const sign = (w, h, bg, fg, lines, px) => paint(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.font = `800 ${px}px ${FONT}`; lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * px * 1.25)); });

/* الإضاءة */
const hemi = new THREE.HemisphereLight(0xfff8ec, 0xc9a98a, 2.3); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0cf, 2.1); sun.position.set(-9, 16, -19); sun.target.position.set(0, 0, 0); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -23, right: 23, top: 19, bottom: -19, near: 1, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight(0xffffff, .75); fill.position.set(4, 6, 12); scene.add(fill);

/* الأرض والجدران */
{
  const W = HX * 2, L = HZ * 2, cream = 0xffe9c4, cor = 0xe8694a;
  const carpet = paint(512, 512, g => { g.fillStyle = '#2b8a8c'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#267f82'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 128, j * 128, 128, 128); });
  carpet.wrapS = carpet.wrapT = THREE.RepeatWrapping; carpet.repeat.set(W / 4, L / 4);
  const f = mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshLambertMaterial({ map: carpet }), 0, 0, 0, scene, 0); f.rotation.x = -Math.PI / 2;
  const c = mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshBasicMaterial({ color: 0xf6e8cd }), 0, H, 0, scene, 0); c.rotation.x = Math.PI / 2;
  box(.3, H, L, cream, -HX - .15, H / 2, 0, scene, 0); box(.3, H, L, cor, HX + .15, H / 2, 0, scene, 0); box(W, H, .3, cream, 0, H / 2, HZ + .15, scene, 0);
  box(W, .9, .3, cream, 0, .45, -HZ - .15, scene, 0); box(W, .5, .3, cream, 0, H - .25, -HZ - .15, scene, 0);
  for (let x = -HX; x <= HX; x += 3) box(.22, H, .34, 0xffffff, x, H / 2, -HZ - .15);
  box(W, .08, .5, 0xffffff, 0, .92, -HZ + .05);
  for (const z of [HZ - .02, -HZ + .02]) box(W, .14, .06, 0xffffff, 0, .07, z, scene, 0);
  for (const x of [-HX + .02, HX - .02]) box(.06, .14, L, 0xffffff, x, .07, 0, scene, 0);
  for (const x of [-12, -4, 4, 12]) for (const z of [-9.5, -4, 1, 6, 10.8]) { box(2.6, .05, .5, new THREE.MeshBasicMaterial({ color: 0xfffdf0 }), x, H - .03, z, scene, 0); box(2.75, .04, .65, 0xd9cfb8, x, H - .015, z, scene, 0); }
  /* أعمدة تكسر المساحة الواسعة */
  for (const x of [-15.2, 12.7]) { box(.5, H, .5, 0xffffff, x, H / 2, 8.6); solid(x, 8.6, .5, .5); }
}
/* المدينة خلف النوافذ */
const skyC = [[0, 0xa5dcf0], [.6, 0x9fd3ea], [.85, 0xffc98a], [1, 0xf08a6c]].map(([t, c]) => [t, new THREE.Color(c)]);
{
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const d = i % 3, h = 4 + r() * 13, w = 2.5 + r() * 3; const b = box(w, h, 2, new THREE.MeshBasicMaterial({ color: [0x6fa8bd, 0x86bccf, 0x9fcfde][d], fog: false }), -54 + i * 2.35, h / 2 - 8, -29 - d * 7, scene, 0); b.receiveShadow = false; for (let y = 1; y < h - 1; y += 1.5) if (r() > .35) { const q = box(w * .6, .4, .05, new THREE.MeshBasicMaterial({ color: 0xfff2c0 }), b.position.x, y - 8, b.position.z + 1.02, scene, 0); q.receiveShadow = false; } }
}
function setDay(t) { let i = 0; while (i < skyC.length - 2 && t > skyC[i + 1][0]) i++; const [a, ca] = skyC[i], [b, cb] = skyC[i + 1]; scene.background.copy(ca).lerp(cb, Math.min(1, (t - a) / (b - a))); sun.color.set(0xfff0cf).lerp(new THREE.Color(0xff9a5a), Math.max(0, (t - .5) * 2)); sun.position.x = -11 + t * 24; }

const tall = []; /* ما يحجب الرؤية والواقف خلفه */
const plant = (x, z, s = 1, hide = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); cyl(.3, .22, .5, 0xf6f3ec, 0, .25, 0, g); cyl(.26, .26, .04, 0x5b3d2b, 0, .5, 0, g); for (let i = 0; i < 9; i++) { const a = i * 2.4, l = mesh(new THREE.SphereGeometry(.34, 8, 6), i % 2 ? 0x3c9152 : 0x4fae5f, Math.cos(a) * .24, .85 + (i % 5) * .19, Math.sin(a) * .24, g); l.scale.set(.42, 1.25, .16); l.rotation.set(Math.sin(a) * .7, -a, -Math.cos(a) * .6); } if (hide) { solid(x, z, .6 * s, .6 * s); const w = .42 * s; tall.push([x - w, z - w, x + w, z + w]); } };

/* المكاتب */
const DESKS = []; const wood = 0xe3b27a, wood2 = 0xc98f56;
for (const [x, z] of [...[-7.4, -2.8, 1.8, 6.4].flatMap(z => [-13, -8.4, -3.8, .8, 5.4, 10].map(x => [x, z])), [9.9, 11.3]]) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(2.2, .07, 1, wood, 0, .75, 0, g); box(2.1, .5, .05, 0xfff4dd, 0, .48, .42, g); for (const k of [-1, 1]) box(.06, .74, .9, wood2, k * 1.04, .37, 0, g);
  box(.5, .5, .6, 0xf6f3ec, .7, .3, -.08, g); for (const y of [.17, .4]) box(.18, .03, .02, 0x8a8580, .7, y, -.39, g);
  /* الشاشة جانبًا كي يبقى الوجه ظاهرًا */
  const m = new THREE.Group(); m.position.set(-.72, .79, .02); m.rotation.y = .5; g.add(m); box(.62, .4, .04, 0x2a3440, 0, .33, 0, m); box(.56, .34, .01, new THREE.MeshBasicMaterial({ color: 0x9fe0ee }), 0, .33, -.026, m, 0); box(.06, .16, .05, 0x2a3440, 0, .08, .01, m); box(.26, .02, .18, 0x2a3440, 0, .01, 0, m);
  box(.5, .02, .17, 0xf6f3ec, -.12, .795, -.2, g); 
  const ch = new THREE.Group(); ch.position.set(0, 0, -.98); g.add(ch); const cc = [0xe8694a, 0xffc93c, 0x31506e, 0x3f9b4f, 0x8250b8, 0xd9774a][Math.round((x + 13) / 4.6)]; box(.52, .09, .5, cc, 0, .46, 0, ch); box(.5, .55, .07, cc, 0, .86, -.27, ch); cyl(.04, .04, .4, 0x55606b, 0, .24, 0, ch); cyl(.28, .3, .05, 0x55606b, 0, .05, 0, ch, 5);
  const plate = mesh(new THREE.PlaneGeometry(.84, .24), new THREE.MeshLambertMaterial({ color: 0xffffff }), 0, .55, .455, g, 0);
  const slot = new THREE.Group(); slot.position.set(.2, .79, .28); g.add(slot);
  const kit = new THREE.Group(); kit.position.set(0, .79, 0); g.add(kit); solid(x, z, 2.2, 1); DESKS.push({ x, z, plate, slot, kit, seat: new V3(x, 0, z - .98) });
  if (z > -5) { box(2.6, 1.25, .08, cc, x, .63, z - 2, scene); box(2.66, .05, .12, 0xffffff, x, 1.27, z - 2); solid(x, z - 2, 2.6, .12); }
}
const MINE = DESKS.pop(); /* مكتب اللاعب */
/* ركن القهوة */
box(5.6, .9, .7, 0xe8694a, -13.4, .45, -12.55); box(5.7, .06, .76, 0xffffff, -13.4, .93, -12.55); solid(-13.4, -12.55, 5.7, .8);
{ box(.5, .6, .45, 0x2a3440, -14, 1.26, -12.6); box(.3, .06, .3, 0x9a9a9a, -14, 1.0, -12.45); cyl(.09, .07, .15, 0xffffff, -14, 1.1, -12.4); for (let i = 0; i < 4; i++) cyl(.06, .05, .12, [0xffc93c, 0xffffff, 0x2f6fd0, 0xe4573d][i], -15.6 + i * .22, 1.02, -12.5); }
box(1, 2, .8, 0xf0ede4, -17.35, 1, -11.3); box(.04, .6, .05, 0x8a8580, -16.83, 1.4, -11.05); solid(-17.35, -11.3, 1.05, .85);
/* الاستراحة */
{ const r = mesh(new THREE.CircleGeometry(2.4, 36), 0xffc93c, 15, .012, 4, scene, 0); r.rotation.x = -Math.PI / 2; const r2 = mesh(new THREE.CircleGeometry(1.7, 36), 0xffe08a, 15, .02, 4, scene, 0); r2.rotation.x = -Math.PI / 2;
  const s = 0x31506e, X = 17.3; box(.95, .42, 2.6, s, X, .27, 4); box(.28, .95, 2.6, s, X + .45, .5, 4); for (const k of [-1, 1]) box(.95, .65, .26, s, X, .36, 4 + k * 1.35); box(.2, .4, .45, 0xffc93c, X + .15, .66, 3.3).rotation.z = .25; box(.2, .4, .45, 0xe8694a, X + .15, .66, 4.7).rotation.z = .25; solid(X + .1, 4, 1.1, 3);
  cyl(.5, .5, .06, wood, 15.7, .42, 6.4, scene, 24); cyl(.06, .2, .4, 0x55606b, 15.7, .2, 6.4); solid(15.7, 6.4, .8, .8); }
/* الطابعة والمبرد والرفوف والاستقبال */
box(.9, .55, .8, 0x8a96a0, -17.4, .28, 6); box(.85, .45, .75, 0xf0ede4, -17.4, .78, 6); solid(-17.4, 6, 1, .9);
box(.42, 1, .42, 0xf0ede4, 17.6, .5, -3.5); cyl(.19, .19, .42, new THREE.MeshLambertMaterial({ color: 0x6cc4ea, transparent: true, opacity: .75 }), 17.6, 1.22, -3.5); solid(17.6, -3.5, .5, .5);
for (const z of [-6.6, -4.6, -2.6]) { const g = new THREE.Group(); g.position.set(-17.75, 0, z); scene.add(g); box(.4, 2.1, 1.7, wood2, 0, 1.05, 0, g); for (let y = 0; y < 4; y++) { box(.3, .4, 1.56, 0x8d5e36, .07, .32 + y * .49, 0, g, 0); let k = -.7; for (let i = 0; k < .6; i++) { const w = .07 + (i * 7 + y * 3) % 4 * .02, h = .26 + (i * 5 + y) % 3 * .04; if ((i + y * 2) % 7) box(.22, h, w - .01, [0xe4573d, 0x2f6fd0, 0xffc93c, 0xf6f3ec, 0x3f9b4f, 0x8250b8][(i * 5 + y) % 6], .13, .13 + y * .49 + h / 2, k + w / 2, g, 0); k += w; } } solid(-17.75, z, .5, 1.75); }
box(3.4, 1, .6, 0x31506e, -5.2, .5, 10.3); box(3.6, .07, .75, 0xffffff, -5.2, 1.04, 10.3); solid(-5.2, 10.3, 3.6, .75); box(.42, .02, .3, 0xf3e2b8, -6.1, 1.09, 10.35).rotation.y = .1; box(.36, .01, .25, 0xffffff, -6.1, 1.105, 10.35).rotation.y = .1; cyl(.09, .11, .2, 0xffc93c, -5.1, 1.17, 10.25);
/* الباب والساعة */
box(1.5, 2.4, .1, wood2, 0, 1.2, HZ - .03); box(1.25, 2.25, .08, 0x31506e, 0, 1.12, HZ - .08); ball(.05, 0xffc93c, .5, 1.05, HZ - .16);
const clockT = new THREE.Group(); clockT.position.set(HX - .03, 2.45, 0); clockT.rotation.y = -Math.PI / 2; scene.add(clockT);
{ const r = cyl(.42, .42, .06, 0x2a3440, 0, 0, 0, clockT, 30); r.rotation.x = Math.PI / 2; const w = cyl(.37, .37, .07, 0xffffff, 0, 0, 0, clockT, 30); w.rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; box(.025, .06, .01, 0x2a3440, Math.sin(a) * .31, Math.cos(a) * .31, .04, clockT, 0).rotation.z = -a; } }
const hand = (l, w, c) => { const g = new THREE.Group(); g.position.z = .05; g.userData.live = 1; clockT.add(g); box(w, l, .012, c, 0, l / 2, 0, g, 0); return g; }, hH = hand(.19, .035, 0x2a3440), hM = hand(.28, .022, 0xe4573d);
const setClock = m => { hM.rotation.z = -m % 60 * Math.PI / 30; hH.rotation.z = -m / 720 * Math.PI * 2; };
function posters() {
  const put = (t, w, h, x, y, z, ry) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); box(w + .1, h + .1, .04, 0xffffff, 0, 0, 0, g, 0); mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t }), 0, 0, .025, g, 0); };
  put(sign(640, 320, '#0f5c63', '#ffe08a', ['للجدران آذان', 'وللطابعة أيضًا'], 66), 2.6, 1.3, HX - .04, 1.95, 4, -Math.PI / 2);
  put(sign(400, 520, '#ffc93c', '#1d2b3a', ['موظف', 'الشهر', '؟'], 96), .9, 1.17, -HX + .04, 1.9, 9.6, Math.PI / 2);
  put(sign(800, 400, '#ffffff', '#2f6fd0', ['اجتماع اليوم: لماذا', 'نجتمع كل يوم؟'], 72), 2.8, 1.4, -5.4, 1.9, HZ - .05, Math.PI);
  put(sign(520, 400, '#e4573d', '#ffffff', ['الثلاجة ليست', 'مكانًا آمنًا'], 72), 1.3, 1, 5, 1.9, HZ - .05, Math.PI);
  put(sign(520, 400, '#31506e', '#ffc93c', ['اسقِ النبتة', 'لا الشائعات'], 72), 1.5, 1.15, HX - .04, 1.9, -5.4, -Math.PI / 2);
  mesh(new THREE.PlaneGeometry(1.2, .36), new THREE.MeshLambertMaterial({ map: sign(480, 144, '#31506e', '#ffffff', ['مكتب المدير'], 76) }), 15.35, 2.68, -7.94, scene, 0);
}
for (const [x, z, s] of [[-10.6, -10.6], [-.6, -11.2], [7.8, -10.8], [15.6, -5.6], [13, 1.4], [17.2, 8.2, 1.2], [-17.2, 12, 1.2], [17.2, 12, 1.1], [-15.4, 4.2], [-15.6, -.4], [2.6, 12.2, .9], [-9.6, 9.4], [7.4, 9.6], [12.8, 6.2], [17.2, -12.3, 1.1], [-15.6, -8.7]]) plant(x, z, s || 1);

/* مكتب المدير: غرفة زجاجية في الزاوية، بابها مفتوح والجميع يرى من يدخل */
const MGR = { x: 15.3, z: -10.7, seat: new V3(15.3, 0, -11.7), front: [15.3, -9.35] };
{ const gl = new THREE.MeshLambertMaterial({ color: 0xcfeef5, transparent: true, opacity: .28, depthWrite: false }), fr = 0x31506e;
  const wall = (x, z, w, d) => { box(w, .75, d, fr, x, .375, z); box(w > d ? w : .05, 1.75, w > d ? .05 : d, gl, x, 1.62, z, scene, 0); box(w + .02, .09, d + .02, 0xffffff, x, 2.52, z); solid(x, z, w, d); };
  wall(13.65, -8, 2.1, .12); wall(17, -8, 2, .12); wall(12.6, -10.5, .12, 5);
  for (const x of [12.6, 14.7, 16]) box(.13, 2.55, .13, 0xffffff, x, 1.27, -8); box(1.4, .42, .1, fr, 15.35, 2.68, -8);
  const r = mesh(new THREE.PlaneGeometry(4, 3.6), 0xe4573d, 15.3, .013, -10.4, scene, 0); r.rotation.x = -Math.PI / 2;
  const g = new THREE.Group(); g.position.set(MGR.x, 0, MGR.z); scene.add(g); box(2.3, .09, 1, 0x7a4a2a, 0, .76, 0, g); box(2.1, .72, .08, 0x935c36, 0, .37, .4, g); for (const k of [-1, 1]) box(.4, .72, .85, 0x7a4a2a, k * .9, .36, 0, g);
  box(.66, .1, .56, 0x2a3440, 0, .46, -1, g); box(.66, .95, .1, 0x2a3440, 0, .98, -1.32, g); cyl(.05, .05, .4, 0x55606b, 0, .24, -1, g);
  cyl(.1, .13, .04, 0xffc93c, -.8, .82, .1, g); cyl(.02, .02, .3, 0xffc93c, -.8, .97, .1, g); const l = cyl(.07, .16, .15, 0x3f9b4f, -.8, 1.16, .1, g); box(.34, .05, .24, 0xffffff, .55, .83, .05, g).rotation.y = -.2; ball(.07, 0xe4573d, .95, .87, .25, g);
  solid(MGR.x, MGR.z, 2.3, 1); }
const SPOTS = [
  { n: 'آلة القهوة', p: [-14.2, -10.7] }, { n: 'النوافذ', p: [-4.6, -10.9] }, { n: 'النوافذ', p: [4, -10.9] }, { n: 'مبرد الماء', p: [15.6, -2.6] }, { n: 'ركن الاستراحة', p: [14.9, 3.8] },
  { n: 'الطابعة', p: [-15.8, 6.9] }, { n: 'الرفوف', p: [-15.9, -4.4] }, { n: 'الاستقبال', p: [5, 10.6] }, { n: 'الزاوية قرب الباب', p: [-11.8, 11] }
];

/* ما فوق المكتب */
function prop(kind, slot) {
  slot.clear(); const b = (w, h, d, c, x, y, z) => box(w, h, d, c, x, y, z, slot);
  ({
    candy() { cyl(.15, .1, .1, 0xffffff, 0, .05, 0, slot, 18); for (let i = 0; i < 9; i++) ball(.035, [0xe4573d, 0xffc93c, 0x2f6fd0, 0x3f9b4f][i % 4], Math.cos(i * 2.4) * .08, .11 + (i % 3) * .015, Math.sin(i * 2.4) * .08, slot, 8); },
    sign() { b(.5, .24, .02, 0xffc93c, 0, .13, 0).rotation.x = -.2; for (let i = 0; i < 2; i++) b(.36 - i * .1, .025, .01, 0x1d2b3a, 0, .17 - i * .07, .012 + i * .014).rotation.x = -.2; },
    trap() { b(.3, .02, .38, 0xe4573d, 0, .012, 0); b(.24, .006, .06, 0xffffff, 0, .025, -.08); b(.12, .004, .16, 0xffffff, .16, .03, .12).rotation.y = .4; },
    cat() { b(.26, .3, .02, 0x8d5e36, 0, .16, 0).rotation.x = -.15; b(.21, .25, .01, 0x9fd8ec, 0, .162, .014).rotation.x = -.15; ball(.055, 0xff9a4a, 0, .14, .035, slot, 10); for (const k of [-1, 1]) b(.03, .035, .01, 0xff9a4a, k * .032, .195, .035).rotation.z = k * .5; },
    frame() { b(.3, .03, .22, 0x8d5e36, 0, .02, 0).rotation.y = .3; b(.04, .02, .16, 0x5b3d2b, 0, .045, 0).rotation.y = .3; },
    sock() { b(.1, .05, .26, 0xd8392f, 0, .03, -.03); b(.2, .05, .1, 0xd8392f, .05, .03, .12); b(.11, .055, .04, 0xffffff, 0, .03, -.15); b(.16, .008, .12, 0xffffff, -.2, .008, .05).rotation.y = .3; },
    card() { b(.2, .012, .12, 0xffffff, 0, .01, 0).rotation.y = -.25; b(.15, .004, .02, 0x31506e, 0, .02, 0).rotation.y = -.25; },
    box() { b(.5, .3, .36, 0xc79a62, 0, .15, 0); b(.1, .2, .06, 0x3f9b4f, -.1, .36, 0); b(.16, .16, .04, 0xe4573d, .1, .34, .05); },
    book() { b(.26, .06, .34, 0xe4573d, 0, .03, 0).rotation.y = .2; b(.24, .05, .35, 0xffffff, .012, .03, .004).rotation.y = .2; b(.03, .01, .12, 0xffc93c, .02, .065, .1); },
    catalog() { b(.44, .02, .3, 0xffffff, 0, .012, 0); b(.18, .006, .13, 0xe4573d, -.11, .025, 0); b(.18, .006, .13, 0x2a3440, .11, .025, 0); },
    envelope() { b(.32, .016, .2, 0xf3e2b8, 0, .012, 0).rotation.y = .2; b(.08, .006, .05, 0xe4573d, .08, .024, -.03).rotation.y = .2; },
    fork() { b(.34, .02, .26, 0xffffff, 0, .012, 0); b(.02, .015, .22, 0xf0a0c0, .1, .03, .08).rotation.y = .5; ball(.025, 0xff7fb0, .15, .035, .17, slot); },
    tin() { cyl(.16, .16, .1, 0x2f6fd0, 0, .05, 0, slot, 20); cyl(.145, .145, .01, 0x1b3f78, 0, .102, 0, slot, 20); const l = cyl(.165, .165, .02, 0xffc93c, .2, .1, .05, slot, 20); l.rotation.z = 1.1; },
    papers() { for (let i = 0; i < 6; i++) b(.24, .012, .33, 0xffffff, 0, .008 + i * .013, 0).rotation.y = i * .05 - .1; for (let i = 0; i < 4; i++) b(.15, .004, .012, i % 2 ? 0xe4573d : 0x2a3440, 0, .085, -.1 + i * .06); },
    notebook() { b(.36, .025, .26, 0x2a3440, 0, .014, 0); b(.33, .01, .23, 0xffffff, 0, .03, 0); for (let i = 0; i < 4; i++) b(.28, .004, .008, 0x2f6fd0, 0, .037, -.08 + i * .05); },
    camera() { b(.2, .13, .1, 0x2a3440, 0, .07, 0); const l = cyl(.05, .05, .1, 0x55606b, 0, .07, .09, slot); l.rotation.x = Math.PI / 2; b(.05, .03, .05, 0xe4573d, .05, .15, 0); },
    mug() { cyl(.055, .05, .13, 0xffc93c, 0, .065, 0, slot); cyl(.045, .045, .01, 0x4a2c1a, 0, .127, 0, slot); },
    plant() { cyl(.07, .05, .1, 0xe4573d, 0, .05, 0, slot); for (let i = 0; i < 5; i++) { const l = ball(.05, 0x4fae5f, Math.cos(i * 1.26) * .04, .15, Math.sin(i * 1.26) * .04, slot, 8); l.scale.set(.6, 1.5, .6); } },
    cube() { for (let i = 0; i < 8; i++) b(.048, .048, .048, [0xe4573d, 0x2f6fd0, 0xffc93c, 0x3f9b4f][i % 4], (i & 1) * .05, .025 + (i >> 1 & 1) * .05, (i >> 2) * .05); }
  })[kind]();
}

/* العادات الظاهرة على المكتب: كوب المشروب، وجهة الفأرة (الجالس يواجهنا، فيمينه على يسارنا) */
/* كوب ماء بحجم عصفورة */
function birdCup(kit) { const w = cyl(.035, .028, .06, new THREE.MeshLambertMaterial({ color: 0x8fd6f2, transparent: true, opacity: .8 }), -.05, .035, .3, kit, 14); cyl(.032, .032, .004, 0x4fb4e0, -.05, .06, .3, kit, 14); box(.004, .11, .004, 0xe4573d, -.035, .08, .3, kit, 0).rotation.z = -.3; box(.2, .006, .12, 0xffffff, .14, .004, .32, kit, 0).rotation.y = -.15; for (let i = 0; i < 2; i++) box(.13 - i * .04, .002, .012, 0x1d2b3a, .14, .009, .3 + i * .035, kit, 0).rotation.y = -.15; }
function deskKit(kit, p) {
  kit.clear(); const R = p.hand === 'R', m = ball(.05, 0xffffff, R ? -.44 : .22, .01, -.2, kit, 10); m.scale.set(.8, .55, 1.2); box(.2, .006, .2, 0x31506e, R ? -.44 : .22, .003, -.2, kit, 0);
  const x = .78, z = .2; if (p.drink === 'coffee') { cyl(.06, .055, .13, 0xffffff, x, .065, z, kit); cyl(.05, .05, .01, 0x4a2c1a, x, .127, z, kit); mesh(new THREE.TorusGeometry(.035, .01, 6, 12), 0xffffff, x + .07, .065, z, kit); }
  else if (p.drink === 'tea') { cyl(.05, .04, .14, 0xc8641e, x, .08, z, kit); cyl(.09, .09, .015, 0xffc93c, x, .008, z, kit); box(.04, .05, .005, 0xe4573d, x, .07, z + .06, kit, 0); }
  else { cyl(.055, .05, .13, 0x3f9b4f, x, .065, z, kit); for (let i = 0; i < 3; i++) { const l = ball(.028, 0x6fcf7f, x + Math.cos(i * 2.1) * .025, .15, z + Math.sin(i * 2.1) * .025, kit, 8); l.scale.set(.6, 1.3, .6); } }
  /* القلم وصحن الوجبة الخفيفة */
  const pc = { blue: 0x2f6fd0, black: 0x1d1d22, green: 0x2f9b4f }[p.pen]; box(.2, .018, .022, pc, -.1, .01, .02, kit).rotation.y = .35; box(.03, .02, .024, 0xffffff, -.2, .011, .056, kit, 0).rotation.y = .35;
  cyl(.085, .06, .025, 0xffffff, .56, .012, -.08, kit); if (p.snack === 'choc') { box(.09, .02, .06, 0x5a2d16, .56, .035, -.08, kit).rotation.y = .4; box(.05, .024, .062, 0xe4573d, .575, .036, -.087, kit, 0).rotation.y = .4; } else for (let i = 0; i < 5; i++) { const m = ball(p.snack === 'date' ? .024 : .017, p.snack === 'date' ? 0x6b3014 : 0xd9a45a, .56 + Math.cos(i * 1.3) * .035, .036, -.08 + Math.sin(i * 1.3) * .035, kit, 8); if (p.snack === 'date') m.scale.set(1.4, .8, .8); }
  bake(kit);
}
/* دمج الأشكال الثابتة في شكل واحد ملوّن، كي يبقى المكتب المزدحم سلسًا */
function mergeInto(list, parent, cast, Mat = THREE.MeshLambertMaterial) {
  if (!list.length) return; const pos = [], nor = [], col = [], v = new V3(), nm = new THREE.Matrix3(), inv = new THREE.Matrix4().copy(parent.matrixWorld).invert(), M = new THREE.Matrix4();
  for (const m of list) { M.multiplyMatrices(inv, m.matrixWorld); nm.getNormalMatrix(M); const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, P = g.attributes.position, N = g.attributes.normal, c = m.material.color; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); } m.removeFromParent(); m.geometry.dispose(); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const o = new THREE.Mesh(G, Mat === THREE.MeshBasicMaterial ? (mats.vb ||= new Mat({ vertexColors: true })) : (mats.vl ||= new Mat({ vertexColors: true }))); o.castShadow = cast; o.receiveShadow = Mat !== THREE.MeshBasicMaterial; parent.add(o); return o;
}
const solidMat = m => m.isMesh && !m.material.map && !m.material.transparent && !m.material.vertexColors && !m.userData.live;
function bake(g) { g.updateWorldMatrix(true, true); mergeInto(g.children.filter(solidMat), g, true); }
function bakeRoom() {
  scene.updateMatrixWorld(true); const L = [[], [], []], skip = new Set([...DESKS, MINE].flatMap(d => [d.slot, d.kit, d.plate]));
  const go = o => { if (skip.has(o) || o.userData.live) return; if (solidMat(o)) L[o.material.isMeshBasicMaterial ? 2 : o.castShadow ? 0 : 1].push(o); o.children.forEach(go); }; go(scene);
  mergeInto(L[0], scene, true); mergeInto(L[1], scene, false); mergeInto(L[2], scene, false, THREE.MeshBasicMaterial);
}
bakeRoom();

/* الشخصيات */
function makePerson(p) {
  const g = new THREE.Group(); scene.add(g); const u = {}, S = p.skin, C = p.color.c, pant = p.f ? 0x4a4560 : 0x37424e;
  const body = u.body = new THREE.Group(); g.add(body);
  const torso = cyl(p.f ? .15 : .2, p.f ? .19 : .18, .56, C, 0, 1.08, 0, body, 12); torso.scale.z = .74; const sh = ball(p.f ? .17 : .22, C, 0, 1.33, 0, body); sh.scale.set(1.05, .5, .8); ball(p.f ? .185 : .185, pant, 0, .82, 0, body).scale.set(1, .6, .8); cyl(.06, .065, .14, S, 0, 1.43, 0, body);
  if (p.tie) { box(.05, .3, .02, 0x1d2b3a, 0, 1.2, .148, body).rotation.x = -.05; }
  const head = u.head = new THREE.Group(); head.position.set(0, 1.63, 0); body.add(head);
  const h = ball(.2, S, 0, 0, 0, head, 20); h.scale.set(.95, 1.08, .95);
  ball(.032, S, 0, -.02, .195, head, 8); for (const k of [-1, 1]) if (p.hair !== 'hijab') ball(.045, S, k * .19, -.01, 0, head, 8);
  u.eyes = []; for (const k of [-1, 1]) { const e = new THREE.Group(); e.position.set(k * .072, .035, .168); head.add(e); u.eyes.push(e); const w = ball(.038, 0xffffff, 0, 0, 0, e, 10); w.scale.set(.85, 1.1, .5); ball(.02, 0x1a1414, 0, 0, .014, e, 8); const b = box(.07, .014, .02, p.hair === 'hijab' ? 0x3a2219 : p.hc, k * .072, .105, .176, head, 0); b.rotation.z = -k * .12; b.rotation.y = k * .3; if (p.f) box(.055, .012, .02, 0x1a1414, 0, .036, .008, e, 0); }
  u.mouth = box(.07, .014, .02, p.f ? 0xc24a4a : 0x8c4238, 0, -.088, .172, head, 0);
  const H1 = p.hc;
  if (p.hair === 'hijab') { const c = ball(.224, H1, 0, .015, -.078, head, 20); c.scale.set(1, 1.08, 1); const d = mesh(new THREE.TorusGeometry(.17, .045, 8, 24), H1, 0, 0, .085, head); d.scale.set(1, 1.14, 1); const n = cyl(.13, .22, .2, H1, 0, -.24, -.01, head); n.scale.z = .85; }
  else if (p.hair !== 'bald') { const cap = mesh(new THREE.SphereGeometry(.215, 18, 10, 0, Math.PI * 2, 0, Math.PI * .5), H1, 0, .03, -.022, head); cap.rotation.x = -.32; cap.scale.set(1, 1.08, 1.02); }
  if (p.hair === 'bald') for (const k of [-1, 1]) ball(.06, H1, k * .17, .0, -.06, head, 8);
  if (p.hair === 'short') { const q = box(.3, .07, .1, H1, 0, .19, .1, head); q.rotation.x = .3; }
  if (p.hair === 'long') { const b = box(.36, .46, .13, H1, 0, -.13, -.13, head); for (const k of [-1, 1]) ball(.075, H1, k * .17, -.12, -.01, head, 10).scale.set(.8, 2.4, 1); }
  if (p.hair === 'bun') { ball(.1, H1, 0, .25, -.1, head); const q = ball(.12, H1, .07, .14, .1, head, 10); q.scale.set(1.3, .5, .7); }
  if (p.hair === 'curly') for (let i = 0; i < 17; i++) { const a = i * 2.4, y = .06 + (i % 5) * .045, r = .2 - Math.max(0, y - .12) * .7; const z = Math.sin(a) * r - .03; ball(p.f ? .088 : .07, H1, Math.cos(a) * r, z > .08 ? Math.max(y, .19) : y, z, head, 8); if (p.f && z < .05) ball(.09, H1, Math.cos(a) * .19, -.1, z - .04, head, 8); }
  if (p.beard) { const b = mesh(new THREE.SphereGeometry(.195, 16, 10, 0, Math.PI * 2, Math.PI * .6, Math.PI * .4), H1, 0, -.018, .012, head); b.scale.set(1, 1.12, 1); u.mouth.position.z = .185; u.mouth.position.y = -.08; }
  if (p.mustache) box(.12, .028, .03, H1, 0, -.058, .184, head);
  if (p.glasses) { for (const k of [-1, 1]) { mesh(new THREE.TorusGeometry(.052, .009, 6, 18), 0x1d2b3a, k * .072, .035, .197, head, 0); box(.008, .012, .17, 0x1d2b3a, k * .19, .04, .1, head, 0); } box(.04, .01, .01, 0x1d2b3a, 0, .04, .2, head, 0); }
  const limb = (x, y, par, r, l1, l2, c1, c2) => { const a = new THREE.Group(); a.position.set(x, y, 0); par.add(a); mesh(new THREE.CapsuleGeometry(r, l1 - r, 4, 8), c1, 0, -l1 / 2, 0, a); const b = new THREE.Group(); b.position.y = -l1; a.add(b); mesh(new THREE.CapsuleGeometry(r * .88, l2 - r, 4, 8), c2, 0, -l2 / 2, 0, b); return [a, b]; };
  u.arms = [-1, 1].map(k => { const [a, b] = limb(k * (p.f ? .2 : .25), 1.33, body, .055, .27, .25, C, C); ball(.055, S, 0, -.29, 0, b, 10); a.rotation.z = k * .1; return [a, b]; });
  u.legs = [-1, 1].map(k => { const [a, b] = limb(k * .09, .82, g, .075, .38, .37, pant, pant); const s = box(.12, .08, .24, 0x2a2320, 0, -.4, .05, b); return [a, b]; });
  u.mouth.userData.live = 1; for (const o of [body, head, ...u.arms.flat(), ...u.legs.flat()]) bake(o); for (const e of u.eyes) bake(e);
  Object.assign(u, { hy: 0, hx: 0, tk: 0, off: { x: 0, y: 0, z: 0 }, cur: { x: 0, y: 0, z: 0 }, mix: 0, was: u.arms.map(() => [new THREE.Quaternion(), 0]) });
  g.userData = u; return Object.assign(p, { g, u, pos: g.position, yaw: 0, path: null, sit: 0, sitT: 0, walk: 0, blink: Math.random() * 4, talkT: 0, face: null, busy: false, hold: false, gst: null });
}
/* نابض مخمّد: يبدأ ويتوقف بتدرج، ولا يعتمد على سرعة الجهاز */
const spring = (o, k, to, w, dt) => { const v = o['v' + k] || 0, x = o[k] - to, c = v + w * x, e = Math.exp(-w * dt); o[k] = to + (x + c * dt) * e; o['v' + k] = (v - w * c * dt) * e; };
const ease = (dt, k) => 1 - Math.exp(-k * dt);
function posePerson(p, dt, t) {
  const { u, g } = p; const moving = !!(p.path && p.path.length) && !p.hold; p.walk += dt * (moving ? 8 : 0); p.sitT += ((p.sit ? 1 : 0) - p.sitT) * Math.min(1, dt * 7);
  const s = p.sitT, w = moving ? Math.sin(p.walk) : 0; g.position.y = -.32 * s;
  u.legs.forEach(([a, b], i) => { const k = i ? 1 : -1; a.rotation.x = -1.5 * s + w * k * .55 * (1 - s); b.rotation.x = 1.5 * s + (moving ? Math.max(0, -Math.cos(p.walk) * k) * .7 : 0); });
  const tk = p.talkT > 0; if (tk) p.talkT -= dt;
  u.tk += ((tk ? 1 : 0) - u.tk) * ease(dt, 9); const tw = u.tk; u.ty = (u.ty || 0) + ((s > .5 && !tk && !p.face ? 1 : 0) - (u.ty || 0)) * ease(dt, 9);
  u.arms.forEach(([a, b], i) => { const k = i ? 1 : -1; a.rotation.set(0, 0, k * -.1); a.rotation.x = -w * k * .5 - .65 * s - (i ? tw * (.35 + Math.sin(t * 5) * .2) : 0); b.rotation.x = -.15 - .85 * s - (i ? tw * (.8 + Math.sin(t * 7) * .3) : 0) + Math.sin(t * 14 + i * 2) * .06 * u.ty; });
  u.mouth.scale.y = tk ? 1 + Math.abs(Math.sin(t * 13)) * 3 : 1;
  p.blink -= dt; const bl = p.blink < .12; if (p.blink < 0) p.blink = 2 + Math.random() * 4; u.eyes.forEach(e => e.scale.y = bl ? .1 : 1);
  let hy = 0; if (p.face) { hy = Math.atan2(p.face.x - g.position.x, p.face.z - g.position.z) - p.yaw; hy = Math.atan2(Math.sin(hy), Math.cos(hy)); if (p.sit) { /* من يقف خلف الجالس تمامًا لا يقلب التفاتته بين الجهتين */ if (Math.abs(hy) > 2.5 && hy * u.hy < 0) hy = -hy; hy = Math.max(-1, Math.min(1, hy)); } else { p.yaw += hy * Math.min(1, dt * 6); hy = 0; } }
  spring(u, 'hy', hy, 10, dt); u.hx += ((p.sit && !p.face ? .12 : 0) - u.hx) * ease(dt, 7);
  /* الإيماءة تكتب إزاحة مطلوبة، والرأس يلحق بها بنعومة. لا تُجمع على زاوية الإطار السابق */
  const O = u.off; O.x = O.y = O.z = 0; u.body.rotation.x = 0; if (p.gst) playGesture(p, dt); if (u.mix > 0) blendArms(u, dt);
  for (const k of ['x', 'y', 'z']) spring(u.cur, k, O[k], 18, dt);
  u.head.rotation.x = Math.sin(t * 1.3 + (p.i || 0)) * .02 + u.hx + u.cur.x; u.head.rotation.y = Math.max(-1.35, Math.min(1.35, u.hy + u.cur.y));
  /* مشية الحذاء الضيق */
  const wob = p.tight && moving ? Math.sin(p.walk) : 0; u.body.rotation.z = wob * .17; u.body.position.x = wob * .04; u.head.rotation.z = u.cur.z - wob * .15; if (p.tight && moving) { g.position.y += Math.abs(Math.sin(p.walk)) * .05; u.arms.forEach(([a], i) => a.rotation.z = (i ? 1 : -1) * .75); } else if (p.tight) u.arms.forEach(([a], i) => a.rotation.z = (i ? 1 : -1) * .1);
  g.rotation.y = p.yaw;
}
/* لغة الجسد. الكذب: تغطية الأنف بيد ثابتة، أو صرف النظر، أو لمس العنق، أو رمش سريع، أو رجوع إلى الخلف.
   العادات الطبيعية تشبهها: حك سريع للأنف، أو نظر إلى أعلى، أو تعديل النظارة، أو رمش بطيء، أو ضم الذراعين */
const GST = { cover: 1.9, away: 1.7, neck: 1.8, blink: 1.6, lean: 1.8, mouth: 1.7, scratch: 1.1, think: 1.3, glasses: 1, dry: 1.4, stiff: 1.6, cold: 2 };
const gesture = (p, k, delay = .3) => { if (p.gst && p.gst.t > 0 && p.u) { p.u.mix = 1; p.u.arms.forEach(([a, b], i) => { p.u.was[i][0].copy(a.quaternion); p.u.was[i][1] = b.rotation.x; }); } p.gst = { k, t: -delay, side: Math.random() < .5 ? 0 : 1 }; };
const _v = new V3(), _e = new V3(), _q = new THREE.Quaternion(), _b = new THREE.Quaternion(), _w = new V3(), _g = new V3(), _c = new V3();
function reach([a, b], side, x, y, z, w) {
  const l1 = .27, l2 = .29; _v.set(x, y, z).sub(a.position); const d = Math.min(_v.length(), .555), th = Math.acos(Math.max(-1, Math.min(1, (d * d - l1 * l1 - l2 * l2) / (2 * l1 * l2)))); _v.normalize();
  _e.set(0, -l1 - l2 * Math.cos(th), l2 * Math.sin(th)).normalize(); _q.setFromUnitVectors(_e, _v); _w.set(0, -l1, 0).applyQuaternion(_q); _w.addScaledVector(_v, -_w.dot(_v)); _g.set(side * .6, -1, 0); _g.addScaledVector(_v, -_g.dot(_v));
  _b.setFromAxisAngle(_v, Math.atan2(_c.crossVectors(_w, _g).dot(_v), _w.dot(_g))).multiply(_q);
  a.quaternion.slerp(_b, w); b.rotation.x += (-th - b.rotation.x) * w;
}
const smooth = x => x * x * (3 - 2 * x);
function blendArms(u, dt) { u.mix = Math.max(0, u.mix - dt / .4); const w = smooth(u.mix); u.arms.forEach(([a, b], i) => { a.quaternion.slerp(u.was[i][0], w); b.rotation.x += (u.was[i][1] - b.rotation.x) * w; }); }
function playGesture(p, dt) {
  const G = p.gst, u = p.u, D = GST[G.k]; G.t += dt; if (G.t < 0) return; if (G.t > D) { p.gst = null; return; }
  const up = G.k === 'stiff' ? .6 : .34, w = smooth(Math.max(0, Math.min(1, G.t / up, (D - G.t) / up))), s = G.side ? 1 : -1, arm = u.arms[G.side], t = G.t, O = u.off; G.turn ||= Math.abs(u.hy) > .45 ? -Math.sign(u.hy) : s;
  if (G.k === 'cover') { reach(arm, s, s * .015, 1.585, .25, w); O.x += .08 * w; }
  else if (G.k === 'mouth') { reach(arm, s, s * .01, 1.545, .25, w); for (const e of u.eyes) e.scale.y = 1 + .35 * w; }
  else if (G.k === 'scratch') reach(arm, s, s * (.045 + Math.sin(t * 22) * .014), 1.62 + Math.cos(t * 22) * .011, .25, w);
  else if (G.k === 'neck') { reach(arm, s, s * .13, 1.49, .1 + Math.sin(t * 6) * .015, w); O.y += s * .22 * w; O.x += .1 * w; }
  else if (G.k === 'stiff') { reach(arm, s, s * .15, 1.5, -.03, w); O.z += Math.sin(t * 4) * .22 * w; }
  else if (G.k === 'glasses') reach(arm, s, s * .14, 1.665, .235, w);
  else if (G.k === 'away') { O.y += G.turn * .75 * w; O.x += .24 * w; }
  else if (G.k === 'think') { O.y += G.turn * .2 * w; O.x -= .34 * w; }
  else if (G.k === 'blink') for (const e of u.eyes) e.scale.y = Math.sin(t * 27) > .1 ? .1 : 1;
  else if (G.k === 'dry') for (const e of u.eyes) e.scale.y = t % .7 < .28 ? .1 : 1;
  else if (G.k === 'lean') { u.body.rotation.x = -.17 * w; O.x += .12 * w; }
  else if (G.k === 'cold') { reach(u.arms[0], -1, .1, 1.17, .2 + Math.sin(t * 22) * .006, w); reach(u.arms[1], 1, -.1, 1.1, .22 - Math.sin(t * 22) * .006, w); }
}
/* إيجاد الطريق على شبكة */
const CS = .4, GW = Math.ceil(HX * 2 / CS), GH = Math.ceil(HZ * 2 / CS), blocked = new Uint8Array(GW * GH);
const cell = (x, z) => Math.max(0, Math.min(GH - 1, Math.floor((z + HZ) / CS))) * GW + Math.max(0, Math.min(GW - 1, Math.floor((x + HX) / CS)));
const cx = c => (c % GW + .5) * CS - HX, cz = c => (Math.floor(c / GW) + .5) * CS - HZ;
for (let i = 0; i < GW * GH; i++) { const x = cx(i), z = cz(i), r = .27; if (Math.abs(x) > HX - .35 || Math.abs(z) > HZ - .35 || solids.some(s => x > s[0] - r && x < s[2] + r && z > s[1] - r && z < s[3] + r)) blocked[i] = 1; }
const free = c => { if (!blocked[c]) return c; let b = c, d = 1e9; for (let i = 0; i < blocked.length; i++) if (!blocked[i]) { const e = (cx(i) - cx(c)) ** 2 + (cz(i) - cz(c)) ** 2; if (e < d) { d = e; b = i; } } return b; };
function route(a, b) {
  const s = free(cell(a.x, a.z)), e = free(cell(b.x, b.z)), prev = new Int32Array(GW * GH).fill(-1), dist = new Float32Array(GW * GH).fill(1e9), open = [s]; dist[s] = 0; prev[s] = s;
  const est = c => Math.hypot(cx(c) - cx(e), cz(c) - cz(e)) / CS;
  while (open.length) { let k = 0; for (let i = 1; i < open.length; i++) if (dist[open[i]] + est(open[i]) < dist[open[k]] + est(open[k])) k = i; const c = open.splice(k, 1)[0]; if (c === e) break;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = c + dx + dz * GW; if (n < 0 || n >= blocked.length || blocked[n] || Math.abs(n % GW - c % GW) > 1) continue; if (dx && dz && (blocked[c + dx] || blocked[c + dz * GW])) continue; const d = dist[c] + (dx && dz ? 1.41 : 1); if (d < dist[n] - 1e-4) { if (dist[n] > 1e8) open.push(n); dist[n] = d; prev[n] = c; } } }
  const out = [new V3(b.x, 0, b.z)]; if (prev[e] < 0) return out; for (let c = e; c !== s; c = prev[c]) out.unshift(new V3(cx(c), 0, cz(c))); return out;
}
function movePerson(p, dt) {
  if (!p.path || p.hold) return; const n = p.path[0]; if (!n) { p.path = null; p.done && p.done(); p.done = null; return; }
  const dx = n.x - p.pos.x, dz = n.z - p.pos.z, d = Math.hypot(dx, dz), st = 2.1 * dt; if (d > .02) { let a = Math.atan2(dx, dz) - p.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); p.yaw += a * Math.min(1, dt * 9); }
  if (d <= st) { p.pos.x = n.x; p.pos.z = n.z; p.path.shift(); } else { p.pos.x += dx / d * st; p.pos.z += dz / d * st; }
}

/* هل يقطع الخط بين نقطتين أحد الصناديق؟ */
const cuts = (a, b, list) => list.some(s => { let t0 = 0, t1 = 1; for (const [p, d, lo, hi] of [[a.x, b.x - a.x, s[0], s[2]], [a.z, b.z - a.z, s[1], s[3]]]) { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return false; continue; } let u = (lo - p) / d, v = (hi - p) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return false; } return true; });
