/* 큐비아 행성: 홈페이지에 보여 주는 3D 별. Copyright 큐비아 탐구학원 */
(() => {
/* ───────── 3D 세계 (지구 발사장 + 큐비아 행성) ───────── */
const LOOKS = {
    suit: [['숲', '#4f7f68'], ['모래', '#c9a467'], ['노을', '#c4694a'], ['돌', '#7f8a86'], ['자두', '#7d5872'], ['하늘', '#5f9cc4'], ['산호', '#e2857a', 'f5'], ['레몬', '#e3c94f', 'c1'], ['눈', '#dfe7e6', 'c2'], ['용암', '#a8362a', 'c4'], ['밤하늘', '#2f3f6b', 'f10'], ['황금', '#d9a520', 'c6'], ['바다', '#1f5fb4']],
    pat: [['민무늬', ''], ['줄무늬', 'stripe'], ['두 가지 색', 'two'], ['별자리', 'star', 'f10'], ['회로', 'chip', 'c1']],
    helmet: [['둥근 헬멧', 'round'], ['각진 헬멧', 'cut'], ['안테나', 'ant'], ['고양이 귀', 'cat'], ['새싹', 'leaf', 'f1'], ['잠수부', 'dive', 'c2'], ['공룡 뿔', 'dino', 'c3'], ['왕관', 'crown', 'c6']],
    gear: [['탐사 배낭', 'pack'], ['추진기', 'jet'], ['깃발', 'flag'], ['책가방', 'bag'], ['나비 날개', 'wing', 'f7'], ['풍선', 'ball', 'c2'], ['태엽', 'key', 'c3'], ['망토', 'cape', 'c5']],
    pal: [['혼자 가기', ''], ['떠다니는 책', 'book'], ['꼬마 로봇', 'bot'], ['드론', 'drone'], ['별 고양이', 'cat', 'f10'], ['아기 용', 'dragon', 'c6']],
    foot: [['장화', 'boot'], ['별', 'star'], ['꽃', 'flower', 'f3'], ['0과 1', 'bit', 'c4'], ['무지개', 'rain', 'c5']],
    emb: [['없음', ''], ['별', 'star'], ['번개', 'bolt'], ['하트', 'heart'], ['물음표', 'ask'], ['톱니', 'gear']],
  };
const LOOK0 = { suit: 0, pat: 0, helmet: 0, gear: 0, pal: 0, foot: 0, emb: 0, name: '' };
window.QuviaPlanet = () => {
  const LOOK = LOOKS;
  const R = 30, PHI0 = .64, T0 = .46, T1 = 1.0, TAU = Math.PI * 2;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const POLE = V(0, 1, 0), NORTH = V(0, 0, -1);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  /* 잡음 */
  const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const n3 = (x, y, z) => {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = x - X, b = y - Y, c = z - Z;
    a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
    const h = (i, j, k) => hash(X + i, Y + j, Z + k);
    return mix(mix(mix(h(0,0,0), h(1,0,0), a), mix(h(0,1,0), h(1,1,0), a), b), mix(mix(h(0,0,1), h(1,0,1), a), mix(h(0,1,1), h(1,1,1), a), b), c);
  };
  const fbm = (d, s) => (n3(d.x*s+9, d.y*s+3, d.z*s+5) * .55 + n3(d.x*s*2.1+1, d.y*s*2.1+7, d.z*s*2.1+2) * .3 + n3(d.x*s*4.3, d.y*s*4.3, d.z*s*4.3) * .15);

  /* 별 위의 좌표: phi = 꼭대기에서 벌어진 각, a = 위에서 본 화면 각도 */
  const dirAt = (phi, a) => V(Math.sin(phi) * Math.cos(a), Math.cos(phi), -Math.sin(phi) * Math.sin(a));
  const A0 = -Math.PI / 4;
  const ring = (p, off = 0) => dirAt(PHI0 + off / R, A0 - TAU * p);
  const tail = (t, side = 0) => { const phi = mix(T0, T1, t); return dirAt(phi, A0 + side / (R * Math.sin(phi))); };
  const BASE = dirAt(.40, A0);
  const progressOf = d => { const a = Math.atan2(-d.z, d.x); return ((A0 - a) / TAU + 2) % 1; };
  function pathDist(d) {
    const phi = Math.acos(clamp(d.y, -1, 1));
    let m = Math.abs(phi - PHI0) * R;
    const a = Math.atan2(-d.z, d.x), da = Math.atan2(Math.sin(a - A0), Math.cos(a - A0));
    const side = Math.abs(da) * Math.sin(phi) * R, over = phi < T0 ? (T0 - phi) * R : phi > T1 ? (phi - T1) * R : 0;
    if (Math.abs(da) < 1.2) m = Math.min(m, Math.hypot(side, over));
    m = Math.min(m, Math.max(0, d.angleTo(BASE) * R - 1.6));
    return m;
  }
  const bump = (d, c, r) => { const t = d.angleTo(c) / r; return t >= 1 ? 0 : (1 - t * t) ** 2; };
  const VOLC = dirAt(.98, Math.PI / 2), CASTLE = dirAt(1.03, A0);
  const VOLCS = [[VOLC, .3, 7.2], [dirAt(.86, 2.05), .13, 2.4], [dirAt(.9, 1.02), .15, 2.8]];
  const wrap = (p, c, w, s) => { let x = Math.abs(p - c); x = Math.min(x, 1 - x); return 1 - sm(w - s, w + s, x); };
  function height(d) {
    const phi = Math.acos(clamp(d.y, -1, 1)), p = progressOf(d), edge = 1 - sm(1.15, 1.45, phi);
    const wRobot = wrap(p, .375, .125, .02) * edge, wCan = wrap(p, .855, .1, .015) * edge;
    let h = .35 + (fbm(d, 3.1) - .42) * 4.2;
    h = mix(h, (fbm(d, 5.5) - .56) * 5, wRobot);
    if (wCan > 0) { const c = 1 + (fbm(d, 4.4) - .35) * 9, st = Math.floor(c / 1.1) * 1.1 + sm(.75, 1, (c / 1.1) % 1) * 1.1; h = mix(h, st, wCan); const out = (phi - PHI0) * R; if (out > 0) h = mix(h, Math.min(h, .8), wCan * (1 - sm(8, 12, out))); }
    h = mix(h, -.9, 1 - sm(.18, .3, phi + (fbm(d, 6) - .5) * .12));
    for (const [c, r, k] of VOLCS) { const b = bump(d, c, r); h += k * b; }
    const cr = d.angleTo(VOLC); if (cr < .07) h -= (1 - cr / .07) * 2.6;
    h += 1.6 * bump(d, CASTLE, .16);
    const pd = pathDist(d); return mix(.42 + 1.1 * bump(d, CASTLE, .14), h, sm(1.5, 3.6, pd));
  }
  const C = h => new THREE.Color(h);
  const PAL = { sand: C('#d8c79d'), g1: C('#7fa77c'), g2: C('#a3bd86'), g3: C('#5f8a6b'), rob: C('#a9bfae'), rob2: C('#8aa89d'), vol: C('#7a6863'), vol2: C('#5c4c4b'), ember: C('#d97b4a'), can: C('#cf9d70'), can2: C('#b57a55'), moor: C('#a9b792'), sea: C('#c2b98f'), stone: C('#c9cbb8') };
  function colorAt(d, h) {
    const phi = Math.acos(clamp(d.y, -1, 1)), j = (n3(d.x * 9, d.y * 9, d.z * 9) - .5) * .035, p = (progressOf(d) + j + 1) % 1, e = 1 - sm(1.1, 1.5, phi + j * 3);
    const n = n3(d.x * 14, d.y * 14, d.z * 14), c = PAL.moor.clone().lerp(PAL.g2, n * .5);
    const f = PAL.g1.clone().lerp(n > .5 ? PAL.g2 : PAL.g3, Math.abs(n - .5) * 1.5);
    const r = PAL.rob.clone().lerp(PAL.rob2, n), v = PAL.vol.clone().lerp(PAL.vol2, n), k = PAL.can.clone().lerp(PAL.can2, ((h * .9) % 1 + 1) % 1);
    const reg = p < .25 ? f : p < .5 ? r : p < .75 ? v : p < .955 ? k : f; c.lerp(reg, e);
    if (h < .16) c.lerp(PAL.sand, .85); if (h < -.35) c.copy(PAL.sea);
    const cr = d.angleTo(VOLC); if (cr < .066) c.copy(PAL.ember);
    if (d.angleTo(CASTLE) < .17) c.lerp(PAL.stone, .55);
    return c;
  }

  /* 도형 합치기 */
  function part(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz)));
    g.computeVertexNormals(); const c = C(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i*3] = c.r; a[i*3+1] = c.g; a[i*3+2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
  }
  function merge(list) {
    let n = 0; list.forEach(g => n += g.attributes.position.count); const o = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) { const a = new Float32Array(n * 3); let i = 0; list.forEach(g => { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length; }); o.setAttribute(k, new THREE.BufferAttribute(a, 3)); }
    return o;
  }
  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, s = 8) => new THREE.CylinderGeometry(a, b, h, s), cone = (r, h, s = 7) => new THREE.ConeGeometry(r, h, s), ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), sph = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), tor = (r, t, a = 6, b = 20, arc = TAU) => new THREE.TorusGeometry(r, t, a, b, arc);
  let MAT, GLOW;
  const mesh = (list, m) => new THREE.Mesh(merge(list), m || MAT);

  function place(o, d, s = 1, yaw = 0, lift = 0) {
    const q = new THREE.Quaternion().setFromUnitVectors(POLE, d).multiply(new THREE.Quaternion().setFromAxisAngle(POLE, yaw));
    o.position.copy(d).multiplyScalar(R + height(d) + lift); o.quaternion.copy(q); o.scale.setScalar(s); return o;
  }
  const faceQ = (up, fwd) => { const f = fwd.clone().addScaledVector(up, -fwd.dot(up)).normalize(), r = new THREE.Vector3().crossVectors(up, f).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, up.clone(), f)); };

  /* 탐험가 */

  /* 작은 그림: 이름표와 발자국에 쓴다 */
  function icon(x, k, cx, cy, r) {
    x.save(); x.translate(cx, cy); x.beginPath();
    if (k === 'star') { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .46 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fill(); }
    if (k === 'bolt') { [[.15, -1], [-.55, .15], [-.05, .15], [-.2, 1], [.55, -.2], [.05, -.2]].forEach(p => x.lineTo(p[0] * r, p[1] * r)); x.closePath(); x.fill(); }
    if (k === 'heart') { x.moveTo(0, r * .85); x.bezierCurveTo(-r * 1.5, -r * .15, -r * .75, -r * 1.15, 0, -r * .4); x.bezierCurveTo(r * .75, -r * 1.15, r * 1.5, -r * .15, 0, r * .85); x.fill(); }
    if (k === 'gear') { for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * Math.PI / 4); x.fillRect(-r * .2, -r, r * .4, r * .5); x.restore(); } x.arc(0, 0, r * .7, 0, 7); x.arc(0, 0, r * .3, 0, 7, true); x.fill(); }
    if (k === 'flower') { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; x.moveTo(0, 0); x.arc(Math.cos(a) * r * .52, Math.sin(a) * r * .52, r * .42, 0, 7); } x.fill(); }
    if (k === 'boot') { x.ellipse(0, -r * .3, r * .42, r * .62, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, r * .68, r * .34, r * .28, 0, 0, 7); x.fill(); }
    if (k === 'ask' || k === '0' || k === '1') { x.font = `800 ${r * 2.2}px Pretendard,"Malgun Gothic",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(k === 'ask' ? '?' : k, 0, r * .1); }
    if (k === 'dot') { x.arc(0, 0, r * .8, 0, 7); x.fill(); }
    x.restore();
  }
  const canvasTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  function tagMat(name, emb) { return new THREE.MeshBasicMaterial({ map: canvasTex(320, 144, x => { x.fillStyle = '#fffdf3'; x.fillRect(0, 0, 320, 144); x.fillStyle = '#e6c06c'; x.fillRect(0, 0, 320, 16); x.fillStyle = '#26332d'; const n = [...name].slice(0, 5).join(''); if (emb) { x.fillStyle = '#a8492d'; icon(x, emb, n ? 52 : 160, 82, n ? 32 : 46); x.fillStyle = '#26332d'; } if (n) { const w = emb ? 210 : 290; let z = 84; x.textAlign = 'center'; x.textBaseline = 'middle'; do { x.font = `800 ${z}px Pretendard,"Malgun Gothic",sans-serif`; z -= 4; } while (x.measureText(n).width > w && z > 24); x.fillText(n, emb ? 200 : 160, 86); } }) }); }

  function explorer(lk) {
    const look = Object.assign({}, LOOK0, lk), pk = k => (LOOK[k][look[k]] || LOOK[k][0])[1];
    const g = new THREE.Group(), s = pk('suit'), d = '#' + C(s).multiplyScalar(.72).getHexString(), w = '#eef0e6', k = '#26332d', gd = '#e6c06c', moves = [];
    const h = pk('helmet'), e = pk('gear'), pt = pk('pat'), pale = C(s).getHSL({}).l > .75, s2 = pt === 'two' ? (pale ? '#c4694a' : '#efe6cc') : s;
    const body = [part(cyl(.17, .21, .42, 14), s, 0, .62), part(cyl(.213, .213, .06, 14), k, 0, .46), part(box(.09, .06, .03), gd, 0, .46, .2), part(cyl(.12, .15, .07, 14), w, 0, .85)];
    if (pt === 'stripe') for (const [y, r] of [[.54, .207], [.65, .196], [.76, .185]]) body.push(part(cyl(r, r, .035, 14), pale ? '#c4694a' : '#f3ead0', 0, y));
    if (pt === 'star') { const S = [[-.5, .56], [-.15, .7], [.35, .6], [.75, .74], [2.4, .72], [2.9, .58], [3.5, .7], [3.9, .56], [-1.2, .74], [1.5, .56]]; S.forEach(([a, y], i) => body.push(part(new THREE.OctahedronGeometry(i % 3 ? .017 : .026, 0), pale ? '#2f3f6b' : '#ffe9a8', Math.sin(a) * .205, y, Math.cos(a) * .205))); }
    if (pt === 'chip') { const c = pale ? '#2f8f5b' : '#9ff0c8'; for (const a of [-1.05, -.7, .7, 1.05, 2.3, 2.75, 3.5, 3.95]) { const z = Math.abs(a) % .7 < .2, y = z ? .6 : .68; body.push(part(box(.014, .17, .014), c, Math.sin(a) * .2, y, Math.cos(a) * .2, 0, a), part(box(.05, .014, .014), c, Math.sin(a + .1) * .2, y + .085, Math.cos(a + .1) * .2, 0, a), part(ico(.018, 0), c, Math.sin(a + .22) * .2, y + .085, Math.cos(a + .22) * .2)); } }
    const tag = look.name || look.emb; if (tag) body.push(part(box(.27, .13, .03), '#d9cfae', 0, .69, .195)); else body.push(part(box(.15, .1, .05), w, 0, .69, .185), part(box(.05, .03, .02), gd, -.03, .7, .212));
    const H = [], shell = h === 'dive' ? '#d1a552' : h === 'dino' ? s : w;
    if (h === 'cut') H.push(part(new THREE.DodecahedronGeometry(.235, 0), shell, 0, 1.06)); else H.push(part(sph(h === 'dive' ? .235 : .215, 18, 12), shell, 0, 1.06));
    H.push(part(sph(.2, 20, 12), '#2a3b36', 0, 1.065, .075, 0, 0, 0, .9, .7, .92), part(box(.09, .025, .01), '#b9d2c4', -.05, 1.15, .235, -.45));
    for (const x of [-.065, .065]) H.push(part(sph(.024, 8, 6), '#fdf3cf', x, 1.06, .252, 0, 0, 0, 1, 1.45, .5));
    if (h !== 'dive') H.push(part(cyl(.055, .055, .45, 10), s, 0, 1.06, 0, 0, 0, Math.PI / 2));
    if (h === 'ant') H.push(part(cyl(.012, .012, .2, 6), k, .12, 1.32, 0, 0, 0, -.2), part(sph(.035, 8, 6), gd, .14, 1.43));
    if (h === 'round') H.push(part(box(.05, .05, .3), s, 0, 1.265, -.02));
    if (h === 'cat') for (const x of [-1, 1]) H.push(part(cone(.085, .17, 4), s, x * .125, 1.28, 0, 0, .785, -x * .3), part(cone(.05, .11, 4), '#f0b8a8', x * .122, 1.27, .04, .1, .785, -x * .3));
    if (h === 'leaf') H.push(part(cyl(.014, .018, .16, 6), '#5d8a4c', 0, 1.34), part(sph(.1, 10, 6), '#7dbb5e', .1, 1.44, 0, 0, 0, .5, 1, .28, .6), part(sph(.1, 10, 6), '#93cc70', -.1, 1.43, 0, 0, 0, -.5, 1, .28, .6));
    if (h === 'dive') { H.push(part(tor(.19, .032, 8, 22), '#a87c30', 0, 1.065, .15), part(cyl(.13, .17, .06, 14), '#a87c30', 0, .875)); for (const x of [-1, 1]) H.push(part(cyl(.075, .075, .05, 12), '#a87c30', x * .225, 1.08, 0, 0, 0, Math.PI / 2), part(cyl(.05, .05, .06, 12), '#2a3b36', x * .228, 1.08, 0, 0, 0, Math.PI / 2)); for (let i = 0; i < 8; i++) H.push(part(sph(.014, 6, 4), '#f2dc9a', Math.cos(i * .785) * .19, 1.065 + Math.sin(i * .785) * .19, .182)); H.push(part(tor(.05, .014, 6, 12), '#a87c30', 0, 1.33, 0)); }
    if (h === 'dino') { for (let i = 0; i < 5; i++) { const a = -.35 + i * .5; H.push(part(cone(.055 - i * .004, .13, 4), '#f0cf73', 0, 1.06 + Math.cos(a) * .255, -Math.sin(a) * .255, -a, .785)); } for (const x of [-1, 1]) H.push(part(cone(.04, .15, 8), '#f6efd9', x * .13, 1.27, .1, .35, 0, -x * .35)); }
    if (h === 'crown') { H.push(part(cyl(.15, .135, .07, 16), '#f0bf3a', 0, 1.275)); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; H.push(part(cone(.04, .11, 5), '#f0bf3a', Math.sin(a) * .13, 1.35, Math.cos(a) * .13), part(sph(.018, 6, 5), i % 2 ? '#c4493a' : '#3f8fb0', Math.sin(a) * .13, 1.41, Math.cos(a) * .13)); } }
    const E = [], sub = (list, x, y, z) => { const q = new THREE.Group(); q.position.set(x, y, z); q.add(mesh(list)); g.add(q); return q; };
    if (e === 'pack') E.push(part(box(.3, .34, .15), d, 0, .68, -.24), part(box(.2, .12, .05), w, 0, .6, -.33), part(cyl(.055, .055, .32, 8), gd, 0, .89, -.24, 0, 0, Math.PI / 2));
    if (e === 'jet') E.push(part(cyl(.075, .085, .36, 10), w, -.09, .68, -.25), part(cyl(.075, .085, .36, 10), w, .09, .68, -.25), part(cone(.075, .1, 10), s, -.09, .91, -.25), part(cone(.075, .1, 10), s, .09, .91, -.25), part(cyl(.05, .07, .07, 8), k, -.09, .47, -.25), part(cyl(.05, .07, .07, 8), k, .09, .47, -.25));
    if (e === 'flag') E.push(part(box(.24, .26, .12), d, 0, .68, -.22), part(cyl(.012, .012, .95, 6), k, .1, 1.15, -.24), part(box(.3, .19, .012), gd, -.06, 1.5, -.24));
    if (e === 'bag') E.push(part(box(.34, .36, .16), '#b4532f', 0, .68, -.25), part(box(.35, .17, .175), '#cf6b42', 0, .79, -.25), part(box(.05, .1, .02), gd, 0, .7, -.345), part(cyl(.022, .022, .26, 6), '#f0cf73', .1, .95, -.24, 0, 0, -.12), part(cone(.022, .05, 6), k, .116, 1.1, -.24, 0, 0, -.12), part(box(.04, .22, .02), '#5f9cc4', -.09, .95, -.24));
    if (e === 'ball') { E.push(part(box(.14, .12, .06), d, 0, .68, -.2)); const q = sub([['#c4493a', -.2, 1.02, 0], ['#f0bf3a', .16, 1.12, -.06], ['#5f9cc4', 0, 1.3, .06]].flatMap(([c, x, y, z]) => [part(sph(.16, 12, 10), c, x, y, z, 0, 0, 0, 1, 1.15, 1), part(cone(.03, .05, 6), c, x, y - .2, z), part(cyl(.004, .004, Math.hypot(x, y - .2), 4), '#f6efd9', x / 2, (y - .2) / 2, z / 2, 0, 0, -Math.atan2(x, y - .2))]), 0, .72, -.24); moves.push((t, a) => { q.rotation.z = Math.sin(t * 1.3) * .07; q.rotation.x = -.05 - a * .3; }); }
    if (e === 'key') { E.push(part(cyl(.06, .06, .05, 10), k, 0, .7, -.2, Math.PI / 2)); const q = sub([part(cyl(.02, .02, .16, 8), '#d1a552', 0, 0, -.08, Math.PI / 2), part(tor(.075, .024, 6, 16), '#d1a552', -.095, 0, -.17), part(tor(.075, .024, 6, 16), '#d1a552', .095, 0, -.17), part(sph(.035, 8, 6), '#d1a552', 0, 0, -.17)], 0, .7, -.2); moves.push((t, a, u) => { q.rotation.z += (.012 + a * .09); }); }
    if (e === 'cape') { const c = pale ? '#a8362a' : '#c4493a', q = sub([0, 1, 2, 3, 4].map(i => part(box(.3 + i * .045, .145, .018), i === 4 ? gd : c, 0, -.06 - i * .125, -.02 - i * .022, .16)), 0, .86, -.17); E.push(part(tor(.155, .025, 6, 16), c, 0, .85, 0, Math.PI / 2)); moves.push((t, a) => { q.rotation.x = .06 + a * .5 + Math.sin(t * (3 + a * 6)) * (.03 + a * .06); }); }
    if (e === 'wing') { E.push(part(box(.08, .26, .05), k, 0, .7, -.19)); const W = [-1, 1].map(x => sub([part(sph(.25, 12, 8), '#e98f4e', x * .24, .14, 0, 0, 0, x * .5, 1.05, .78, .06), part(sph(.14, 10, 6), '#f6d878', x * .25, .15, -.004, 0, 0, x * .5, 1.05, .78, .13), part(sph(.17, 12, 8), '#d2603f', x * .19, -.14, 0, 0, 0, -x * .5, 1, .8, .06), part(sph(.07, 8, 6), '#8fd0e8', x * .2, -.14, -.004, 0, 0, 0, 1, 1, .2)], x * .02, .74, -.21)); moves.push((t, a) => { const r = Math.sin(t * (3 + a * 9)) * .45 + .25; W[0].rotation.y = -r; W[1].rotation.y = r; }); }
    g.add(mesh([...body, ...H, ...E]));
    if (tag) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.25, .1125), tagMat(look.name, pk('emb'))); m.position.set(0, .69, .2115); g.add(m); }
    const limb = (geoms, x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); p.add(mesh(geoms)); g.add(p); return p; };
    const band = (r, y) => pt === 'stripe' ? [part(cyl(r, r, .03, 10), pale ? '#c4694a' : '#f3ead0', 0, y)] : [];
    const arm = x => limb([part(cyl(.062, .055, .34, 10), s2, 0, -.15), ...band(.065, -.12), ...band(.062, -.22), part(sph(.068, 10, 8), w, 0, -.34)], x, .79);
    const leg = x => limb([part(cyl(.08, .075, .34, 10), pt === 'two' ? s2 : d, 0, -.15), ...band(.084, -.14), part(box(.14, .1, .22), k, 0, -.35, .03)], x, .42);
    g.userData = { al: arm(-.235), ar: arm(.235), ll: leg(-.095), lr: leg(.095), moves };
    g.userData.al.rotation.z = -.16; g.userData.ar.rotation.z = .16;
    return g;
  }
  function animEx(g, t, walk) { const u = g.userData, f = walk > 1 ? 13 : 9, s = Math.sin(t * f) * (walk > 1 ? 1 : .75) * Math.min(1, walk), b = Math.sin(t * 1.8) * .05 * Math.max(0, 1 - walk); u.ll.rotation.x = s; u.lr.rotation.x = -s; u.al.rotation.x = -s * .8 + b; u.ar.rotation.x = s * .8 - b; u.moves.forEach(m => m(t, Math.min(1, walk))); }

  /* 함께 다니는 친구 */
  function palOf(kind) {
    const g = new THREE.Group(), mv = [], k = '#26332d', w = '#f3f1e4', gd = '#e6c06c', sub = (l, x, y, z) => { const q = new THREE.Group(); q.position.set(x, y, z); q.add(mesh(l)); g.add(q); return q; }, eyes = (y, z, x = .05, r = .02) => [-x, x].map(a => part(sph(r, 8, 6), k, a, y, z));
    if (kind === 'book') { const L = [-1, 1].map(x => sub([part(box(.24, .025, .3), '#a8492d', x * .12, 0, 0), part(box(.22, .04, .27), w, x * .115, .03, 0), ...[0, 1, 2, 3].map(i => part(box(.15, .004, .014), '#8a9a90', x * .115, .053, -.08 + i * .05))], 0, 0, 0)); mv.push(t => { const r = .3 + Math.sin(t * 3.2) * .28; L[0].rotation.z = -r; L[1].rotation.z = r; g.rotation.x = .55; }); }
    if (kind === 'bot') { g.add(mesh([part(box(.26, .22, .22), '#5b9a8c', 0, 0), part(box(.2, .13, .02), k, 0, .015, .115), ...[-.05, .05].map(x => part(box(.03, .05, .01), '#9ff0c8', x, .02, .128)), part(box(.05, .1, .1), gd, -.155, -.02), part(box(.05, .1, .1), gd, .155, -.02), part(cyl(.05, .07, .06, 8), k, 0, -.14), part(cyl(.01, .01, .1, 5), k, 0, .16)])); const r = sub([part(box(.34, .012, .05), gd, 0, 0), part(sph(.022, 6, 5), '#c4493a', 0, .02)], 0, .215, 0); mv.push(t => { r.rotation.y = t * 22; }); }
    if (kind === 'drone') { g.add(mesh([part(box(.2, .07, .26), w, 0, 0), part(box(.14, .05, .12), '#c4694a', 0, .05), part(sph(.045, 10, 8), k, 0, -.03, .13), part(box(.46, .02, .03), k, 0, 0, 0, 0, .785), part(box(.46, .02, .03), k, 0, 0, 0, 0, -.785)])); const R4 = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => sub([part(box(.2, .008, .024), '#8fb0a4', 0, 0), part(cyl(.015, .015, .04, 6), gd, 0, -.01)], x * .163, .03, z * .163)); mv.push(t => { R4.forEach((r, i) => r.rotation.y = t * (i % 2 ? 26 : -26)); g.rotation.z = Math.sin(t * 1.4) * .1; }); }
    if (kind === 'cat') { g.add(mesh([part(sph(.13, 12, 10), '#3a4a7a', 0, -.05, -.05, 0, 0, 0, .9, .9, 1.25), part(sph(.115, 12, 10), '#46588f', 0, .07, .12), part(cone(.045, .09, 4), '#46588f', -.065, .175, .11, 0, .785, .15), part(cone(.045, .09, 4), '#46588f', .065, .175, .11, 0, .785, -.15), part(new THREE.OctahedronGeometry(.03, 0), '#ffe08a', 0, .135, .215), ...[-.045, .045].map(x => part(sph(.02, 8, 6), '#ffe9a8', x, .075, .222)), part(sph(.012, 6, 5), '#f0b8a8', 0, .04, .235), ...[[-.07, .06], [.07, .06], [-.07, -.14], [.07, -.14]].map(([x, z]) => part(sph(.035, 8, 6), w, x, -.16, z))])); const q = sub([part(cyl(.018, .025, .2, 6), '#3a4a7a', 0, .09, -.02, -.3), part(new THREE.OctahedronGeometry(.055, 0), '#ffe08a', 0, .21, -.055)], 0, -.02, -.2); mv.push(t => { q.rotation.z = Math.sin(t * 2.4) * .5; }); }
    if (kind === 'dragon') { g.add(mesh([part(sph(.13, 12, 10), '#5fae72', 0, -.05, 0, 0, 0, 0, .95, 1.05, 1.05), part(sph(.1, 12, 8), '#f0e2a4', 0, -.06, .055, 0, 0, 0, .8, .95, .9), part(sph(.115, 12, 10), '#6fc083', 0, .13, .06), part(sph(.06, 10, 8), '#8ad29a', 0, .1, .155, 0, 0, 0, 1.1, .7, 1), ...eyes(.16, .15, .055, .022), part(cone(.022, .08, 6), '#f6efd9', -.05, .25, .02, -.3), part(cone(.022, .08, 6), '#f6efd9', .05, .25, .02, -.3), part(cone(.06, .28, 7), '#5fae72', 0, -.12, -.2, -1.9), ...[0, 1, 2].map(i => part(cone(.025, .06, 4), '#e98f4e', 0, .13 - i * .09, -.075 - i * .035, -1)), ...[-.06, .06].map(x => part(sph(.04, 8, 6), '#4c9460', x, -.17, .05))])); const L = [-1, 1].map(x => sub([part(cone(.13, .26, 3), '#e98f4e', x * .15, .04, 0, 0, 0, -x * 1.35, 1, 1, .12)], x * .06, .02, -.08)); mv.push(t => { const r = Math.sin(t * 9) * .55; L[0].rotation.z = r; L[1].rotation.z = -r; }); }
    g.userData.mv = mv; return g;
  }

  /* 발자국 */
  let FT = null; const RAIN = ['#e2604f', '#ee9a45', '#f0cf4a', '#5cb270', '#4b97cf', '#8b68b8'];
  function footMats() { if (FT) return FT; const f = (k, c) => new THREE.MeshBasicMaterial({ map: canvasTex(96, 96, x => { x.fillStyle = c; icon(x, k, 48, 48, 38); }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); return FT = { boot: [f('boot', 'rgba(38,51,45,.5)')], star: [f('star', '#ffd75e')], flower: [f('flower', '#f29bb0'), f('flower', '#fff3d2')], bit: [f('0', '#1f7a58'), f('1', '#14513b')], rain: RAIN.map(c => f('dot', c)) }; }
  const footGeo = () => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); return g; };

  function rocket() {
    const g = new THREE.Group(), prof = [[.0, 5.1], [.16, 4.85], [.42, 4.2], [.62, 3.3], [.7, 2.4], [.66, 1.4], [.5, .65], [.46, .6]].reverse().map(p => new THREE.Vector2(p[0], p[1]));
    const parts = [part(new THREE.LatheGeometry(prof, 20), '#eceee2'), part(cone(.43, .95, 20), '#3a6b55', 0, 4.68), part(cyl(.705, .7, .16, 20), '#e6c06c', 0, 2.15), part(cyl(.36, .5, .32, 14), '#33433c', 0, .46), part(tor(.25, .05, 8, 20), '#e6c06c', 0, 3.1, .66, -.12), part(cyl(.23, .23, .05, 18), '#2a3b36', 0, 3.1, .67, Math.PI / 2 - .12), part(box(.42, .72, .05), '#d6ddcb', 0, 1.62, .66, .08)];
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + Math.PI / 3, sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.62, -.75); sh.lineTo(.62, -1.2); sh.lineTo(0, -.6); const f = new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: false }); f.translate(.55, 1.5, -.035); parts.push(part(f, '#3a6b55', 0, 0, 0, 0, a, 0)); }
    g.add(mesh(parts));
    const fl = new THREE.Mesh(cone(.34, 2, 12), new THREE.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: .9 })); fl.rotation.x = Math.PI; fl.position.y = -.7; fl.visible = false; g.add(fl);
    const f2 = new THREE.Mesh(cone(.18, 1.2, 10), new THREE.MeshBasicMaterial({ color: '#fff6dc' })); f2.rotation.x = Math.PI; f2.position.y = -.3; f2.visible = false; g.add(f2);
    g.userData.flame = on => { fl.visible = f2.visible = on; }; g.userData.fl = [fl, f2]; return g;
  }

  /* ─── 상태 ─── */
  let ren, cam, W, H, active = null, on = true, dirty = 0, T = 0, last = 0, tasks = [], quality = 1, slow = 0, dead = false;
  let earth, planet, ex, exE, rk, rkE, smoke, stars, atm, sky, look = Object.assign({}, LOOK0), ground, hemi, pal, prints = [], target;
  const roam = { on: false, k: 0, fp: false, fk: 0, f: V(0, 0, 1), hd: V(0, 0, 1), pitch: -.06, y: 0, vy: 0, mx: 0, my: 0, turn: 0, run: false, base: .42, step: 0, side: 1, auto: 0 }; let walkTk = 0, onMove = () => {}, onGround = () => {}, onBuild = () => {};
  const labels = []; let onPick = () => {}, onPickC = () => {}, shift = [0, 0], shiftT = [0, 0];
  const view = { dir: ring(.02), head: 0, z: 1.25, }, goal = { dir: ring(.02), head: 0, z: 1.25 };
  let prog = { rows: 0, forest: 0, nodes: [], regions: 0, tail: 0, lamps: 0, can: 0, cn: [] }, shown = { rows: 0, forest: 0, tail: 0, can: 0 };
  const CP = i => .768 + i * .0245, CROW = 246; const cnodes = [], cbuilds = [];
  let slabs, slabN, tailN, trees = [], clouds = [], nodes = [], builds = [], marks = [], lamps = [], folk = [], fireflies, moon;

  const tween = (ms, fn, ease = x => x * x * (3 - 2 * x)) => new Promise(r => { if (reduce) ms = Math.min(ms, 250); tasks.push({ t: 0, ms, fn, ease, r }); });
  const finishAll = () => { const a = tasks; tasks = []; a.forEach(k => { k.fn(1); k.r(); }); };

  function starField(n, r) { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = rnd() * 2 - 1, t = rnd() * TAU, s = Math.sqrt(1 - u * u); a.set([r * s * Math.cos(t), r * u, r * s * Math.sin(t)], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); return new THREE.Points(g, new THREE.PointsMaterial({ color: '#f3efd9', size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false })); }

  function buildPlanet() {
    const s = new THREE.Scene(); planet = s; s.background = C('#1b2a27'); s.fog = new THREE.Fog('#cdd8c4', 30, 80);
    hemi = new THREE.HemisphereLight('#f6f4e6', '#7c8c80', .72); s.add(hemi); const sun = new THREE.DirectionalLight('#fff0d4', .5); sun.position.set(-40, 62, 34); s.add(sun);
    // 땅
    const base = ico(1, quality ? 44 : 30), pos = base.attributes.position, n = pos.count, cache = new Map(), col = new Float32Array(n * 3), d = V();
    for (let i = 0; i < n; i++) { d.fromBufferAttribute(pos, i).normalize(); const k = d.x.toFixed(4) + d.y.toFixed(4) + d.z.toFixed(4); let h = cache.get(k); if (h === undefined) { h = height(d); cache.set(k, h); } pos.setXYZ(i, d.x * (R + h), d.y * (R + h), d.z * (R + h)); }
    const a = V(); for (let i = 0; i < n; i += 3) { a.set((pos.getX(i) + pos.getX(i+1) + pos.getX(i+2)) / 3, (pos.getY(i) + pos.getY(i+1) + pos.getY(i+2)) / 3, (pos.getZ(i) + pos.getZ(i+1) + pos.getZ(i+2)) / 3); const h = a.length() - R; a.normalize(); const c = colorAt(a, h); for (let j = 0; j < 3; j++) { col[(i+j)*3] = c.r; col[(i+j)*3+1] = c.g; col[(i+j)*3+2] = c.b; } }
    base.setAttribute('color', new THREE.BufferAttribute(col, 3)); base.computeVertexNormals(); ground = new THREE.Mesh(base, MAT); s.add(ground);
    const sea = new THREE.Mesh(new THREE.SphereGeometry(R, 72, 48), new THREE.MeshPhongMaterial({ color: '#7fb3a6', transparent: true, opacity: .8, shininess: 90, specular: '#050706' })); s.add(sea);
    atm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.13, 48, 32), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, uniforms: { k: { value: 1 } }, vertexShader: 'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n;varying vec3 v;uniform float k;void main(){float f=pow(clamp(-dot(n,v)*1.9,0.,1.),2.2);gl_FragColor=vec4(.86,.93,.80,f*.62*k);}' })); s.add(atm);
    stars = starField(1100, 230); s.add(stars);

    // 길 (한 줄에 돌 3장)
    slabN = 324; tailN = 45; slabs = new THREE.InstancedMesh(merge([part(box(.56, .12, .3), '#eaddb6')]), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: '#e0a53a', emissiveIntensity: .1 }), (slabN + tailN) * 3);
    slabs.frustumCulled = false; const m = new THREE.Matrix4(), z0 = new THREE.Matrix4().makeScale(0, 0, 0), dd = [];
    for (let i = 0; i < slabN + tailN; i++) for (let j = -1; j <= 1; j++) { const isT = i >= slabN, p = isT ? (i - slabN + .5) / tailN : (i + .5) / slabN, o = j * .62, dr = isT ? tail(p, o) : ring(p, o), nx = isT ? tail(p + .01, o) : ring(p + .002, o); const q = faceQ(dr, nx.sub(dr)).multiply(new THREE.Quaternion().setFromAxisAngle(POLE, (rnd() - .5) * .16)); dd.push({ p: dr.clone().multiplyScalar(R + Math.max(height(dr), .42) + .05), q, s: .9 + rnd() * .12 }); }
    slabs.userData.d = dd; for (let i = 0; i < dd.length; i++) slabs.setMatrixAt(i, z0); s.add(slabs);

    // 나무와 돌
    const conifer = merge([part(cyl(.06, .09, .4, 5), '#7b634d', 0, .2), part(cone(.42, .75, 7), '#5d8a6c', 0, .65), part(cone(.32, .62, 7), '#6b9876', 0, 1.02), part(cone(.2, .46, 7), '#7fa984', 0, 1.36)]);
    const round = merge([part(cyl(.055, .085, .6, 5), '#8a7057', 0, .3), part(ico(.42, 1), '#8fb27a', 0, .92, 0, 0, 0, 0, 1, .92, 1), part(ico(.24, 1), '#a4c188', .24, .72, .1)]);
    const flower = merge([part(cyl(.012, .012, .18, 4), '#6c9468', 0, .09), part(ico(.055, 0), '#f0e7c8', 0, .2), part(cyl(.012, .012, .13, 4), '#6c9468', .1, .065, .05), part(ico(.045, 0), '#e0a068', .1, .15, .05), part(cyl(.012, .012, .15, 4), '#6c9468', -.08, .075, .07), part(ico(.045, 0), '#e6c06c', -.08, .17, .07)]);
    const rock = merge([part(ico(.3, 0), '#ffffff', 0, .1, 0, .4, .3, 0, 1, .7, .9), part(ico(.16, 0), '#f0f0f0', .26, .05, .1)]);
    const palm = merge([part(cyl(.05, .08, .9, 5), '#93795c', 0, .45, 0, 0, 0, .1), ...[0,1,2,3,4].map(i => part(cone(.12, .75, 3), '#6f9f80', Math.cos(i*1.256)*.28 - .05, .9, Math.sin(i*1.256)*.28, 0, -i*1.256, -1.85, 1, 1, .4))]);
    const cactus = merge([part(cyl(.1, .12, .8, 7), '#7d9c74', 0, .4), part(cyl(.055, .055, .3, 6), '#7d9c74', .2, .5), part(cyl(.05, .05, .16, 6), '#7d9c74', .13, .38, 0, 0, 0, 1.57)]);
    const scatter = (geo, N, gen, o = {}) => { const im = new THREE.InstancedMesh(geo, o.col ? MAT.clone() : MAT, N), L = []; let t = 0; while (L.length < N && t++ < N * 30) { const d = gen(), pd = pathDist(d), h = height(d); if (pd < (o.pd || 1.5) || h < .2 || h > (o.max || 3.4)) continue; if (o.avoid && [...builds, ...cbuilds].some(b => b.dir.angleTo(d) * R < 1.9)) continue; const q = new THREE.Quaternion().setFromUnitVectors(POLE, d).multiply(new THREE.Quaternion().setFromAxisAngle(POLE, rnd() * TAU)); L.push({ p: d.clone().multiplyScalar(R + h - (h > 1 ? .2 : .03)), q, s: (o.s || 1) * (.7 + rnd() * .65), g: rnd(), c: 0 }); if (o.col) im.setColorAt(L.length - 1, C(o.col[Math.floor(rnd() * o.col.length)])); } im.count = L.length; im.frustumCulled = false; const it = { im, L, base: o.base ?? 1, grow: !!o.grow }; L.forEach((e, i) => { e.c = -1; }); s.add(im); trees.push(it); return it; };

    // 질문의 숲 여덟 자리와 건물
    const FN = 8; for (let i = 0; i < FN; i++) {
      const p = (i + .5) / 32, d = ring(p);
      const mk = new THREE.Group(), ringM = new THREE.Mesh(tor(.62, .07, 6, 26), new THREE.MeshLambertMaterial({ color: '#8c968c' })); ringM.rotation.x = Math.PI / 2; ringM.position.y = .08; const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.24, 0), new THREE.MeshLambertMaterial({ color: '#8c968c', flatShading: true })); gem.position.y = 1.75; gem.scale.y = 1.35; const hit = new THREE.Mesh(sph(1.05, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .9; hit.userData.node = i; mk.add(ringM, gem, hit); place(mk, d, 1); s.add(mk); nodes.push({ p, d, mk, ringM, gem, hit });
      const bd = ring(p, -3.1), b = place(forestBuild(i), bd, 1, 0); b.quaternion.copy(faceQ(bd, ring(p).sub(bd))); b.visible = false; b.scale.setScalar(.001); s.add(b); builds.push({ dir: bd, g: b, on: false });
    }
    for (let i = 0; i < 8; i++) {
      const p = CP(i), d = ring(p), mk = new THREE.Group(), ringM = new THREE.Mesh(tor(.62, .07, 6, 26), new THREE.MeshLambertMaterial({ color: '#8c968c' })); ringM.rotation.x = Math.PI / 2; ringM.position.y = .08; const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.24, 0), new THREE.MeshLambertMaterial({ color: '#8c968c', flatShading: true })); gem.position.y = 1.75; gem.scale.y = 1.35; const hit = new THREE.Mesh(sph(1.05, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .9; hit.userData.cnode = i; mk.add(ringM, gem, hit); place(mk, d, 1); s.add(mk); cnodes.push({ p, d, mk, ringM, gem, hit });
      const bd = ring(p, -3.1), b = place(canBuild(i), bd, 1, 0); b.quaternion.copy(faceQ(bd, ring(p).sub(bd))); b.visible = false; b.scale.setScalar(.001); s.add(b); cbuilds.push({ dir: bd, g: b });
    }
    const between = (a, b) => a + rnd() * (b - a);
    scatter(conifer, 210, () => ring(between(.0, .25), rnd() < .5 ? between(-8, -1.8) : between(1.8, 13)), { base: .34, grow: true, avoid: true });
    scatter(round, 120, () => ring(between(.0, .25), rnd() < .5 ? between(-8, -1.8) : between(1.8, 13)), { base: .3, grow: true, avoid: true });
    scatter(flower, 170, () => ring(between(.0, .25), (rnd() < .5 ? -1 : 1) * between(1.15, 2.6)), { base: .06, grow: true, pd: 1.1, s: 1.15 });
    scatter(rock, 60, () => ring(between(0, .25), between(-8, 12)), { col: ['#b9bfae', '#a3ab9c'], s: .8 });
    scatter(palm, 60, () => ring(between(.27, .49), between(-8, 12)), {});
    scatter(rock, 90, () => ring(between(.5, .75), between(-7, 14)), { col: ['#6b5a58', '#87746e', '#4f4242'], max: 5, s: 1.3 });
    scatter(cactus, 60, () => ring(between(.76, .945), between(-7, 13)), { max: 5, avoid: true, pd: 2.3 });
    scatter(rock, 50, () => ring(between(.76, .945), between(-7, 13)), { col: ['#c08a62', '#a96f4d'], max: 6, s: 1.4, avoid: true, pd: 2.6 });
    scatter(conifer, 120, () => dirAt(between(1.35, 2.6), rnd() * TAU), { max: 4 });

    // 등불 (미션 1의 한 강마다 하나)
    for (let i = 0; i < 10; i++) { const p = (i + .5) / 320, dr = ring(p, i % 2 ? 1.25 : -1.25), g = new THREE.Group(); g.add(mesh([part(cyl(.03, .045, .8, 6), '#4d5b50', 0, .4), part(cyl(.11, .09, .03, 8), '#4d5b50', 0, .8), part(cone(.14, .1, 8), '#4d5b50', 0, 1.06)])); const gl = new THREE.Mesh(sph(.095, 10, 8), new THREE.MeshBasicMaterial({ color: '#7f8a7c' })); gl.position.y = .91; const halo = new THREE.Sprite(GLOW.clone()); halo.scale.setScalar(1.7); halo.position.y = .91; halo.visible = false; g.add(gl, halo); place(g, dr, 1); g.visible = false; s.add(g); lamps.push({ g, gl, halo }); }
    // 착륙 기지
    const bs = place(mesh([part(cyl(1.5, 1.7, .14, 28), '#c7cbbb', 0, .05), part(tor(1.15, .04, 4, 36), '#e6c06c', 0, .13, 0, Math.PI / 2)]), BASE); s.add(bs);
    rk = rocket(); place(rk, BASE, .5, 0, .1); s.add(rk);

    // 다른 구역의 상징물
    const mark = (p, off, g, sc) => { const d = off === null ? CASTLE : ring(p, off); place(g, d, 1); g.quaternion.copy(faceQ(d, NORTH.clone().negate())); g.userData.s = sc; g.visible = false; s.add(g); marks.push(g); };
    mark(.375, -2.9, robotMark(), 1.25); mark(.625, -2.8, volcMark(), 1.2); mark(.863, -6.6, canMark(), 1.25); mark(0, null, castleMark(), 1.55);

    // 잠긴 구역의 구름
    const puff = ico(1, 1); for (let r = 0; r < 4; r++) { const N = r < 3 ? 34 : 12, im = new THREE.InstancedMesh(puff, new THREE.MeshLambertMaterial({ color: '#f4f3e8', transparent: true, opacity: .9 }), N), L = []; im.frustumCulled = false; for (let i = 0; i < N; i++) { const d = r < 3 ? ring(.25 + r * .25 + .02 + (i % 17) / 17 * (r === 2 ? .165 : .21), -3 + rnd() * 9) : dirAt(.9 + rnd() * .26, A0 + (rnd() - .5) * .34); L.push({ d, h: 3.1 + rnd() * 1.6, s: 1.1 + rnd() * 1.2, w: rnd() * TAU }); } s.add(im); clouds.push({ im, L, k: 1, t: 1, far: r === 3 }); }
    // 대회 위성
    { const g = new THREE.Group(); g.add(mesh([part(ico(2.3, 2), '#cfc9b2'), part(ico(.7, 0), '#aaa58f', 1.5, 1.35, .9), part(ico(.55, 0), '#b8b29c', -1.6, 1.1, .7), part(cyl(.5, .62, .5, 10), '#ece6d2', 0, 2.35, 0), part(sph(.5, 12, 8), '#3a6b55', 0, 2.6, 0), part(box(2.6, .06, .8), '#6f9184', 2.0, 2.9, -.4, 0, 0, .1), part(box(2.6, .06, .8), '#6f9184', -2.0, 2.9, -.4, 0, 0, -.1), part(cyl(.05, .05, 2.4, 6), '#4d5b50', 0, 2.85, -.4, 0, 0, 1.57)])); g.rotation.x = -.25; s.add(g); moon = g; }
    // 주민
    for (let i = 0; i < 26; i++) { const p = i < 14 ? (i + .8) / 60 : .25 + (i - 14) / 16.5, d = ring(p, (i % 2 ? 1 : -1) * (1.5 + rnd() * .5)), c = ['#c9a467', '#6f9a86', '#b9745a', '#8b8f7d'][i % 4], g = mesh([part(cone(.2, .5, 9), c, 0, .3), part(sph(.13, 10, 8), '#efe3c8', 0, .62), part(cone(.17, .16, 9), '#4d5b50', 0, .76), part(sph(.02, 6, 4), '#26332d', -.045, .63, .12), part(sph(.02, 6, 4), '#26332d', .045, .63, .12), part(cyl(.012, .012, .34, 5), '#7b634d', .2, .42), part(sph(.055, 8, 6), '#f4d488', .2, .6)]); place(g, d, 1, rnd() * TAU); g.visible = false; g.userData.w = rnd() * TAU; g.userData.base = g.position.clone(); g.userData.up = d; s.add(g); folk.push(g); }
    // 반딧불이
    { const N = 46, a = new Float32Array(N * 3); fireflies = []; for (let i = 0; i < N; i++) { const d = ring(rnd() * .25, (rnd() - .5) * 9); fireflies.push({ d, h: 1 + rnd() * 1.6, w: rnd() * TAU }); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const pt = new THREE.Points(g, new THREE.PointsMaterial({ map: GLOW.map, color: '#ffe7a0', size: .34, transparent: true, depthWrite: false, opacity: .95 })); pt.frustumCulled = false; s.add(pt); fireflies.pt = pt; }
    ex = explorer(look); s.add(ex); ex.userData.dir = ring(.004); setEx(ring(.004), ring(.02)); applyTrees(true); drawClouds(0);
    const fg = footGeo(); for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(fg, footMats().boot[0]); m.visible = false; m.userData.a = 9; s.add(m); prints.push(m); }
    target = new THREE.Mesh(tor(.42, .05, 6, 28), new THREE.MeshBasicMaterial({ color: '#fff1b8', transparent: true })); target.visible = false; target.userData.a = 9; s.add(target); setPal();
  }
  function setPal() { if (pal) planet.remove(pal); pal = palOf((LOOK.pal[look.pal] || LOOK.pal[0])[1]); pal.userData.p = null; planet.add(pal); }

  const wood = '#8f7355', dark = '#5e4b3a', cream = '#ece6d2', green = '#3a6b55', gold = '#e6c06c', st = '#b5bcab';
  function forestBuild(i) {
    const g = new THREE.Group(), P = [];
    if (i === 0) { P.push(part(cyl(1.1, 1.2, .12, 10), st, 0, .06)); for (const [x, z] of [[-.75, -.5], [.75, -.5], [-.75, .5], [.75, .5]]) P.push(part(cyl(.06, .07, 1.3, 6), wood, x, .75, z)); P.push(part(cone(1.4, .7, 4), green, 0, 1.75, 0, 0, Math.PI / 4), part(box(1, .08, .35), wood, 0, .45, -.45), part(sph(.13, 8, 6), gold, 0, 1.25)); }
    if (i === 1) { for (const x of [-1.2, 1.2]) for (const z of [-.3, .3]) P.push(part(cyl(.06, .07, 1.2, 6), dark, x, .6, z)); for (let k = 0; k < 13; k++) { const u = k / 6 - 1; P.push(part(box(.15, .05, .6), wood, u * 1.15, .35 + u * u * .4, 0)); for (const z of [-.3, .3]) P.push(part(cyl(.012, .012, .5, 4), dark, u * 1.15, .6 + u * u * .4, z)); } P.push(part(cyl(.9, .9, .06, 14), '#7fb3a6', 0, .02, 0, 0, 0, 0, 1, 1, .8)); }
    if (i === 2) { P.push(part(cyl(.07, .09, 2, 7), dark, 0, 1)); [[1.75, .25, gold], [1.4, -.3, cream], [1.05, .5, green]].forEach(([y, r, c], k) => P.push(part(box(.95, .24, .07), c, k % 2 ? -.25 : .25, y, .06, 0, r), part(cone(.17, .22, 4), c, k % 2 ? -.8 : .82, y, .06 - Math.sin(r) * .5, 0, r, k % 2 ? 1.57 : -1.57, 1, 1, .4))); }
    if (i === 3) { P.push(part(box(1.7, 1, 1.2), cream, 0, .5), part(cyl(.02, .95, .75, 4), '#b9745a', 0, 1.36, 0, 0, Math.PI / 4, 0, 1.35, 1, 1), part(box(.4, .65, .05), dark, -.35, .33, .61), part(box(.42, .36, .05), gold, .4, .55, .61), part(box(.22, .6, .22), st, .5, 1.6, -.2), part(box(.4, .4, .4), green, 1.25, .2, .3, 0, .4)); }
    if (i === 4) { P.push(part(cyl(.16, .34, 1.7, 8), wood, 0, .85), part(ico(1.05, 1), '#86ac78', 0, 2.3), part(ico(.7, 1), '#9cbd86', .8, 1.95, .2), part(ico(.7, 1), '#749d70', -.8, 2, -.1)); for (let k = 0; k < 9; k++) { const a = k * 2.4; P.push(part(sph(.1, 8, 6), gold, Math.cos(a) * (.75 + k % 3 * .25), 1.65 + (k % 4) * .28, Math.sin(a) * .85)); } }
    if (i === 5) { for (const x of [-1, 1]) P.push(part(box(.5, 2.1, .5), st, x, 1.05), part(box(.66, .16, .66), cream, x, 2.16), part(cone(.34, .5, 6), green, x, 2.5)); P.push(part(tor(.98, .17, 6, 16, Math.PI), st, 0, 2, 0), part(cyl(.32, .32, .1, 20), gold, 0, 3, 0, Math.PI / 2), part(tor(.16, .04, 6, 16), '#8a6a24', 0, 3, .06)); }
    if (i === 6) { P.push(part(box(2, .15, 1.3), st, 0, .07)); [[-.6, '#6f9a86'], [0, '#c9a467'], [.6, '#b9745a']].forEach(([x, c], k) => P.push(part(box(.52, .9 + k * .25, 1), c, x, .6 + k * .12), part(box(.3, .06, .04), cream, x, .65, .52), part(box(.3, .06, .04), cream, x, .85, .52), part(box(.6, .08, 1.1), dark, x, 1.1 + k * .25))); }
    if (i === 7) { P.push(part(cyl(1.05, 1.1, .7, 16), cream, 0, .35), part(sph(1, 18, 10), '#a9c7b7', 0, .7, 0, 0, 0, 0, 1, .85, 1), part(tor(1.02, .05, 5, 28), green, 0, .72, 0, Math.PI / 2), part(cyl(.09, .13, .9, 8), dark, .35, 1.65, .3, .7), part(box(.42, .5, .08), green, 0, .28, 1.05), part(cyl(.25, .25, 1.3, 10), cream, -1.15, .65, -.2), part(cone(.32, .4, 10), '#b9745a', -1.15, 1.5, -.2)); }
    g.add(mesh(P)); return g;
  }
  /* 파이썬 협곡: 미션마다 하나씩 생기는 건물 */
  function canBuild(i) {
    const g = new THREE.Group(), P = [], sand = '#c08a62', clay = '#a96f4d', teal = '#5b9a8c';
    if (i === 0) { P.push(part(box(1.7, .9, 1.2), cream, 0, .45), part(box(1.9, .12, 1.4), clay, 0, .96), part(box(.4, .62, .05), dark, -.45, .31, .61), part(box(.62, .42, .05), '#33433c', .4, .52, .61), part(box(.34, .05, .02), gold, .34, .6, .645), part(box(.2, .05, .02), '#8fd0b0', .27, .48, .645), part(cyl(.02, .02, .7, 5), dark, .6, 1.35, -.3), part(sph(.09, 8, 6), gold, .6, 1.72, -.3)); }
    if (i === 1) { P.push(part(cyl(.08, .1, 1.6, 7), dark, 0, .8), part(box(1.1, 1.1, .12), gold, 0, 1.95, 0, 0, 0, Math.PI / 4), part(box(.72, .72, .15), cream, 0, 1.95, 0, 0, 0, Math.PI / 4), part(box(.75, .16, .1), '#5d8a6c', -.95, 1.15, .05, 0, 0, .35), part(cone(.17, .24, 4), '#5d8a6c', -1.4, .98, .05, 0, 0, 1.92, 1, 1, .5), part(box(.75, .16, .1), '#b9745a', .95, 1.15, .05, 0, 0, -.35), part(cone(.17, .24, 4), '#b9745a', 1.4, .98, .05, 0, 0, -1.92, 1, 1, .5), part(cyl(.5, .6, .16, 10), clay, 0, .08)); }
    if (i === 2) { P.push(part(box(.9, 1.7, .8), sand, .55, .85), part(cone(.8, .55, 4), clay, .55, 1.97, 0, 0, Math.PI / 4), part(tor(.82, .08, 6, 22), wood, -.35, 1, .55), part(cyl(.13, .13, .3, 8), dark, -.35, 1, .5, Math.PI / 2)); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; P.push(part(box(.07, .8, .05), wood, -.35 + Math.cos(a) * .4, 1 + Math.sin(a) * .4, .55, 0, 0, a - Math.PI / 2), part(box(.3, .06, .34), dark, -.35 + Math.cos(a) * .85, 1 + Math.sin(a) * .85, .55, 0, 0, a)); } P.push(part(box(2.2, .06, .7), '#7fb3a6', -.1, .05, .6)); }
    if (i === 3) { P.push(part(box(3, .05, .1), dark, 0, .06, -.25), part(box(3, .05, .1), dark, 0, .06, .25)); [teal, gold, '#b9745a', cream].forEach((c, k) => { const x = -1.12 + k * .75; P.push(part(box(.62, .5, .62), c, x, .45), part(box(.5, .16, .5), k % 2 ? '#8a6a24' : '#efe3c8', x, .75)); for (const z of [-.28, .28]) for (const u of [-.18, .18]) P.push(part(cyl(.1, .1, .07, 9), dark, x + u, .16, z, Math.PI / 2)); }); }
    if (i === 4) { P.push(part(cyl(.75, .85, 1.1, 10), cream, 0, .55), part(cyl(.6, .66, .9, 10), sand, 0, 1.5), part(cyl(.45, .5, .7, 10), cream, 0, 2.25), part(cone(.62, .7, 10), clay, 0, 2.95), part(box(.36, .6, .1), dark, 0, .3, .8)); for (const [y, r] of [[1.12, .8], [1.98, .62], [2.6, .5]]) P.push(part(tor(r, .05, 5, 22), gold, 0, y, 0, Math.PI / 2)); for (let k = 0; k < 6; k++) P.push(part(box(.13, .34, .07), ['#5d8a6c', '#b9745a', teal][k % 3], -.95 + (k % 3) * .12, .2, .75 + Math.floor(k / 3) * .2)); }
    if (i === 5) { for (const x of [-1, 1]) P.push(part(cyl(.32, .42, 2.2, 7), sand, x, 1.1), part(cyl(.42, .36, .2, 7), cream, x, 2.3)); P.push(part(box(2.9, .34, .6), clay, 0, 2.55), part(box(1.1, .6, .12), cream, 0, 3, .1), part(cyl(.2, .2, .1, 16), gold, 0, 3, .18, Math.PI / 2)); }
    if (i === 6) { P.push(part(box(1.1, 1.9, .8), teal, 0, .95), part(box(.84, .62, .06), '#26332d', 0, 1.35, .42, -.12), part(box(.14, .14, .03), gold, -.2, 1.35, .47), part(box(.14, .14, .03), '#e0a068', .15, 1.45, .47), part(box(1, .1, .42), dark, 0, .9, .55, .2), part(cyl(.03, .03, .2, 6), cream, -.25, 1.03, .58), part(sph(.08, 8, 6), '#b9745a', -.25, 1.16, .58), part(cyl(.06, .06, .05, 10), gold, .15, .98, .6), part(cyl(.06, .06, .05, 10), '#b9745a', .33, .98, .6), part(box(1.2, .3, .3), gold, 0, 1.98, .3)); }
    if (i === 7) { P.push(part(box(2.2, .16, 1.2), st, 0, .08)); [.7, 1.2, .95, 1.75].forEach((h, k) => P.push(part(box(.36, h, .5), [teal, gold, '#b9745a', '#5d8a6c'][k], -.75 + k * .5, .16 + h / 2))); P.push(part(cyl(.05, .05, 2.3, 6), dark, 1.15, 1.2, -.3), part(sph(.4, 14, 8), cream, 1.15, 2.4, -.3, 0, 0, 0, 1, .5, 1)); }
    g.add(mesh(P)); return g;
  }
  function robotMark() { const P = [part(cyl(1.4, 1.5, .2, 12), st, 0, .1), part(box(1.1, 1, .8), '#8fb0a4', 0, 1.25), part(box(.8, .6, .7), cream, 0, 2.15), part(cyl(.1, .1, .05, 10), green, -.18, 2.2, .36, 1.57), part(cyl(.1, .1, .05, 10), green, .18, 2.2, .36, 1.57), part(cyl(.02, .02, .4, 5), dark, 0, 2.65), part(sph(.08, 8, 6), gold, 0, 2.88), part(box(.28, .6, .34), dark, -.3, .5), part(box(.28, .6, .34), dark, .3, .5), part(box(.2, .85, .25), '#6f9184', -.75, 1.2), part(box(.2, .85, .25), '#6f9184', .75, 1.65, 0, 0, 0, 2.6), part(cyl(.3, .3, .06, 12), gold, 0, 1.25, .42, 1.57)]; for (let i = 0; i < 8; i++) P.push(part(box(.1, .16, .06), gold, Math.cos(i * .785) * .33, 1.25 + Math.sin(i * .785) * .33, .42, 0, 0, i * .785 - 1.57)); const g = new THREE.Group(); g.add(mesh(P)); return g; }
  function volcMark() { const P = [part(cyl(1.2, 1.35, .7, 8), '#5c4c4b', 0, .35), part(sph(.95, 16, 10), '#e2d5c3', 0, .8), part(cyl(.14, .2, 1.3, 8), dark, .3, 1.7, .4, .75), part(tor(.98, .06, 5, 24), '#d97b4a', 0, .75, 0, 1.57)];[[-1.5, .5, 1.3], [1.6, -.2, 1.7], [-1.2, -.9, 1]].forEach(([x, z, h]) => P.push(part(cone(.24, h, 5), '#e2925f', x, h / 2, z), part(cone(.15, h * .6, 5), '#f0bd84', x + .25, h * .3, z + .1))); const g = new THREE.Group(); g.add(mesh(P)); return g; }
  function canMark() { const P = []; for (const x of [-1.3, 0, 1.3]) P.push(part(box(.42, 1.7, .6), '#c08a62', x, .85)); P.push(part(box(3.4, .22, .8), '#a96f4d', 0, 1.78), part(box(.9, .9, .7), cream, 0, 2.3), part(cone(.75, .6, 4), green, 0, 3.05, 0, 0, .785)); for (let i = 0; i < 5; i++) P.push(part(cyl(.13, .13, .5, 8), i % 2 ? gold : green, -.8 + i * .4, .16 + Math.abs(i - 2) * .02, .9, 0, 0, 1.57)); const g = new THREE.Group(); g.add(mesh(P)); return g; }
  function castleMark() { const P = [part(cyl(1.6, 1.75, .3, 12), st, 0, .15), part(box(1.7, 1.2, 1.3), cream, 0, .9), part(box(.45, .75, .08), dark, 0, .65, .67), part(cyl(.42, .46, 2.5, 10), cream, 0, 1.6, -.35), part(cone(.56, 1, 10), green, 0, 3.35, -.35), part(sph(.09, 8, 6), gold, 0, 3.92, -.35)]; for (const [x, z] of [[-.95, .6], [.95, .6], [-.95, -.6], [.95, -.6]]) P.push(part(cyl(.27, .3, 1.7, 9), '#dcd6c1', x, 1.05, z), part(cone(.37, .65, 9), gold, x, 2.2, z)); const g = new THREE.Group(); g.add(mesh(P)); return g; }

  const M = () => new THREE.Matrix4(), tmp = V();
  function applyTrees(now) { let moving = false; const m = M(); for (const t of trees) { let ch = false; const lim = t.grow ? t.base + (1 - t.base) * shown.forest : 2; t.L.forEach((e, i) => { const want = e.g < lim ? 1 : 0; if (e.c === want) return; e.c = now || e.c < 0 ? want : clamp(e.c + Math.sign(want - e.c) * .035, 0, 1); if (e.c !== want) moving = true; const b = e.c < 1 && e.c > 0 ? e.c * (1 + .5 * Math.sin(e.c * Math.PI)) : e.c; m.compose(e.p, e.q, tmp.setScalar(e.s * b + 1e-5)); t.im.setMatrixAt(i, m); ch = true; }); if (ch) t.im.instanceMatrix.needsUpdate = true; } return moving; }
  function drawSlabs() { const m = M(), d = slabs.userData.d; for (let i = 0; i < d.length; i++) { const row = Math.floor(i / 3), v = row < slabN ? Math.max(shown.rows - row, row >= CROW ? shown.can - (row - CROW) : 0) : shown.tail - (row - slabN), k = clamp(v, 0, 1), e = d[i], b = k < 1 ? k * (1 + .4 * Math.sin(k * Math.PI)) : 1; m.compose(tmp.copy(e.p).addScaledVector(e.p, (1 - k) * .02), e.q, V(e.s * b + 1e-5, b + 1e-5, e.s * b + 1e-5)); slabs.setMatrixAt(i, m); } slabs.instanceMatrix.needsUpdate = true; }
  function drawClouds(t) { const m = M(), q = new THREE.Quaternion(), p = V(); for (const c of clouds) { const K = c.k * (c.far ? sm(.3, .6, view.z) : 1); c.im.visible = K > .01; if (!c.im.visible) continue; c.L.forEach((e, i) => { const K = c.k * (c.far ? sm(.3, .6, view.z) : 1) * (roam.k > .01 ? mix(1, sm(7, 13, e.d.angleTo(ex.userData.dir) * R), roam.k * (1 - sm(.2, .6, view.z))) : 1); p.copy(e.d).multiplyScalar(R + e.h + (1 - K) * 5 + Math.sin(t * .4 + e.w) * .15); q.setFromUnitVectors(POLE, e.d); m.compose(p, q, tmp.set(e.s * 1.35 * K, e.s * .62 * K, e.s * K)); c.im.setMatrixAt(i, m); }); c.im.instanceMatrix.needsUpdate = true; } }

  function setEx(d, toward) { const u = d.clone().normalize(); ex.position.copy(u).multiplyScalar(R + Math.max(height(u) + .08, -.42) + roam.y); if (toward) { const f = toward.clone().sub(u); if (f.lengthSq() > 1e-8) ex.quaternion.copy(faceQ(u, f)); } ex.scale.setScalar(.95); ex.userData.dir = u; }

  /* 카메라 */
  function near() { const p = W / H < .8; return p ? { h: 7.4, b: 10.5 } : { h: 5.3, b: 9.2 }; }
  const poleT = d => { let t = POLE.clone().addScaledVector(d, -d.y); if (t.lengthSq() < .001) t = NORTH.clone(); return t.normalize(); };
  const flat = (v, n) => v.addScaledVector(n, -v.dot(n)).normalize();
  const M4 = new THREE.Matrix4(), Q1 = new THREE.Quaternion();
  function camFor(v) {
    const z = v.z, k = sm(0, 1, clamp(z, 0, 1)), n = v.dir.clone().lerp(POLE, k).normalize(), N = near(), rk = roam.k, up0 = (roam.base - .42) * rk * (1 - k);
    N.h = mix(N.h, W / H < .8 ? 4.6 : 3.1, rk); N.b = mix(N.b, W / H < .8 ? 7.4 : 6.1, rk);
    let t = roam.on ? roam.f.clone() : poleT(v.dir); t.lerp(NORTH, k); t.x += 1e-4; flat(t, n); if (!roam.on) t.applyAxisAngle(n, v.head);
    const far = Math.max(71, 71 * 1.02 / Math.min(1, W / H * .98)), h = z > 1 ? far + (z - 1) * 330 : Math.exp(mix(Math.log(N.h), Math.log(far), k)), b = N.b * (1 - k) + Math.sin(k * Math.PI) * 6;
    cam.position.copy(n).multiplyScalar(R + h + up0).addScaledVector(t, -b);
    const g = R + height(cam.position.clone().normalize()) + mix(1.6, 1.1, rk); if (cam.position.length() < g) cam.position.setLength(g);
    cam.up.copy(n).multiplyScalar(1 - k).addScaledVector(t, k + .001).normalize();
    cam.lookAt(v.dir.clone().multiplyScalar(R + 1 + up0).addScaledVector(t, mix(2.2, 1.2, rk)).multiplyScalar(1 - k));
    const fk = sm(0, 1, roam.fk) * (1 - k), fov = mix(42, W / H < .8 ? 76 : 64, fk); if (Math.abs(cam.fov - fov) > .05) { cam.fov = fov; cam.updateProjectionMatrix(); }
    if (fk > .001) { const u = ex.userData.dir, f = flat(roam.f.clone(), u), e = ex.position.clone().addScaledVector(u, 1.06 + Math.abs(Math.sin(T * 9)) * .035 * Math.min(1, ex.userData.walk || 0)).addScaledVector(f, .12), to = f.clone().multiplyScalar(Math.cos(roam.pitch)).addScaledVector(u, Math.sin(roam.pitch)); Q1.setFromRotationMatrix(M4.lookAt(V(), to, u)); cam.position.lerp(e, fk); cam.quaternion.slerp(Q1, fk); }
  }

  /* 자유롭게 걷기 */
  const headOf = () => { const n = ex.userData.dir, b = poleT(n), f = flat(roam.f.clone(), n); return Math.atan2(new THREE.Vector3().crossVectors(b, f).dot(n), b.dot(f)); };
  function roamOn() { if (roam.on) return; const n = view.dir.clone(); roam.f.copy(flat(poleT(n).applyAxisAngle(n, view.head), ex.userData.dir)); roam.on = true; roam.base = height(ex.userData.dir); goal.dir.copy(ex.userData.dir); }
  function roamOff() { if (!roam.on || roam.fp) return; view.head = headOf(); goal.head = 0; roam.on = false; }
  function blocks() { const L = []; builds.forEach(b => b.g.visible && L.push([b.dir, 1.35])); cbuilds.forEach(b => b.g.visible && L.push([b.dir, 1.35])); marks.forEach((g, i) => g.visible && L.push([g.position.clone().normalize(), i === 3 ? 3 : 2])); L.push([BASE, .75]); return L; }
  function collide(d) { for (const [c, r] of blocks()) { const a = d.angleTo(c) * R; if (a < r && a > 1e-4) { const o = flat(d.clone().sub(c), c); d.copy(c).multiplyScalar(Math.cos(r / R)).addScaledVector(o, Math.sin(r / R)).normalize(); } } return d; }
  function dropPrint(u, h) { if (height(u) < 0 || roam.y > .1) return; const m = prints.shift(); prints.push(m); const L = footMats()[(LOOK.foot[look.foot] || LOOK.foot[0])[1]]; m.material = L[(roam.step++) % L.length]; roam.side *= -1; const r = new THREE.Vector3().crossVectors(h, u).normalize(), p = u.clone().addScaledVector(r, roam.side * .13 / R).normalize(); m.position.copy(p).multiplyScalar(R + Math.max(height(p), pathDist(p) < .95 ? .42 : -1) + .13); m.quaternion.copy(faceQ(p, h)); m.userData.a = 0; m.userData.s = look.foot ? .34 : .26; m.visible = true; }
  let lastP = null, regionNow = -1;
  const regionOf = d => { const phi = Math.acos(clamp(d.y, -1, 1)), p = progressOf(d); return d.angleTo(CASTLE) * R < 5 ? 4 : phi > 1.42 ? 5 : p > .955 || p < .25 ? 0 : p < .5 ? 1 : p < .75 ? 2 : 3; };
  const d0 = v => ex.userData.dir.angleTo(v) * R;
  function roamStep(dt) {
    const E = ex.userData, u = E.dir, mvg = Math.hypot(roam.mx, roam.my) > .08 && view.z < .5;
    if (roam.vy || roam.y > 0) { roam.vy -= 6.4 * dt; roam.y = Math.max(0, roam.y + roam.vy * dt); if (roam.y === 0) roam.vy = 0; if (!mvg) setEx(u, null); }
    if (roam.turn && roam.fp) { roamOn(); roam.f.applyAxisAngle(u, -roam.turn * dt * 1.9); }
    if (mvg) {
      walkTk++; roam.auto = 0; roamOn(); flat(roam.f, u); const right = new THREE.Vector3().crossVectors(roam.f, u), m = roam.f.clone().multiplyScalar(roam.my).addScaledVector(right, roam.mx), len = Math.min(1, m.length()); m.normalize();
      const wet = height(u) < -.1, sp = (roam.run ? 6.6 : 3.9) * len * (wet ? .6 : 1), nd = u.clone().addScaledVector(m, sp * dt / R).normalize(); const up = (height(nd) - height(u)) / Math.max(.001, sp * dt); if (up > 1.1) nd.copy(u).addScaledVector(m, sp * dt / R * 1.1 / up).normalize(); collide(nd);
      roam.hd.lerp(m, 1 - Math.pow(.0006, dt)); if (roam.hd.lengthSq() < .01) roam.hd.copy(m); flat(roam.hd, nd); flat(roam.f, nd); setEx(nd, nd.clone().add(roam.hd)); E.walk = roam.run ? 1.6 : 1;
      if (!roam.fp && roam.my > -.2) roam.f.applyAxisAngle(nd, -Math.atan2(m.dot(right), m.dot(roam.f)) * dt * .75);
    } else if (roam.auto && roam.on) { const q = ex.quaternion, f = flat(V(0, 0, 1).applyQuaternion(q), u), r = new THREE.Vector3().crossVectors(roam.f, u); roam.f.applyAxisAngle(u, -Math.atan2(f.dot(r), f.dot(roam.f)) * Math.min(1, dt * 2.4)); flat(roam.f, u); }
    else if (!roam.auto) E.walk = 0;
    if (roam.on && view.z < .5) goal.dir.copy(ex.userData.dir);
    if (roam.chase) { if (roam.on || !roam.auto) { if (!roam.on) goal.dir.copy(roam.chase[1]); roam.chase = null; } else if (d0(roam.chase[0]) < 4) { goal.dir.copy(roam.chase[1]); roam.chase = null; } else goal.dir.copy(ex.userData.dir); }
    roam.base = mix(roam.base, Math.max(0, height(ex.userData.dir)), 1 - Math.pow(.02, dt)); roam.k = mix(roam.k, roam.on ? 1 : 0, 1 - Math.pow(.05, dt)); if (roam.k < .002) roam.k = 0; roam.fk = clamp(roam.fk + (roam.fp ? 1 : -1) * dt * 2.4, 0, 1);
    const d = ex.userData.dir; if (!lastP) lastP = d.clone(); if (d.angleTo(lastP) * R > .42) { const h = flat(d.clone().sub(lastP), d); if (d.angleTo(lastP) * R < 2 && E.walk) dropPrint(d, h); lastP = d.clone(); }
    prints.forEach(p => { if (!p.visible) return; const a = p.userData.a += dt, k = Math.min(1, a * 9) * (1 - sm(3.6, 5, a)); p.scale.setScalar(p.userData.s * k + 1e-4); if (a > 5) p.visible = false; });
    if (target.visible) { const a = target.userData.a += dt; target.scale.setScalar(1 + Math.sin(a * 6) * .12); target.material.opacity = 1 - sm(1.6, 2.4, a); if (a > 2.4) target.visible = false; }
    if (roam.on) { const r = regionOf(d); if (r !== regionNow) { regionNow = r; onMove(r); } } else regionNow = -1;
    if (pal.children.length) { const f = flat(roam.fp ? roam.f.clone() : V(0, 0, 1).applyQuaternion(ex.quaternion), d), r = new THREE.Vector3().crossVectors(f, d), w = ex.position.clone().addScaledVector(d, (roam.fp ? .82 : 1.05) + Math.sin(T * 2.1) * .07).addScaledVector(r, roam.fp ? 1.35 : .72).addScaledVector(f, roam.fp ? 2.9 : -.3); if (!pal.userData.p || pal.userData.p.distanceTo(w) > 9) pal.userData.p = w.clone(); pal.userData.p.lerp(w, 1 - Math.pow(.012, dt)); pal.position.copy(pal.userData.p); pal.quaternion.slerp(faceQ(d, f), 1 - Math.pow(.01, dt)); pal.visible = view.z < .6 && !ex.userData.hide; pal.children.length && palMove(pal); }
  }
  const palMove = p => { const q = p.quaternion.clone(), e = p.rotation.clone(); p.userData.mv.forEach(m => m(T)); if (p.parent === planet) p.quaternion.copy(q); };

  function skyBy(z) { const k = sm(.12, .75, z); hemi.position.copy(view.dir).lerp(POLE, k).normalize(); const a = C('#cfdac6'), b = C('#1a2925'); planet.background.copy(a.lerp(b, k)); planet.fog.color.copy(planet.background); planet.fog.near = mix(20, 400, k); planet.fog.far = mix(62, 900, k); stars.material.opacity = k * .85; atm.material.uniforms.k.value = mix(.25, 1, k); slabs.material.emissiveIntensity = mix(.12, .62, k); }

  function project() {
    for (const L of labels) { const w = L.moon ? moon.position.clone().add(V(0, 0, 4.3)) : L.dir.clone().multiplyScalar(R + height(L.dir) + L.lift); const facing = L.moon || L.dir.clone().multiplyScalar(R).sub(cam.position).dot(L.dir) < -1.5, z = view.z, okz = z >= L.min && z <= L.max; w.project(cam); const dist = roam.fk > .5 && !L.moon ? L.dir.clone().multiplyScalar(R + 1).distanceTo(cam.position) : 0, vis = active === planet && L.show !== false && (roam.fk > .5 && !L.moon ? dist < 11 && w.z < 1 : facing) && okz && w.z < 1 && Math.abs(w.x) < 1.05 && Math.abs(w.y) < 1.05; L.el.style.visibility = vis ? 'visible' : 'hidden'; if (vis) L.el.style.transform = `translate(-50%,-50%) translate(${((w.x + 1) / 2 * W).toFixed(1)}px,${((1 - w.y) / 2 * H).toFixed(1)}px)`; }
  }

  function setProgress(p, now) {
    prog = Object.assign({}, prog, p); clouds.forEach((c, i) => c.t = prog.regions > i || i === 2 ? 0 : 1);
    [...nodes, ...cnodes].forEach((n, i) => { const s = i < 8 ? prog.nodes[i] : prog.cn[i - 8], c = s === 'done' ? '#e6c06c' : s === 'now' ? '#57a27f' : '#97a196'; n.ringM.material.color.set(c); n.gem.material.color.set(c); n.gem.material.emissive.set(s === 'lock' ? '#000000' : s === 'now' ? '#1d5b40' : '#6b4f14'); n.gem.visible = s === 'now'; });
    lamps.forEach((l, i) => { const o = i < prog.lamps; l.g.visible = o; l.halo.visible = o; l.gl.material.color.set(o ? '#ffe7a6' : '#7f8a7c'); }); folk.forEach((f, i) => f.visible = i < (prog.folk || 0));
    if (now) { shown.rows = prog.rows; shown.tail = prog.tail; shown.forest = prog.forest; shown.can = prog.can; drawSlabs(); cbuilds.forEach((b, i) => { const o = prog.cn[i] === 'done'; b.g.visible = o; b.g.scale.setScalar(o ? .92 : .001); }); applyTrees(true); clouds.forEach(c => c.k = c.t); builds.forEach((b, i) => { const o = prog.nodes[i] === 'done'; b.g.visible = o; b.g.scale.setScalar(o ? .92 : .001); }); marks.forEach((g, i) => { const o = prog.regions > i + 1; g.visible = o; g.scale.setScalar(o ? g.userData.s : .001); }); }
  }


  /* 홈페이지에 보여 주는 작은 별 */
  let az = -.5, tl = .62, ds = 78, gaz = null, gtl = .62, gds = 78, fo = 0, gfo = 0, tgt = null, lx = 0, ly = 0, hemiL, sunL, idle = 1;
  function mini(cv) {
    ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); ren.outputEncoding = THREE.LinearEncoding; quality = 0; look = Object.assign({}, LOOK0);
    MAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,190,1)'); gr.addColorStop(.25, 'rgba(255,220,140,.55)'); gr.addColorStop(1, 'rgba(255,210,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); GLOW = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false });
    cam = new THREE.PerspectiveCamera(42, 1, 1, 400); buildPlanet(); planet.background = null; planet.fog.near = 900; planet.fog.far = 1000; ex.visible = pal.visible = stars.visible = false; [...nodes, ...cnodes].forEach(n => n.mk.visible = false); slabs.material.emissiveIntensity = .3; view.z = 1; moon.visible = false; planet.traverse(o => { if (o.isDirectionalLight) sunL = o; });
    grow(1);
  }
  /* 0: 아무것도 없는 별, 1: 다 이어진 별 */
  function grow(k) { const L = n => Array(8).fill(0).map((_, i) => k * 1.0001 >= n + i * .03 ? 'done' : 'lock'); setProgress({ rows: Math.round(324 * Math.min(1, k / .94)), tail: Math.round(45 * clamp((k - .94) / .06, 0, 1)), forest: Math.min(1, k / .25), nodes: L(.03), regions: k >= 1 ? 5 : Math.floor(k / .25), lamps: Math.min(10, Math.floor(k * 40)), folk: Math.round(26 * k), can: 0, cn: L(.72) }, true); }
  function tick(dt) {
    T += dt; if (idle) az += dt * .1; const s = 1 - Math.pow(.02, dt); if (gaz !== null) { const d = Math.atan2(Math.sin(gaz - az), Math.cos(gaz - az)); az += d * s; } tl += (gtl - tl) * s; ds += (gds - ds) * s; fo += (gfo - fo) * s; if (!gfo && fo < .002) fo = 0;
    const a = az + lx, t = clamp(tl + ly, .15, 1.45), n = dirAt(t, a), up = POLE.clone(); W = ren.domElement.clientWidth || 1; H = ren.domElement.clientHeight || 1;
    cam.position.copy(n).multiplyScalar(R + ds * Math.max(1, 1.02 / (W / H))); cam.up.copy(up); cam.lookAt(0, 0, 0);
    if (fo && tgt) { const k = fo * fo * (3 - 2 * fo), wide = Math.max(1, 1.25 / (W / H)), e = dirAt(tgt.p, a).multiplyScalar(R + tgt.h * wide), q0 = cam.quaternion.clone(), p0 = cam.position.clone(); cam.position.copy(e); cam.up.copy(tgt.c); cam.lookAt(tgt.c.clone().multiplyScalar(R + tgt.y)); const q1 = cam.quaternion.clone(); const d = mix(p0.length(), e.length(), k); cam.position.copy(p0.normalize().lerp(e.normalize(), k).normalize().multiplyScalar(d)); cam.quaternion.copy(q0.slerp(q1, k)); } hemi.position.copy(n).lerp(POLE, .4).normalize(); const r = new THREE.Vector3().crossVectors(up, n).normalize(); sunL.position.copy(n).multiplyScalar(40).addScaledVector(r, -38).addScaledVector(POLE, 34);
    drawClouds(T); folk.forEach(f => { if (f.visible) f.position.copy(f.userData.base).addScaledVector(f.userData.up, Math.abs(Math.sin(T * 2 + f.userData.w)) * .07); });
    ren.render(planet, cam);
  }
  /* 지역마다 내려다보는 자리: c 바라볼 곳, p 카메라 위도, h 카메라 높이, y 눈높이 */
  const SPOT = [{ c: ring(.1, -2.2), p: 1.0, h: 7.4, y: .6 }, { c: ring(.375, -2.9), p: 1.02, h: 6.6, y: 1.6 }, { c: VOLC, p: 1.52, h: 12.5, y: 3.4 }, { c: ring(.855, -2.6), p: 1.04, h: 9.6, y: 2 }, { c: CASTLE, p: 1.45, h: 7, y: 2.2 }];
  return { mini, grow, tick, size(w, h) { ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }, spin(x, y) { idle = 0; gfo = 0; gaz = null; az -= x * .006; gtl = tl = clamp(tl - y * .004, .2, 1.4); }, rest() { idle = 1; }, lean(x, y) { lx += (x - lx) * .06; ly += (y - ly) * .06; }, go(i) { if (i < 0) { gfo = 0; gaz = null; gtl = .62; idle = 1; return; } idle = 0; tgt = SPOT[i]; gaz = Math.atan2(-tgt.c.z, tgt.c.x); gtl = .7; gfo = 1; }, set(a, t, d) { az = a; tl = gtl = t; ds = gds = d; gaz = null; fo = gfo = 0; }, get az() { return az; } };
};
})();
