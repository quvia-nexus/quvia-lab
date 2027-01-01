/* 큐비아 행성: 홈페이지에 보여 주는 3D 별. Copyright 큐비아 탐구학원 */
(() => {
/* ───────── 3D 세계 (지구 발사장 + 큐비아 행성) ───────── */
const LOOKS = {
    suit: [['숲', '#4f7f68'], ['모래', '#c9a467'], ['노을', '#c4694a'], ['돌', '#7f8a86'], ['자두', '#7d5872'], ['하늘', '#5f9cc4'], ['산호', '#e2857a', 'f5'], ['레몬', '#e3c94f', 'c1'], ['눈', '#dfe7e6', 'c2'], ['용암', '#a8362a', 'c4'], ['밤하늘', '#2f3f6b', 'f10'], ['황금', '#d9a520', 'c6'], ['바다', '#3d6da8']],
    pat: [['민무늬', ''], ['줄무늬', 'stripe'], ['두 가지 색', 'two'], ['별자리', 'star', 'f10'], ['회로', 'chip', 'c1']],
    sex: [['남자', 0], ['여자', 1]], hair: [['짧은 머리'], ['단발머리'], ['땋은 머리'], ['말총머리'], ['곱슬머리'], ['삐죽 머리'], ['똥머리'], ['긴 머리'], ['가르마 머리'], ['바가지 머리'], ['까까머리'], ['곱슬 긴 머리'], ['양갈래 머리'], ['숏컷']], hc: [['검정', '#2f2420'], ['짙은 갈색', '#5a3a2a'], ['갈색', '#8a4b2c'], ['밝은 갈색', '#c58a3e'], ['금색', '#e3c178'], ['빨강', '#a2473a'], ['파랑', '#5f7f92'], ['보라', '#8f7aa3']], skin: [['1번', '#f4d0b4'], ['2번', '#edbd9b'], ['3번', '#e0a57e'], ['4번', '#c98d66'], ['5번', '#a16d4c'], ['6번', '#7d4e37']], eye: [['동그란 눈'], ['웃는 눈'], ['큰 눈'], ['작은 눈']], acc: [['없음'], ['동그란 안경'], ['네모 안경'], ['주근깨'], ['반창고'], ['머리띠'], ['리본'], ['꽃핀'], ['별핀'], ['헤드폰']],
    helmet: [['둥근 헬멧', 'round'], ['각진 헬멧', 'cut'], ['안테나', 'ant'], ['고양이 귀', 'cat'], ['새싹', 'leaf', 'f1'], ['잠수부', 'dive', 'c2'], ['공룡 뿔', 'dino', 'c3'], ['왕관', 'crown', 'c6']],
    gear: [['탐사 배낭', 'pack'], ['추진기', 'jet'], ['깃발', 'flag'], ['책가방', 'bag'], ['나비 날개', 'wing', 'f7'], ['풍선', 'ball', 'c2'], ['태엽', 'key', 'c3'], ['망토', 'cape', 'c5']],
    pal: [['혼자 가기', ''], ['떠다니는 책', 'book'], ['꼬마 로봇', 'bot'], ['드론', 'drone'], ['별 고양이', 'cat', 'f10'], ['아기 용', 'dragon', 'c6'], ['꼬마 위성', 'sat', 'c4'], ['박사 부엉이', 'owl', 'f13'], ['별 해파리', 'jelly', 'c5']],
    foot: [['장화', 'boot'], ['별', 'star'], ['꽃', 'flower', 'f3'], ['0과 1', 'bit', 'c4'], ['조약돌', 'rain', 'c5'], ['수정', 'gem', 'c2'], ['톱니바퀴', 'cog', 'c1'], ['고양이 발', 'paw', 'f14']],
    emb: [['없음', ''], ['별', 'star'], ['번개', 'bolt'], ['하트', 'heart'], ['물음표', 'ask'], ['톱니', 'gear']],
  };
const LOOK0 = { sex: 0, hair: 0, hc: 0, skin: 1, eye: 0, acc: 0, suit: 0, pat: 0, helmet: 0, gear: 0, pal: 0, foot: 0, emb: 0, name: '' };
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
  function tagMat(name, emb) { return new THREE.MeshBasicMaterial({ map: canvasTex(320, 144, x => { x.fillStyle = '#fffdf3'; x.fillRect(0, 0, 320, 144); x.fillStyle = '#e6c06c'; x.fillRect(0, 0, 320, 16); x.fillStyle = '#26332d'; const n = [...name].slice(0, 5).join(''); if (emb) { x.fillStyle = '#a8492d'; const ei = EMBK.indexOf(emb), er = n ? 44 : 56; if (EMBI && ei >= 0) x.drawImage(EMBI, ei * 128, 0, 128, 128, (n ? 52 : 160) - er, 80 - er, er * 2, er * 2); else icon(x, emb, n ? 52 : 160, 82, n ? 32 : 46); x.fillStyle = '#26332d'; } if (n) { const w = emb ? 210 : 290; let z = 84; x.textAlign = 'center'; x.textBaseline = 'middle'; do { x.font = `800 ${z}px Pretendard,"Malgun Gothic",sans-serif`; z -= 4; } while (x.measureText(n).width > w && z > 24); x.fillText(n, emb ? 200 : 160, 86); } }) }); }

  const explorer = () => new THREE.Group();
  /*END*/

  /* 발자국 */
  const footGeo = () => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); return g; };

  /* ───────── 원장님 그림: 로켓, 건물, 친구, 발자국 ───────── */
  const ART = 'planet/img/b/', SIZE = {"b1": [363, 480], "b2": [468, 399], "d7": [480, 447], "a6": [480, 412], "b3": [466, 399], "b7": [480, 403], "b8": [480, 480], "c6": [366, 480], "d5": [480, 376], "c2": [480, 323], "a7": [372, 480], "d8": [480, 357], "p6": [360, 191], "c4": [480, 435], "b5": [373, 458], "a3": [441, 480], "a1": [419, 480], "p7": [352, 360], "b4": [466, 399], "c8": [480, 404], "d1": [480, 322], "p5": [345, 360], "a5": [480, 407], "a8": [480, 446], "c5": [480, 268], "a2": [480, 415], "d4": [480, 438], "d3": [461, 480], "d2": [480, 329], "c7": [480, 394], "c3": [480, 461], "p1": [360, 257], "b6": [373, 460], "p3": [360, 146], "p4": [242, 360], "d6": [214, 480], "c1": [480, 450], "p8": [303, 360], "a4": [480, 441], "p2": [336, 360]}, TX = {}, IMGS = {};
  function artImg(n) { return IMGS[n] || (IMGS[n] = new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = ART + n + '.webp'; })); }
  function artMap(m, n, o = {}) { const t = new THREE.Texture(); t.anisotropy = 4; if (o.n) { t.repeat.set(1 / o.n, 1); t.offset.set(o.i / o.n, 0); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } m.map = t; m.visible = false; m.userData.keep = 1; artImg(n).then(im => { if (!im) return; t.image = im; t.needsUpdate = true; m.visible = true; m.needsUpdate = true; }); return m; }
  const EMBK = ['star', 'bolt', 'heart', 'ask', 'gear']; let EMBI = null;
  const artReady = 1 ? null : Promise.race([Promise.all([artImg('rkb'), artImg('rkw'), artImg('emb').then(i => EMBI = i)]), new Promise(r => setTimeout(r, 5000))]);
  const M3 = null;
  /*SOLID-END*/
  let PALM = {};
  /* 멀리서 볼수록 우주인을 키워 어디 있는지 보이게 하고, 머리 위에 표시를 띄운다. 발밑 화살표는 다음 미션 쪽을 가리킨다 */
  const bigger = () => 1 + 3.6 * Math.pow(sm(.02, 1, view.z), 1.1); let GD = null, pin = null, arrow = null;
  function guideStep() {
    if (!pin) { pin = new THREE.Mesh(cone(.17, .36, 4), new THREE.MeshBasicMaterial({ color: '#d4402a' })); planet.add(pin); const h = new THREE.Shape(); [[0, .62], [.42, 0], [.16, .08], [.16, -.42], [-.16, -.42], [-.16, .08], [-.42, 0]].forEach(([x, y], i) => h[i ? 'lineTo' : 'moveTo'](x, y)); const g = new THREE.ShapeGeometry(h); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); arrow = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#f2b52e', side: THREE.DoubleSide, transparent: true, opacity: .95, depthTest: false })); arrow.renderOrder = 5; planet.add(arrow); }
    if (roam.on) ovT = 0; else if (goal.z < .3) ovT = 0; OV += (ovT - OV) * .07; const u = ex.userData.dir, k = bigger(), on = !ex.userData.hide && active === planet; pin.visible = on && view.z > .1 && !roam.fp; if (pin.visible) { pin.position.copy(ex.position).addScaledVector(u, (1.62 + Math.sin(T * 4) * .07) * k); pin.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(POLE, u.clone().negate())); pin.scale.setScalar(k); }
    const far = GD ? GD.angleTo(u) * R : 0; arrow.visible = !!GD && on && far > 5 && !PL && roam.fk < .3; if (arrow.visible) { let f = flat(GD.clone().sub(u), u); const off2 = Math.abs(Math.acos(clamp(u.y, -1, 1)) - PHI0) * R; if (off2 < 5 && far > 9) { let dp = progressOf(GD) - progressOf(u); dp -= Math.round(dp); f = flat(ring(progressOf(u) + Math.sign(dp) * .03).sub(u), u); } arrow.position.copy(ex.position).addScaledVector(f, (1.35 + Math.sin(T * 3.2) * .1) * k).addScaledVector(u, .12); arrow.quaternion.copy(faceQ(u, f)); arrow.scale.setScalar(k * .8); }
  }
  function palOf(kind) {
    if (kind && M3 && M3.pals[kind]) { const o = new THREE.Group(), i = M3.pals[kind](); i.scale.setScalar({ drone: .76, sat: .84, book: 1.12, bot: .96, dragon: .98 }[kind] || 1.04); o.add(i); o.userData.mv = [t => i.userData.mv.forEach(f => f(t))]; return o; }
    const g = new THREE.Group(); g.userData.mv = []; const n = { book: 'p1', bot: 'p2', drone: 'p3', cat: 'p4', dragon: 'p5', sat: 'p6', owl: 'p7', jelly: 'p8' }[kind]; if (!n) return g;
    const m = PALM[n] || (PALM[n] = artMap(new THREE.SpriteMaterial({ transparent: true, alphaTest: .03, depthWrite: false }), n)), s = new THREE.Sprite(m), [w, h] = SIZE[n], k = { p1: .62, p3: .7, p6: .72 }[n] || .66; s.scale.set(k * w / Math.max(w, h), k * h / Math.max(w, h), 1); g.add(s);
    g.userData.mv.push(t => { m.rotation = Math.sin(t * (kind === 'drone' || kind === 'bot' ? 3.1 : 1.7)) * (kind === 'owl' || kind === 'cat' || kind === 'dragon' ? .05 : .09); }); return g;
  }
  let FT = null;
  function footMats() { if (FT) return FT; const f = (n, c) => Array.from({ length: c }, (_, i) => artMap(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), n, { n: c, i })); return FT = { boot: f('g1', 2), star: f('g2', 3), flower: f('g3', 3), bit: f('g4', 3), rain: f('g5', 3), gem: f('g6', 3), cog: f('g7', 1), paw: f('g8', 3) }; }
  /* 로켓: 앞·옆 그림을 몸통에 둘러 입히고, 날개는 앞 그림을 두께 있는 판에 입힌다 */
  let RKM = null;
  function rocket() {
    const g = new THREE.Group(), U = 5.1 / 1367, y = p => (1445 - p) * U, Y0 = 78, Y1 = 1325;
    if (!RKM) RKM = { b: artMap(new THREE.MeshPhongMaterial({ color: C('#ffffff').multiplyScalar(1.34), shininess: 38, specular: '#30322f' }), 'rkb'), w: artMap(new THREE.MeshPhongMaterial({ color: C('#ffffff').multiplyScalar(1.34), shininess: 26, specular: '#262826' }), 'rkw'), m: new THREE.MeshPhongMaterial({ vertexColors: true, color: C('#ffffff').multiplyScalar(1.2), shininess: 60, specular: '#6a6660' }) };
    const pr = [[0, 78], [9, 79], [16, 82], [26, 90], [38, 105], [50, 125], [60, 150], [80, 200], [97, 250], [112, 300], [121, 350], [127, 400], [131, 450], [134, 550], [134, 700], [134, 900], [134, 1100], [134, 1318], [128, 1325]], L = new THREE.LatheGeometry(pr.slice().reverse().map(p => new THREE.Vector2(p[0] * U, y(p[1]))), 56, -Math.PI, TAU), q = L.attributes.position, uv = L.attributes.uv;
    for (let i = 0; i < q.count; i++) uv.setY(i, 1 - ((1445 - q.getY(i) / U) - Y0) / (Y1 - Y0)); g.add(new THREE.Mesh(L, RKM.b));
    const wing = (P, z0) => { const s = new THREE.Shape(); P.forEach(([a, b], i) => s[i ? 'lineTo' : 'moveTo']((a - 517) * U, y(b))); const e = new THREE.ExtrudeGeometry(s, { depth: 9 * U, bevelEnabled: true, bevelSize: 2 * U, bevelThickness: 3 * U, bevelSegments: 2 }), p = e.attributes.position, w = e.attributes.uv; e.translate(0, 0, -4.5 * U); for (let i = 0; i < p.count; i++) w.setXY(i, (p.getX(i) / U + 517 - 215) / 600, 1 - ((1445 - p.getY(i) / U) - 230) / 1130); g.add(new THREE.Mesh(e, RKM.w)); };
    for (const s of [1, -1]) { const X = a => 517 + s * a; wing([[X(100), 262], [X(120), 262], [X(228), 378], [X(231), 462], [X(133), 442], [X(110), 442]]); wing([[X(130), 985], [X(154), 985], [X(278), 1178], [X(279), 1341], [X(160), 1304], [X(130), 1304]]); }
    const M2 = [], cap = (geo, c, ...a) => { const k = geo.index ? geo.toNonIndexed() : geo; k.applyMatrix4(new THREE.Matrix4().compose(V(a[0], a[1], a[2]), new THREE.Quaternion(), V(a[3] || 1, a[4] || 1, a[5] || 1))); const n = k.attributes.position.count, C3 = new Float32Array(n * 3), p = k.attributes.position; for (let i = 0; i < n; i++) { const w = typeof c === 'function' ? c(p.getY(i)) : C(c); C3.set([w.r, w.g, w.b], i * 3); } k.setAttribute('color', new THREE.BufferAttribute(C3, 3)); M2.push(k); };
    for (const s of [-1, 1]) { cap(new THREE.SphereGeometry(1, 20, 24), '#a8a49c', s * 122 * U, y(345), 0, 20 * U, 134 * U, 24 * U); cap(new THREE.SphereGeometry(1, 20, 28), '#aaa69e', s * 132 * U, y(1105), 0, 30 * U, 232 * U, 39 * U); }
    cap(new THREE.CylinderGeometry(124 * U, 118 * U, 14 * U, 40), '#4a4642', 0, y(1330), 0);
    const bell = [[14, 1330], [18, 1342], [14, 1356], [21, 1372], [27, 1392], [34, 1418], [40, 1443], [37, 1443], [24, 1396], [8, 1372]].map(p => new THREE.Vector2(p[0] * U, y(p[1]) - y(1445))), dk = C('#57524d'), cu = C('#7d5a48'), lt = C('#8b867e');
    for (let i = 0; i < 7; i++) { const a = i * TAU / 6 + Math.PI / 6, r = i < 6 ? 84 * U : 0; cap(new THREE.LatheGeometry(bell.slice().reverse(), 22), v => { const k = v / (115 * U); return k > .62 ? lt.clone().lerp(dk, .4) : dk.clone().lerp(cu, clamp(1 - k * 2.6, 0, .75)); }, Math.sin(a) * r, 0, Math.cos(a) * r); }
    RKM.m.side = THREE.DoubleSide; g.add(new THREE.Mesh(merge(M2), RKM.m));
    const fl = new THREE.Mesh(cone(.44, 2.2, 14), new THREE.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: .9 })); fl.rotation.x = Math.PI; fl.position.y = -1.05; fl.visible = false; g.add(fl);
    const f2 = new THREE.Mesh(cone(.24, 1.4, 12), new THREE.MeshBasicMaterial({ color: '#fff6dc' })); f2.rotation.x = Math.PI; f2.position.y = -.65; f2.visible = false; g.add(f2);
    g.userData.flame = on => { fl.visible = f2.visible = on; }; g.userData.fl = [fl, f2]; return g;
  }

  /* ─── 건물: 그림을 늘 보는 쪽으로 세운다. 자리는 학생이 고른다 ─── */
  const BD = {}, BW = 3.7, ALPHA = {}; let PL = null, onBuild = () => {}, treeDirty = 0;
  const bGeo = {}, geoOf = n => bGeo[n] || (bGeo[n] = (() => { const [w, h] = SIZE[n], a = { a7: .2, c6: .2, d6: .22, b1: .2, d3: .24, c3: .24, a3: .26 }[n] || .29, g = new THREE.PlaneGeometry(1, h / w); g.translate(0, h / w * .5 - a, 0); return g; })());
  const wOf = n => BW * ({ a7: .86, c6: .86, d6: .84, b1: .72, a8: 1.16, a3: 1.06 }[n] || 1);
  const SH = {}, JOB = [], FOOT = { b8: [1.72, 0, 1.55], d6: [1.24], a1: [1.42], d1: [3.86, 2.25], d2: null, e1: [1.46], e2: [3.26, 2.24], e3: [1.36], e4: [.98], e5: [3.5, 2.16], e6: [1.58], c5: [4.05, 1.4], c4: [3.3, 2.8], c7: [3.5, 2.8] }, BS = .88;
  const solid = n => SH[n] || (SH[n] = (() => { const o = new THREE.Group(); o.userData.solid = 1; o.userData.mv = []; JOB.push(() => { const g = M3.B[n](), f = FOOT[n], k = !f ? null : f.length === 2 ? box(f[0], 1.1, f[1]) : cyl(f[0], f[0] * .98, 1.1, 36); o.userData.mv = g.userData.mv; o.add(g); if (!f) return; if (f.length === 3) k.scale(1, 1, f[2] / f[0]); const m = new THREE.Mesh(k, new THREE.MeshLambertMaterial({ color: n === 'c7' ? '#a9764c' : n === 'c4' ? '#7b5b3e' : '#a29c8b' })); m.position.y = n === 'c7' ? -.72 : -.6; if (n === 'd1') m.position.y = -.5; o.add(m); }); return o; })());
  const jobs = all => { do { if (JOB.length) JOB.shift()(); } while (all && JOB.length); };
  function bMesh(n) { if (M3 && M3.B[n]) return solid(n); const m = new THREE.Mesh(geoOf(n), artMap(new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .05, side: THREE.DoubleSide }), n)); m.frustumCulled = false; artImg(n).then(im => { if (!im || ALPHA[n]) return; try { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 64, 64); ALPHA[n] = x.getImageData(0, 0, 64, 64).data; } catch (e) {} }); return m; }
  function putB(b, d) { b.d = d.clone().normalize(); const t = Math.atan2(1, 0); const h0 = height(b.d); let h = h0; for (let i = 0; i < 4; i++) h = Math.min(h0 + .4, Math.max(h, height(off(b.d, i * t, 1)) - .25)); if (b.id === 'd2') { h = Math.max(.12, h0); for (let i = 0; i < 8; i++) h = Math.max(h, Math.min(h0 + .9, height(off(b.d, i * TAU / 8, 2.7)))); } b.P = b.d.clone().multiplyScalar(R + h + .05); }
  function off(d, a, r) { const n = poleT(d), e = new THREE.Vector3().crossVectors(d, n); return d.clone().addScaledVector(n, Math.cos(a) * r / R).addScaledVector(e, Math.sin(a) * r / R).normalize(); }
  /* L: [{ id, d, f }] 세워 둔 건물 전부 */
  function setBuilds(L, now) {
    const keep = new Set(L.map(b => b.id)); for (const id in BD) if (!keep.has(id)) BD[id].want = 0;
    L.forEach(({ id, d, f }) => { let b = BD[id]; if (!b) { b = BD[id] = { id, k: now ? 1 : 0, m: bMesh(id) }; planet.add(b.m); } b.f = f; b.want = 1; if (now) b.k = 1; if (!b.d || b.d.distanceTo(d) > 1e-4) { putB(b, d); treeDirty = 1; } }); treeDirty = 1;
  }
  function hideTrees() { const L = Object.values(BD).filter(b => b.want).map(b => b.d); if (PL) L.push(PL.d); for (const t of trees) t.L.forEach(e => { if (!e.d) e.d = e.p.clone().normalize(); e.h = L.some(d => d.angleTo(e.d) * R < 2.35) || doors.some(q => q.d.angleTo(e.d) * R < 3.9) || folk.some(f => f.userData.on && !f.userData.none && f.userData.home.angleTo(e.d) * R < (t.grow ? 1.7 : .9)); }); dirty = 1; treeDirty = 0; }
  function faceB(b, k) { if (b.m.userData.solid) { const u = b.P.clone().normalize(), t = ring(progressOf(u)).sub(u), f = flat(t.lengthSq() < 1e-5 ? NORTH.clone() : t, u).applyAxisAngle(u, (b.f || 0) * Math.PI / 4); b.Fw = f; b.Sd = new THREE.Vector3().crossVectors(u, f); if (b.m.parent !== planet) planet.add(b.m); b.m.position.copy(b.P); b.m.quaternion.copy(faceQ(u, f)); b.m.scale.setScalar(Math.max(.001, k * BS)); const near = ex && ex.userData.dir && ex.userData.dir.angleTo(u) * R < 3.6; if (b.fast > T) b.tx = (b.tx || 0) + .09; b.m.userData.mv.forEach(q => q(T + (b.tx || 0), near)); return; } const m = b.m, W0 = wOf(b.id), v = cam.position.clone().sub(b.P), D = v.length(), q = Math.min(.4, W0 * .62 / D), s = W0 * k * (1 - q); m.position.copy(b.P).addScaledVector(v, q); m.quaternion.copy(cam.quaternion); m.scale.set(b.f ? -s : s, s, 1); }
  function drawBuilds(dt) {
    jobs(); drawDoors(dt); if (treeDirty) hideTrees(); const fp = roam.fk > .5;
    for (const id in BD) { const b = BD[id], hid = PL && PL.id === id; b.k = clamp(b.k + (b.want ? 1 : -1) * dt * 2.4, 0, 1); if (!b.want && b.k === 0) { planet.remove(b.m); delete BD[id]; treeDirty = 1; continue; } const e = b.k; b.m.visible = !hid && b.P.clone().normalize().dot(cam.position.clone().normalize()) > R / cam.position.length() - .22; if (b.m.visible) faceB(b, b.want ? e * (1 + .45 * Math.sin(e * Math.PI)) : e); }
    if (PL) { faceB(PL, 1 + Math.sin(T * 5) * .012); if (!PL.m.userData.solid) PL.m.material.opacity = PL.why ? .55 : .92; PL.m.visible = !PL.why || Math.sin(T * 9) > -.2; PL.ring.material.color.set(PL.why ? '#d4402a' : '#3fa56b'); }
  }
  /* LV마다 끝에 있는 관문: 길이 바위 언덕 속 동굴로 이어지고, 그 안에 문이 있다. 그 LV을 마치면 열린다 */
  const doors = [], ROCKS = [['#7d9d5e', '#8c9078', '#73786a'], ['#d3c18a', '#bba97c', '#8f9f86'], ['#57494a', '#463b3d', '#6b5550'], ['#c9845c', '#b06d47', '#96593a'], ['#8fa66c', '#aaa694', '#918d7e']];
  function cave(z) {
    const PF = [[-2.0, 0], [-.7, 0], [.7, 0], [2.0, 0], [2.55, .42], [2.45, 1.15], [1.75, 1.95], [.6, 2.5], [-.7, 2.55], [-1.8, 1.95], [-2.45, 1.1], [-2.55, .4]], N = 26, m = PF.length, P = [], nz = (a, b, c) => Math.sin(a * 2.3 + z * 7) * Math.sin(b * 2.9 + z) * .6 + Math.sin(a * 5.1 + b * 3.7 + c * 4.3 + z * 3) * .4;
    for (let i = 0; i <= N; i++) { const t = -.22 + (Math.PI + .44) * i / N, c = Math.cos(t), s = Math.sin(t), low = Math.pow(Math.abs(c), 3); P.push(PF.map(([zz, r], k) => { const e = k < 4 ? .07 : .34 * Math.min(1, r + .3), w = nz(c * 2.2 + r, zz, s * 2), rx = 1.36 + r * (1 + low * .55) + w * e, ry = 2.02 + r * .82 + w * e * .8; return V(c * rx, s * ry - .12, zz * (1 + low * .18) + (k > 3 ? nz(s * 3, r * 2, c * 2) * .22 : 0)); })); }
    const pos = [], col = [], [T1, T2, T3] = ROCKS[z].map(C), tri = (a, b, c, inn) => { const n = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize(), u = n.y, q = a.x * 1.7 + a.y * 2.3 + a.z * 3.1, w = (inn ? T3.clone().multiplyScalar(.42 + .1 * Math.sin(q * 3)) : u > .52 ? T1.clone() : (Math.sin(a.y * 3.6 + q * .2) > .1 ? T2.clone() : T3.clone())).multiplyScalar(.94 + .1 * Math.sin(q * 7)); for (const p of [a, b, c]) { pos.push(p.x, p.y, p.z); col.push(w.r, w.g, w.b); } };
    for (let i = 0; i < N; i++) for (let k = 0; k < m; k++) { const a = P[i][k], b = P[i][(k + 1) % m], c = P[i + 1][(k + 1) % m], d = P[i + 1][k], inn = k < 3; if ((i + k) % 2) { tri(a, b, c, inn); tri(a, c, d, inn); } else { tri(a, b, d, inn); tri(b, c, d, inn); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.computeVertexNormals();
    const mt = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, transparent: true }), o = new THREE.Group(), L = [], add = (g, c, x, y, zz, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => L.push(part(g, c, x, y, zz, rx, ry, rz, sx, sy, sz)); o.add(new THREE.Mesh(G, mt)); const rk = ROCKS[z];
    for (const [x, zz, s] of [[2.15, 2.75, .55], [-2.35, 2.6, .7], [2.9, 2.1, .4], [-3.05, 1.8, .45], [2.4, -2.7, .6], [-2.1, -2.8, .5], [-2.9, -2.2, .38], [1.75, 3.15, .28], [-1.8, 3.1, .24], [1.8, -3.1, .3]]) add(ico(1, 0), rk[1 + (s * 100 | 0) % 2], x, s * .35, zz, s * 9, x, 0, s, s * .8, s);
    const top = (x, zz) => { const t = Math.acos(clamp(x / 3.6, -1, 1)); return Math.sin(t) * 4.0 - .1 - Math.abs(zz) * .28; };
    if (z === 0 || z === 4) for (const [x, zz, s] of [[-1.5, .4, .62], [.4, -.6, .5], [1.6, .5, .7], [-.5, .9, .42], [2.3, -.7, .5], [-2.4, -.4, .55]]) { const y = top(x, zz) - .25; add(cyl(.06, .09, .4, 6), '#6b5138', x, y + .15 * s, zz, 0, 0, 0, s); for (let i = 0; i < 3; i++) add(cone(.5 - i * .12, .62, 7), ['#4d7a58', '#568662', '#61936c'][i], x, y + (.55 + i * .38) * s, zz, 0, i, 0, s); }
    if (z === 1) for (const [x, zz, s] of [[-1.7, .3, 1], [1.8, -.3, .85]]) { const y = top(x, zz) - .2; add(cyl(.05, .09, 1.1, 6), '#8a6b48', x, y + .5 * s, zz, 0, 0, .16, s); for (let i = 0; i < 6; i++) add(cone(.12, .95, 4), '#5d9468', x - .09 * s + Math.cos(i * 1.05) * .4 * s, y + 1.0 * s, zz + Math.sin(i * 1.05) * .4 * s, Math.sin(i * 1.05) * 1.9, 0, -Math.cos(i * 1.05) * 1.9, s, s, s * .4); }
    if (z === 3) for (const [x, zz, s] of [[-1.6, .3, .8], [1.9, -.2, .65], [.2, -.7, .5]]) { const y = top(x, zz) - .2; add(cyl(.13, .15, 1.0, 7), '#5f8a5c', x, y + .45 * s, zz, 0, 0, 0, s); add(cyl(.08, .08, .4, 6), '#5f8a5c', x + .25 * s, y + .6 * s, zz, 0, 0, 0, s); add(cyl(.07, .07, .22, 6), '#5f8a5c', x + .15 * s, y + .45 * s, zz, 0, 0, 1.57, s); }
    if (z === 2) { const lv = o.userData.lv = new THREE.MeshBasicMaterial({ color: '#ff8a3c', transparent: true }), q = []; for (const [x, y, zz, a, l] of [[1.75, 1.5, 2.62, .5, 1.1], [-1.95, 1.2, 2.6, -.35, .9], [-1.2, 2.75, 2.28, -.9, .8], [1.9, 1.3, -2.6, -.4, 1], [-1.7, 1.7, -2.55, .5, .9]]) q.push(part(box(.09, l, .12), '#fff', x, y, zz, 0, 0, a)); o.add(mesh(q, lv)); }
    /* 입구 등불 */
    for (const s of [-1, 1]) for (const f of [-1, 1]) { add(cyl(.035, .05, .95, 6), '#4d5b50', s * 1.62, .45, f * 3.0); add(cone(.15, .11, 8), '#4d5b50', s * 1.62, 1.16, f * 3.0); const b = new THREE.Mesh(sph(.1, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe7a6' })), h = new THREE.Sprite(GLOW.clone()); b.position.set(s * 1.62, 1.0, f * 3.0); h.position.copy(b.position); h.scale.setScalar(1.3); o.add(b, h); }
    { const v = document.createElement('canvas'); v.width = 256; v.height = 80; const x = v.getContext('2d'); x.fillStyle = '#6b5138'; x.fillRect(0, 0, 256, 80); x.fillStyle = '#7d6146'; x.fillRect(7, 7, 242, 66); x.fillStyle = '#ffe9b8'; x.font = '800 50px Pretendard, "Noto Sans KR", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(['2단계', '1단계', '3단계', '4단계', '공통'][z] || '', 128, 43); const sm2 = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(v), transparent: true }); for (const f of [1, -1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.36, .43), sm2); b.position.set(0, 2.68, f * 2.93); if (f < 0) b.rotation.y = Math.PI; o.add(b); add(box(1.5, .55, .12), '#5b4430', 0, 2.68, f * 2.86); for (const q of [-1, 1]) add(cyl(.05, .05, .5, 6), '#4a3727', q * .5, 2.75, f * 2.68, 1.57); } o.userData.sg = sm2; }
    const dm = MAT.clone(); dm.transparent = true; o.add(mesh(L, dm)); o.userData.mt = [mt, dm, o.userData.sg].concat(o.userData.lv || []); return o;
  }
  const TPO = t => tail(t);
  function buildDoors() { const put = (d, to, i) => { const g = cave(i), h = height(d); g.position.copy(d).multiplyScalar(R + Math.max(h, .05) + .06); g.quaternion.copy(faceQ(d, to.sub(d))); planet.add(g); doors.push({ g, d, i, open: false, m: null, o: 1 }); }; [.257, .5, .728, .943].forEach((p, i) => put(ring(p), ring(p - .01), i)); put(tail(.9), tail(.85), 4); treeDirty = 1; }
  function setDoors(now) { const N = prog.nodes, c = prog.cn, r = prog.regions || 0; doors.forEach(d => { d.open = r >= 5 || (d.i === 0 ? N.every(x => x === 'done') : d.i === 3 ? c[5] === 'done' : r > d.i + 1); if (now && d.m) d.m.userData.set(d.open, true); d.now = now; }); }
  function drawDoors(dt) {
    const hold = document.body.classList.contains('gained'), u = ex.userData.dir; let made = 0;
    doors.forEach(d => { d.g.visible = d.d.dot(cam.position.clone().normalize()) > R / cam.position.length() - .3; if (!d.g.visible) return;
      if (M3 && !d.m && !made++) { d.m = M3.door('LV.' + (d.i + 1)); d.m.userData.set(d.open, d.now !== false); d.m.scale.setScalar(.76); d.m.position.y = .04; d.g.add(d.m); }
      if (d.m) { const op = d.open || !!SEAT && SEAT.kind === 'ride' && u.angleTo(d.d) * R < 5.5 || !!roam.auto && !roam.on && u.angleTo(d.d) * R < 4; if (!hold && d.m.userData.open !== op) d.m.userData.set(op, false); d.m.userData.step(dt); }
      const ci = roam.fk < .4 && active === planet && cam.position.distanceTo(d.g.position) < 4.3 && u.angleTo(d.d) * R > 1.2; if (d.m) d.m.visible = !ci; const inn = ci ? .05 : !ex.userData.hide && roam.fk < .4 && view.z < .85 && u && u.angleTo(d.d) * R < 3.1 ? .3 : 1; d.o += (inn - d.o) * .12; d.g.userData.mt.forEach(m => { m.opacity = d.o; m.depthWrite = d.o > .6; }); });
  }
  /* ─── 건물 위를 걷기: 건물마다의 앞뒤(z)와 좌우(x)로 자리를 잰다 ─── */
  const locB = (b, d) => { const w = d.clone().sub(b.P.clone().normalize()).multiplyScalar(R / BS); return [w.dot(b.Sd), w.dot(b.Fw)]; }, unB = (b, x, z) => b.P.clone().normalize().addScaledVector(b.Sd, x * BS / R).addScaledVector(b.Fw, z * BS / R).normalize();
  const aimB = b => { const u = b.P.clone().normalize(), t = ring(progressOf(u)).sub(u); b.Fw = flat(t.lengthSq() < 1e-5 ? NORTH.clone() : t, u).applyAxisAngle(u, (b.f || 0) * Math.PI / 4); b.Sd = new THREE.Vector3().crossVectors(u, b.Fw); };
  const live = () => Object.values(BD).filter(b => b.want && b.Fw && !(PL && PL.id === b.id));
  /* 발 디딜 높이: 땅, 또는 다리와 쉼터의 마루 */
  function deckH(d) { let H = -9; for (const b of live()) { if (b.id !== 'd2' && b.id !== 'd1' && b.id !== 'e1' && b.id !== 'e2') continue; if (d.dot(b.d) < .97) continue; const [x, z] = locB(b, d), base = b.P.length() - R; let y = null; if (b.id === 'd2') { if (Math.abs(x) < 3.3 && Math.abs(z) < .62) y = M3.deckY(x * 100) / 100 + .035; } else if (b.id === 'd1') { const e = Math.max(Math.abs(x) - 1.92, Math.abs(z) - 1.12); if (e < .5) y = .325 * (1 - sm(0, .5, e)); } else if (b.id === 'e1') { const e = Math.hypot(x, z) - 1.36; if (e < .3) y = .095 * (1 - sm(0, .3, e)); } else { const e = Math.max(Math.abs(x) - 1.6, Math.abs(z) - 1.1); if (e < .35) y = .105 * (1 - sm(0, .35, e)); } if (y !== null) H = Math.max(H, base + y * BS - .08); } return H; }
  const footH = d => Math.max(height(d), deckH(d));
  /* 지나갈 수 없는 벽: [x0, x1, z0, z1] */
  const WALL = { d1: [[.62, 1.92, -1.02, .3], [-1.92, .62, -1.06, -.94], [-1.9, -1.78, -1.02, -.08]], d2: [[-2.25, 2.25, .5, .74], [-2.25, 2.25, -.74, -.5]], e1: [[-.36, .36, -.36, .36], [.3, 1.2, -1.3, -.42]], e2: [[-1.55, 1.55, -1.1, -.18], [-1.56, -1.36, -1.1, .62], [1.36, 1.56, -1.1, .62]], b8: [[-1.72, 1.72, -1.62, 1.75]], a1: [[-.4, .4, -.4, .4]], c4: [[-1.62, 1.62, -1.35, 1.42]], c5: [[-2.05, 2.05, -.72, .72]], c7: [[-1.95, 1.95, -1.56, .62]], d6: [[-1.24, 1.24, -1.24, 1.24]], e3: [[-.42, .42, -.42, .42]], e4: [[-1, 1, -1, 1]], e5: [[-1.76, 1.76, -1.08, .3]], e6: [[-1.36, 1.36, -1.36, 1.6]] };
  function walls(v) { for (const b of live()) { if (v.dot(b.d) < .97) continue; let [x, z] = locB(b, v), hit = 0; for (const [a0, a1, c0, c1] of WALL[b.id] || []) { const g = .24; if (x <= a0 - g || x >= a1 + g || z <= c0 - g || z >= c1 + g) continue; const m = [x - a0 + g, a1 + g - x, z - c0 + g, c1 + g - z], k = m.indexOf(Math.min(...m)); if (k === 0) x = a0 - g; else if (k === 1) x = a1 + g; else if (k === 2) z = c0 - g; else z = c1 + g; hit = 1; } if (hit) v.copy(unB(b, x, z)); } return v; }
  /* 앉기, 오르기, 타기 */
  let SEAT = null, TR = null; const TOP = { d6: [0, 3.3, .82], e4: [0, 2.92, .55] }, SIT = { d1: [-.2, .325, -.52, 0], e1: [-.0, .08, -.8, 0], e3: [0, .36, .92, 0] };
  function seat(kind, id) {
    const b = BD[id]; if (kind === 'off' || !b) { if (!SEAT) return; const S = SEAT; SEAT = null; roam.pitch = 0; if (TR) TR.visible = false; const u = S.out ? S.out() : ex.userData.dir.clone(); collide(u); setEx(u, null); goal.dir.copy(u); onSeat(null); return; }
    walkTk++; roam.auto = 0; roam.mx = roam.my = 0; ex.userData.walk = 0; roamOn(); if (view.z > .3) goal.z = 0;
    if (kind === 'ride') { if (!TR) { TR = M3.train(); TR.scale.setScalar(.84); planet.add(TR); } TR.visible = true; SEAT = { kind, id, p: progressOf(b.d), v: 0, n: 0, out: () => ring(SEAT0.p, 1.5) }; SEAT0 = SEAT; roam.f.copy(flat(ring(SEAT.p + .01).sub(ring(SEAT.p)), ring(SEAT.p))); }
    else { const q = (kind === 'top' ? TOP : SIT)[id]; SEAT = { kind, id, b, q, out: () => unB(b, q[0], kind === 'top' ? 1.9 : q[2] + (id === 'e3' ? .7 : .55)) }; const u = unB(b, q[0], q[2]); roam.f.copy(flat(kind === 'top' ? b.Fw.clone() : b.Fw.clone().negate(), u)); }
    SEAT.y = roam.base; roam.pitch = kind === 'top' ? -.34 : 0; onSeat(SEAT.kind);
  }
  let SEAT0 = null, onSeat = () => {};
  function seatStep(dt) {
    if (!SEAT) return; if (Math.hypot(roam.mx, roam.my) > .3 && T - (SEAT.t0 = SEAT.t0 || T) > .5) return seat('off'); SEAT.t0 = SEAT.t0 || T; const E = ex.userData;
    if (SEAT.kind === 'ride') { SEAT.v = Math.min(5.2, SEAT.v + dt * 2.2); const w = SEAT.v * dt / (TAU * R * Math.sin(PHI0)); SEAT.p = (SEAT.p + w) % 1; SEAT.n += w; const u = ring(SEAT.p), a = ring(SEAT.p + .004), y = Math.max(height(u), .42) + .06, f = flat(a.sub(u), u); TR.position.copy(u).multiplyScalar(R + y); TR.quaternion.copy(faceQ(u, new THREE.Vector3().crossVectors(f, u))); const s = ring(SEAT.p - .0016), g = flat(ring(SEAT.p + .003).sub(s), s); ex.position.copy(s).multiplyScalar(R + y + .1); ex.quaternion.copy(faceQ(s, g)); E.dir = s; roam.f.lerp(g, 1 - Math.pow(.3, dt)); flat(roam.f, s); goal.dir.copy(s); SEAT.y = y + .1; if (SEAT.n > 1) return seat('off'); }
    else { const { b, q } = SEAT, u = unB(b, q[0], q[2]); SEAT.y = b.P.length() - R + q[1] * BS - (SEAT.kind === 'sit' ? .2 : 0); ex.position.copy(u).multiplyScalar(R + SEAT.y); ex.quaternion.copy(faceQ(u, b.Fw)); E.dir = u; goal.dir.copy(u); }
    if (SEAT.kind !== 'top') { E.ll.rotation.x = E.lr.rotation.x = -1.42; E.kl.rotation.x = E.kr.rotation.x = 1.3; E.al.rotation.x = E.ar.rotation.x = -.42; E.el.rotation.x = E.er.rotation.x = -.35; }
  }
  /* 가까이 있는 건물 */
  function nearB() { if (SEAT || !ex || active !== planet || view.z > .5) return null; const u = ex.userData.dir; let best = null, d = 1e9; for (const b of live()) { if (u.dot(b.d) < .97) continue; const [x, z] = locB(b, u); let m = 1e9; for (const [a0, a1, c0, c1] of WALL[b.id] || []) m = Math.min(m, Math.hypot(Math.max(a0 - x, 0, x - a1), Math.max(c0 - z, 0, z - c1))); if (b.id === 'd2') m = 9; if (b.id === 'd1' || b.id === 'e1' || b.id === 'e3') m = Math.min(m, Math.hypot(x, z) - 1.1); if (m < .85 && m < d) { d = m; best = b.id; } } return best; }
  /* ─── 별의 주민: [이름, 길 위치, 길에서 떨어진 거리, 사는 곳(w 물가, h 언덕, c 성 둘레)] 순서대로 나타난다 ─── */
  const FKD = [['gardener', .006, .03, 1.9, 2.6], ['kid', .02, .06, 2.6, 5], ['fisher', .03, .2, 2.4, 9, 'w'], ['reader', .04, .1, 3.2, 6], ['postman', .07, .13, 1.8, 2.3], ['netkid', .05, .17, 3.6, 7.5], ['baker', .1, .16, 1.9, 2.6], ['farmer', .12, .21, 3.6, 7.5], ['musician', .13, .2, 2.3, 4], ['painter', .02, .22, 2.8, 8, 'w'], ['fixer', .17, .23, 1.8, 3], ['kite', .0, .22, 4, 9, 'h'], ['keeper', .19, .235, 1.8, 2.4], ['hiker', .0, .24, 5, 10, 'h'], ['grandpa', .795, .835, 1.9, 4], ['geologist', .8, .87, 2.6, 6], ['photographer', .85, .925, 3, 7, 'h'], ['robotdoc', .3, .45, 2, 5], ['volcano', .55, .7, 2.4, 6], ['shepherd', .965, .995, 2.4, 6]];
  const FMD = {}, QF = new THREE.Quaternion(), dry = d => { const h = height(d); if (h < .16 || h > 4.5) return 0; let m = 0; for (let k = 0; k < 6; k++) m = Math.max(m, Math.abs(height(off(d, k * TAU / 6, .55)) - h)); return m < .42 ? h : 0; }, wetBy = d => { let q = null, m = 9; for (let k = 0; k < 16; k++) for (const r of [1.3, 1.8]) { const e = off(d, k * TAU / 16, r), h = height(e); if (h < -.12 && r * 9 + h < m * 9) { m = r + h / 9; q = e; } } return q; };
  function settle(sc) {
    let sd = 4127; const rr = (a, b) => { sd = (sd * 16807) % 2147483647; return a + sd / 2147483647 * (b - a); }, got = [];
    for (const [k, p0, p1, o0, o1, m] of FKD) { let best = null, bs = -99, face = null; for (let t = 0; t < 420; t++) { const p = rr(p0, p1), o = rr(o0, o1) * (rr(0, 1) < .5 ? -1 : 1), d = ring((p + 1) % 1, o), h = dry(d); if (!h || pathDist(d) < 1.65) continue; if ([.257, .5, .728, .943].some(q => ring(q).angleTo(d) * R < 5.6) || BASE.angleTo(d) * R < 3) continue; const near = Math.min(99, ...got.map(q => q.angleTo(d) * R)); if (near < 3.4) continue; let w = null; if (m === 'w' && !(w = wetBy(d))) continue; const sc2 = Math.min(near, 9) * .3 + rr(0, 1) + (m === 'h' ? h * 1.6 : 0); if (sc2 > bs) { bs = sc2; best = d; face = w; } } if (!best) best = ring(p0, 2);
      const g = new THREE.Group(); got.push(best); g.visible = false; g.userData = { w: rr(0, TAU), k, home: best, d: best, look: face, to: null, rest: rr(2, 7), hi: 0, wk: 0, still: 0, sc: .8 }; g.scale.setScalar(.8); sc.add(g); folk.push(g); standF(g, best, face || ring(progressOf(best) + .004)); }
  }
  const standF = (g, d, at) => { const u = g.userData; u.d = d; g.position.copy(d).multiplyScalar(R + Math.max(height(d), 0) + .02); if (at) g.quaternion.copy(faceQ(d, flat(at.clone().sub(d), d))); };
  /* 세운 건물과 겹치면 가까운 다른 자리로 옮긴다 */
  function shiftF() { const L = Object.values(BD).filter(b => b.want), k = L.map(b => b.id + b.d.x.toFixed(3) + b.d.y.toFixed(3)).join(); if (k === shiftF.k) return; shiftF.k = k; const ok = d => !L.some(b => b.d.angleTo(d) * R < (b.id === 'd2' ? 3.3 : 2.7)); shiftF.ok = ok; folk.forEach(f => { const u = f.userData, h0 = u.h0 = u.h0 || u.home; let h = ok(h0) ? h0 : null; for (const r of [2, 3, 4]) for (let a = 0; a < 12 && !h; a++) { const d = off(h0, a * TAU / 12, r); if (dry(d) && pathDist(d) > 1.6 && ok(d)) h = d; } u.none = !h; if (h && h !== u.home) { u.home = h; u.to = null; standF(f, h, ring(progressOf(h) + .004)); } }); treeDirty = 1; }
  function folkStep(dt) {
    shiftF(); const c = cam.position.clone().normalize(), e = ex.userData.dir, lim = Math.min(.8, R / cam.position.length() - .1), far = cam.position.length() > R * 2.6; let made = 0;
    folk.forEach(f => { const u = f.userData; f.visible = !!u.on && !u.none && !far && c.dot(u.d) > lim; if (!f.visible) return;
      if (!u.m) { if (made++) return; u.m = M3.folk[u.k](); u.m.userData.o.ph = u.w; u.still = u.m.userData.o.still; f.add(u.m); }
      const near = u.d.angleTo(e) * R, on = near < 4.2 && near > .3 && !ex.userData.hide ? 1 : 0; u.hi += (on - u.hi) * (1 - Math.pow(.03, dt)); let yaw = 0, want = null, go = 0;
      if (on) want = u.still ? null : flat(e.clone().sub(u.d), u.d); else if (!u.still) {
        if (u.to) { const l = u.d.angleTo(u.to) * R; if (l < .08) { u.to = null; u.rest = 3 + Math.random() * 7; } else { want = flat(u.to.clone().sub(u.d), u.d); if (V(0, 0, 1).applyQuaternion(f.quaternion).dot(want) > .8) { go = 1; const n = u.d.clone().addScaledVector(want, Math.min(l, dt * .42) / R).normalize(); u.d = n; f.position.copy(n).multiplyScalar(R + Math.max(height(n), 0) + .02); } } }
        else if ((u.rest -= dt) < 0) { u.rest = 1; const d = off(u.home, Math.random() * TAU, .6 + Math.random() * 1.5); let k = 1; for (let i = 1; i < 6 && k; i++) { const q = u.d.clone().lerp(d, i / 5).normalize(); if (!dry(q) || pathDist(q) < 1.25 || !shiftF.ok(q) || trees.some(t => t.grow && t.L.some(z => !z.h && z.c > 0 && z.d && z.d.angleTo(q) * R < .5))) k = 0; } if (k) u.to = d; } }
      u.wk += (go - u.wk) * (1 - Math.pow(.01, dt)); if (want) { QF.copy(faceQ(u.d, want)); if (f.quaternion.angleTo(QF) > (on ? .3 : .02)) f.quaternion.rotateTowards(QF, dt * 2.6); }
      if (on) { const v = e.clone().multiplyScalar(R).sub(f.position).applyQuaternion(f.quaternion.clone().invert()); yaw = clamp(Math.atan2(v.x, v.z), -.9, .9); }
      M3.folkMove(u.m, T, u.hi, yaw, u.wk); });
  }
  const CLOUDY = d => { const p = progressOf(d), phi = Math.acos(clamp(d.y, -1, 1)); return prog.regions < 2 && phi < 1.5 && p > .255 && p < .745 || prog.regions < 4 && d.angleTo(CASTLE) * R < 6; };
  /* 세울 수 없는 까닭을 돌려준다. 빈 글이면 세울 수 있다 */
  function whyNot(d, id) {
    const h = height(d); if (h < .14 && id !== 'd2') return '물 위에는 세울 수 없어요'; if (pathDist(d) < 2.75) return '길과 너무 가까워요'; if (d.angleTo(BASE) * R < 3.5) return '로켓 착륙장과 너무 가까워요'; if (doors.some(q => q.d.angleTo(d) * R < 5.4)) return '관문과 너무 가까워요'; if (CLOUDY(d)) return '아직 열리지 않은 땅이에요';
    for (const k in BD) if (k !== id && BD[k].want && BD[k].d.angleTo(d) * R < 3.8) return '다른 건물과 너무 가까워요'; let lo = h, hi = h; if (id === 'd2') return ''; for (let i = 0; i < 8; i++) { const q = height(off(d, i * TAU / 8, 1.35)); lo = Math.min(lo, q); hi = Math.max(hi, q); } return lo < -.05 ? '물가와 너무 가까워요' : hi - lo > 1.9 ? '땅이 너무 가팔라요' : '';
  }
  function findSpot(d, id) { if (!whyNot(d, id)) return d.clone(); for (let r = .8; r < 26; r += .8) for (let i = 0, n = Math.ceil(r * 5); i < n; i++) { const q = off(d, i / n * TAU, r); if (!whyNot(q, id)) return q; } return d.clone(); }
  function moveB(d) { if (!PL) return; if (PL.id === 'd2' && !PL.man) { let best = -99; for (let k = 0; k < 4; k++) { PL.f = k; putB(PL, d); aimB(PL); const a = height(unB(PL, 3.2, 0)), b = height(unB(PL, -3.2, 0)), c = height(PL.d), s = Math.min(a, .4) + Math.min(b, .4) - Math.abs(a - b) * .3 - Math.max(c, -.6) * .4; if (s > best + .02) { best = s; PL.bf = k; } } PL.f = PL.bf; } putB(PL, d); PL.why = whyNot(PL.d, PL.id); place(PL.ring, PL.d, 1, 0, .16); PL.ring.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2)); treeDirty = 1; onBuild({ type: 'move', why: PL.why }); }
  function startB(id, d, f) { endB(); walkTk++; roam.auto = 0; ex.userData.walk = 0; const g = BD[id]; PL = { id, f: f || 0, man: d ? 1 : 0, m: bMesh(id), ring: new THREE.Mesh(tor(2.05, .07, 6, 44), new THREE.MeshBasicMaterial({ color: '#3fa56b' })) }; planet.add(PL.m, PL.ring); if (!d) { const u = ex.userData.dir; let q = u.clone().addScaledVector(poleT(u), 4.2 / R).normalize(); if (roam.on) q = u.clone().addScaledVector(flat(roam.f.clone(), u), 4.2 / R).normalize(); d = findSpot(q, id); } moveB(d); if (!g) { goal.z = Math.max(goal.z, .08); } }
  function endB() { if (!PL) return; planet.remove(PL.m, PL.ring); PL.ring.geometry.dispose(); PL.ring.material.dispose(); PL = null; treeDirty = 1; }
  /* 그림의 빈 곳을 누른 것은 땅을 누른 것으로 본다 */
  function hitB(rc, far) { let best = null; for (const id in BD) { const b = BD[id]; if (!b.m.visible || !b.want) continue; const h = rc.intersectObject(b.m, true)[0]; if (!h) continue; const A = b.m.userData.solid ? null : ALPHA[id], uv0 = h.uv || { x: 0, y: 0 }, x = clamp(Math.floor(uv0.x * 64), 0, 63), y = clamp(Math.floor((1 - uv0.y) * 64), 0, 63); if (A && A[(y * 64 + x) * 4 + 3] < 70) continue; const D = b.P.distanceTo(cam.position); if ((b.m.userData.solid ? h.distance : D - 2.4) < far && (!best || D < best.D)) best = { id, D }; } return best && best.id; }
  const autoSpots = ids => { const o = [], A = []; for (let i = 0; i < 7; i++) A.push([.022 + i * .034, i % 2 ? 4.2 : -3.9], [.03 + i * .034, i % 2 ? -4.4 : 4.4]); A.push([.375, -3.6], [.46, 4], [.3, -4], [.625, -3.4], [.56, 4]); for (let i = 0; i < 5; i++) A.push([.77 + i * .038, -3.9], [.785 + i * .036, 4.2]); const saved = Object.assign({}, prog); prog = Object.assign({}, prog, { regions: 5 }); let nf = 0, nc = 0; const F8 = [2, 5, 6, 7, 8, 9, 10, 11], C8 = [[.768, -4.1], [.7925, 4.3], [.817, -4.1], [.8415, 4.3], [.866, -4.1], [.8905, 4.3]]; ids.forEach((id, i) => { const [p, f] = ['b8', 'a1', 'c4', 'c5', 'd6', 'c7'].includes(id) ? C8[nc++] : A[F8[nf++ % 8]]; let d = ring(p, f), best = d; const free = q => !whyNot(q, id) && o.every(b => b.d.angleTo(q) * R > 4); if (!free(d)) { out: for (let r = .8; r < 14; r += .8) for (let k = 0; k < 18; k++) { const q = off(d, k * TAU / 18, r); if (free(q)) { best = q; break out; } } } o.push({ id, d: best, f: 0 }); }); prog = saved; return o; };

  /* ─── 상태 ─── */
  let ren, cam, W, H, active = null, on = true, dirty = 0, T = 0, last = 0, tasks = [], quality = 1, slow = 0, dead = false;
  let earth, planet, ex, exE, rk, rkE, smoke, stars, atm, sky, look = Object.assign({}, LOOK0), ground, hemi, pal, prints = [], target;
  const roam = { on: false, k: 0, fp: false, fk: 0, f: V(0, 0, 1), hd: V(0, 0, 1), pitch: -.06, y: 0, vy: 0, mx: 0, my: 0, turn: 0, run: false, base: .42, step: 0, side: 1, auto: 0 }; let walkTk = 0, onMove = () => {}, onGround = () => {};
  const labels = []; let onPick = () => {}, onPickC = () => {}, shift = [0, 0], shiftT = [0, 0];
  const view = { dir: ring(.02), head: 0, z: 1.25, }, goal = { dir: ring(.02), head: 0, z: 1.25 };
  let prog = { rows: 0, forest: 0, nodes: [], regions: 0, tail: 0, lamps: 0, can: 0, cn: [] }, shown = { rows: 0, forest: 0, tail: 0, can: 0 };
  const CP = i => .768 + i * .0245, CROW = 246; const cnodes = [], cbuilds = [];
  let slabs, slabN, tailN, trees = [], clouds = [], nodes = [], builds = [], marks = [], lamps = [], folk = [], fireflies, moon, moon2;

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

    // 엔트리 숲 여덟 자리와 건물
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
    for (let i = 0; i < 10; i++) { const p = (i + .5) / 320, dr = ring(p, i % 2 ? 1.25 : -1.25), g = new THREE.Group(); g.add(mesh([part(cyl(.03, .045, .8, 6), '#4d5b50', 0, .4), part(cyl(.11, .09, .03, 8), '#4d5b50', 0, .8), part(cone(.14, .1, 8), '#4d5b50', 0, 1.06)])); const gl = new THREE.Mesh(sph(.095, 10, 8), new THREE.MeshBasicMaterial({ color: '#7f8a7c' })); gl.position.y = .91; const halo = new THREE.Sprite(GLOW.clone()); halo.scale.setScalar(1.05); halo.position.y = .91; halo.visible = false; g.add(gl, halo); place(g, dr, 1); g.visible = false; s.add(g); lamps.push({ g, gl, halo }); }
    // 착륙 기지
    const bs = place(mesh([part(cyl(1.5, 1.7, .14, 28), '#c7cbbb', 0, .05), part(tor(1.15, .04, 4, 36), '#e6c06c', 0, .13, 0, Math.PI / 2)]), BASE); s.add(bs);
    rk = rocket(); place(rk, BASE, .5, 0, .1); rk.quaternion.copy(faceQ(BASE, poleT(BASE).negate())); s.add(rk);

    // 다른 구역의 상징물
    const mark = (p, off, g, sc) => { const d = off === null ? CASTLE : ring(p, off); place(g, d, 1); g.quaternion.copy(faceQ(d, NORTH.clone().negate())); g.userData.s = sc; g.visible = false; s.add(g); marks.push(g); };
    mark(.375, -2.9, robotMark(), 1.25); mark(.625, -2.8, volcMark(), 1.2); mark(.863, -6.6, canMark(), 1.25); mark(0, null, castleMark(), 1.55);

    // 대회 위성
    { const g = new THREE.Group(); g.add(mesh([part(ico(2.3, 2), '#cfc9b2'), part(ico(.7, 0), '#aaa58f', 1.5, 1.35, .9), part(ico(.55, 0), '#b8b29c', -1.6, 1.1, .7), part(cyl(.5, .62, .5, 10), '#ece6d2', 0, 2.35, 0), part(sph(.5, 12, 8), '#3a6b55', 0, 2.6, 0), part(box(2.6, .06, .8), '#6f9184', 2.0, 2.9, -.4, 0, 0, .1), part(box(2.6, .06, .8), '#6f9184', -2.0, 2.9, -.4, 0, 0, -.1), part(cyl(.05, .05, 2.4, 6), '#4d5b50', 0, 2.85, -.4, 0, 0, 1.57)])); g.rotation.x = -.25; s.add(g); moon = g; }
    // 3D 공방 위성: 도형을 쌓아 만드는 작업대
    { const g = new THREE.Group(); g.add(mesh([part(cyl(2.5, 1.5, .9, 10), '#8a949b', 0, -.5, 0), part(cyl(2.5, 2.5, .16, 10), '#ece6d2', 0, .03, 0), part(box(1.25, 1.25, 1.25), '#4f8a74', -.75, .75, .2, 0, .4, 0), part(cyl(.55, .55, 1.3, 14), '#e0a93c', .85, .76, .55), part(cone(.62, 1, 14), '#c9694a', .85, 1.9, .55), part(sph(.5, 14, 10), '#6fa3c4', .1, .6, -1.15), part(box(.12, 3.1, .12), '#4d5b50', -1.7, 1.6, -1.2), part(box(.12, 3.1, .12), '#4d5b50', 1.7, 1.6, -1.2), part(box(3.5, .16, .16), '#4d5b50', 0, 3.1, -1.2), part(box(.42, .5, .42), '#3a6b55', .35, 2.85, -1.2)])); g.rotation.x = .28; s.add(g); moon2 = g; }
    // 주민
    settle(s);
    // 반딧불이
    { const N = 46, a = new Float32Array(N * 3); fireflies = []; for (let i = 0; i < N; i++) { const d = ring(rnd() * .25, (rnd() - .5) * 9); fireflies.push({ d, h: 1 + rnd() * 1.6, w: rnd() * TAU }); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const pt = new THREE.Points(g, new THREE.PointsMaterial({ map: GLOW.map, color: '#ffe7a0', size: .34, transparent: true, depthWrite: false, opacity: .95 })); pt.frustumCulled = false; s.add(pt); fireflies.pt = pt; }
    ex = explorer(look); s.add(ex); ex.userData.dir = ring(.004); setEx(ring(.004), ring(.02)); applyTrees(true); buildDoors();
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
  function applyTrees(now) { let moving = false; const m = M(); for (const t of trees) { let ch = false; const lim = t.grow ? t.base + (1 - t.base) * shown.forest : 2; t.L.forEach((e, i) => { const want = e.g < lim && !e.h ? 1 : 0; if (e.c === want) return; e.c = now || e.c < 0 ? want : clamp(e.c + Math.sign(want - e.c) * .035, 0, 1); if (e.c !== want) moving = true; const b = e.c < 1 && e.c > 0 ? e.c * (1 + .5 * Math.sin(e.c * Math.PI)) : e.c; m.compose(e.p, e.q, tmp.setScalar(e.s * b + 1e-5)); t.im.setMatrixAt(i, m); ch = true; }); if (ch) t.im.instanceMatrix.needsUpdate = true; } return moving; }
  function drawSlabs() { const m = M(), d = slabs.userData.d; for (let i = 0; i < d.length; i++) { const row = Math.floor(i / 3), v = row < slabN ? Math.max(shown.rows - row, row >= CROW ? shown.can - (row - CROW) : 0) : shown.tail - (row - slabN), k = clamp(v, 0, 1), e = d[i], b = k < 1 ? k * (1 + .4 * Math.sin(k * Math.PI)) : 1; m.compose(tmp.copy(e.p).addScaledVector(e.p, (1 - k) * .02), e.q, V(e.s * b + 1e-5, b + 1e-5, e.s * b + 1e-5)); slabs.setMatrixAt(i, m); } slabs.instanceMatrix.needsUpdate = true; }
  function drawClouds(t) { const m = M(), q = new THREE.Quaternion(), p = V(); for (const c of clouds) { const K = c.k * (c.far ? sm(.3, .6, view.z) : 1); c.im.visible = K > .01; if (!c.im.visible) continue; c.L.forEach((e, i) => { const K = c.k * (c.far ? sm(.3, .6, view.z) : 1) * (roam.k > .01 ? mix(1, sm(7, 13, e.d.angleTo(ex.userData.dir) * R), roam.k * (1 - sm(.2, .6, view.z))) : 1); p.copy(e.d).multiplyScalar(R + e.h + (1 - K) * 5 + Math.sin(t * .4 + e.w) * .15); q.setFromUnitVectors(POLE, e.d); m.compose(p, q, tmp.set(e.s * 1.35 * K, e.s * .62 * K, e.s * K)); c.im.setMatrixAt(i, m); }); c.im.instanceMatrix.needsUpdate = true; } }

  function setEx(d, toward) { const u = d.clone().normalize(); ex.position.copy(u).multiplyScalar(R + Math.max(footH(u) + .08, -.42) + roam.y); if (toward) { const f = toward.clone().sub(u); if (f.lengthSq() > 1e-8) ex.quaternion.copy(faceQ(u, f)); } ex.scale.setScalar(.95); ex.userData.dir = u; }

  /* 카메라 */
  function near() { const p = W / H < .8; return p ? { h: 7.4, b: 10.5 } : { h: 5.3, b: 9.2 }; }
  const poleT = d => { let t = POLE.clone().addScaledVector(d, -d.y); if (t.lengthSq() < .001) t = NORTH.clone(); return t.normalize(); };
  const flat = (v, n) => v.addScaledVector(n, -v.dot(n)).normalize();
  const M4 = new THREE.Matrix4(), Q1 = new THREE.Quaternion();
  function camFor(v) {
    const z = v.z, k = sm(0, 1, clamp(z, 0, 1)), q = sm(.62, 1, clamp(z, 0, 1)) * OV, n = v.dir.clone().lerp(POLE, q).normalize(), N = near(), rk = roam.k, up0 = (roam.base - .42) * rk * (1 - k);
    N.h = mix(N.h, W / H < .8 ? 4.6 : 3.1, rk); N.b = mix(N.b, W / H < .8 ? 7.4 : 6.1, rk);
    let t = roam.on ? roam.f.clone() : poleT(v.dir); t.lerp(NORTH, q); t.x += 1e-4; flat(t, n); if (!roam.on) t.applyAxisAngle(n, v.head);
    const far = Math.max(71, 71 * 1.02 / Math.min(1, W / H * .98)), h = z > 1 ? far + (z - 1) * 330 : Math.exp(mix(Math.log(N.h), Math.log(far), k)), b = (N.b + Math.max(0, h - N.h) * mix(.72, .4, sm(.5, 1, z))) * (1 - q);
    cam.position.copy(n).multiplyScalar(R + h + up0).addScaledVector(t, -b);
    const g = R + height(cam.position.clone().normalize()) + mix(1.6, 1.1, rk); if (cam.position.length() < g) cam.position.setLength(g);
    cam.up.copy(n).multiplyScalar(1 - q).addScaledVector(t, q + .001).normalize();
    cam.lookAt(v.dir.clone().multiplyScalar(R + 1 + up0).addScaledVector(t, mix(2.2, 1.2, rk) * (1 - q)).multiplyScalar(1 - Math.max(q, sm(.5, 1, clamp(z, 0, 1)))));
    const fk = sm(0, 1, roam.fk) * (1 - k), fov = mix(42, W / H < .8 ? 76 : 64, fk); if (Math.abs(cam.fov - fov) > .05) { cam.fov = fov; cam.updateProjectionMatrix(); }
    if (fk > .001) { const u = ex.userData.dir, f = flat(roam.f.clone(), u), e = ex.position.clone().addScaledVector(u, 1.06 + Math.abs(Math.sin(T * 9)) * .035 * Math.min(1, ex.userData.walk || 0)).addScaledVector(f, .12), to = f.clone().multiplyScalar(Math.cos(roam.pitch)).addScaledVector(u, Math.sin(roam.pitch)); Q1.setFromRotationMatrix(M4.lookAt(V(), to, u)); cam.position.lerp(e, fk); cam.quaternion.slerp(Q1, fk); }
  }

  /* 자유롭게 걷기 */
  const headOf = () => { const n = ex.userData.dir, b = poleT(n), f = flat(roam.f.clone(), n); return Math.atan2(new THREE.Vector3().crossVectors(b, f).dot(n), b.dot(f)); };
  function roamOn() { if (roam.on) return; const n = view.dir.clone(); roam.f.copy(flat(poleT(n).applyAxisAngle(n, view.head), ex.userData.dir)); roam.on = true; roam.base = height(ex.userData.dir); goal.dir.copy(ex.userData.dir); }
  function roamOff() { if (!roam.on || roam.fp) return; view.head = headOf(); goal.head = 0; roam.on = false; }
  function blocks() { const L = []; L.push([BASE, .75]); folk.forEach(f => { if (f.visible) L.push([f.userData.d, f.userData.k === 'shepherd' ? .8 : .5]); }); return L; }
  /* 동굴: 바위 속으로는 못 들어가고, 닫힌 문은 못 지나간다 */
  function rocks(v) { for (const q of doors) { if (v.angleTo(q.d) * R > 5) continue; if (!q.F) { q.F = V(0, 0, 1).applyQuaternion(q.g.quaternion); q.S = V(1, 0, 0).applyQuaternion(q.g.quaternion); } const w = v.clone().sub(q.d).multiplyScalar(R); let x = w.dot(q.S), z = w.dot(q.F); const ax = Math.abs(x), az = Math.abs(z), sx = x < 0 ? -1 : 1, sz = z < 0 ? -1 : 1; if (az > 2.6 || ax > 3.4) continue; if (ax <= .95) { if (!q.open && az < .6) z = sz * .6; else continue; } else { const a = ax - .95, b = 3.4 - ax, c = 2.6 - az, m = Math.min(a, b, c); if (m === c) z = sz * 2.6; else x = sx * (m === a ? .95 : 3.4); if (!q.open && Math.abs(x) < 1 && Math.abs(z) < .6) z = sz * .6; } v.copy(q.d).addScaledVector(q.S, x / R).addScaledVector(q.F, z / R).normalize(); } return v; }
  function collide(d) { rocks(d); walls(d); for (const [c, r] of blocks()) { const a = d.angleTo(c) * R; if (a < r && a > 1e-4) { const o = flat(d.clone().sub(c), c); d.copy(c).multiplyScalar(Math.cos(r / R)).addScaledVector(o, Math.sin(r / R)).normalize(); } } return d; }
  function dropPrint(u, h) { if (height(u) < 0 || roam.y > .1 || SEAT || deckH(u) > height(u)) return; const m = prints.shift(); prints.push(m); const L = footMats()[(LOOK.foot[look.foot] || LOOK.foot[0])[1]]; m.material = L[(roam.step++) % L.length]; roam.side *= -1; const r = new THREE.Vector3().crossVectors(h, u).normalize(), p = u.clone().addScaledVector(r, roam.side * .13 / R).normalize(); m.position.copy(p).multiplyScalar(R + Math.max(height(p), pathDist(p) < .95 ? .42 : -1) + .13); m.quaternion.copy(faceQ(p, h)); m.userData.a = 0; m.userData.s = look.foot ? .4 : .42; m.visible = true; }
  let lastP = null, regionNow = -1;
  const regionOf = d => { const phi = Math.acos(clamp(d.y, -1, 1)), p = progressOf(d); return d.angleTo(CASTLE) * R < 5 ? 4 : phi > 1.42 ? 5 : p > .955 || p < .25 ? 0 : p < .5 ? 1 : p < .75 ? 2 : 3; };
  const d0 = v => ex.userData.dir.angleTo(v) * R;
  function roamStep(dt) {
    const E = ex.userData, u = E.dir, mvg = !SEAT && Math.hypot(roam.mx, roam.my) > .08, wide = view.z > .1 && !roam.fp;
    if (roam.vy || roam.y > 0) { roam.vy -= 6.4 * dt; roam.y = Math.max(0, roam.y + roam.vy * dt); if (roam.y === 0) roam.vy = 0; if (!mvg) setEx(u, null); }
    if (roam.turn && roam.fp) { roamOn(); roam.f.applyAxisAngle(u, -roam.turn * dt * 1.9); }
    if (mvg) {
      walkTk++; roam.auto = 0; roamOn(); flat(roam.f, u); if (wide && u.y < .97) flat(roam.f.lerp(poleT(u), 1 - Math.pow(.25, dt)), u); const fw = wide ? flat(V(0, 1, -1).applyQuaternion(cam.quaternion), u) : roam.f.clone(), right = new THREE.Vector3().crossVectors(fw, u), m = fw.clone().multiplyScalar(roam.my).addScaledVector(right, roam.mx), len = Math.min(1, m.length()); m.normalize();
      const wet = footH(u) < -.1, sp = (roam.run ? 6.6 : 3.9) * len * (wet ? .6 : 1) * (1 + 3 * sm(.08, 1, view.z)), nd = u.clone().addScaledVector(m, sp * dt / R).normalize(); const up = (footH(nd) - footH(u)) / Math.max(.001, sp * dt); if (up > 1.6) nd.copy(u).addScaledVector(m, sp * dt / R * 1.6 / up).normalize(); collide(nd);
      roam.hd.lerp(m, 1 - Math.pow(.0006, dt)); if (roam.hd.lengthSq() < .01) roam.hd.copy(m); flat(roam.hd, nd); flat(roam.f, nd); setEx(nd, nd.clone().add(roam.hd)); E.walk = roam.run ? 1.6 : 1;
      if (!wide && !roam.fp && roam.my > -.2) roam.f.applyAxisAngle(nd, -Math.atan2(m.dot(right), m.dot(roam.f)) * dt * .75);
    } else if (roam.auto && roam.on && !wide) { const q = ex.quaternion, f = flat(V(0, 0, 1).applyQuaternion(q), u), r = new THREE.Vector3().crossVectors(roam.f, u); roam.f.applyAxisAngle(u, -Math.atan2(f.dot(r), f.dot(roam.f)) * Math.min(1, dt * 2.4)); flat(roam.f, u); }
    else if (!roam.auto) E.walk = 0;
    if (roam.on) goal.dir.copy(ex.userData.dir);
    if (roam.chase) { if (roam.on || !roam.auto) { if (!roam.on) goal.dir.copy(roam.chase[1]); roam.chase = null; } else if (d0(roam.chase[0]) < 4) { goal.dir.copy(roam.chase[1]); roam.chase = null; } else goal.dir.copy(ex.userData.dir); }
    roam.base = mix(roam.base, SEAT ? SEAT.y : Math.max(0, footH(ex.userData.dir)), 1 - Math.pow(SEAT && SEAT.kind === 'top' ? .12 : .02, dt)); roam.k = mix(roam.k, roam.on ? 1 : 0, 1 - Math.pow(.05, dt)); if (roam.k < .002) roam.k = 0; roam.fk = clamp(roam.fk + (roam.fp ? 1 : -1) * dt * 2.4, 0, 1);
    const d = ex.userData.dir; if (!lastP) lastP = d.clone(); if (d.angleTo(lastP) * R > .42) { const h = flat(d.clone().sub(lastP), d); if (d.angleTo(lastP) * R < 2 && E.walk) dropPrint(d, h); lastP = d.clone(); }
    prints.forEach(p => { if (!p.visible) return; const a = p.userData.a += dt, k = Math.min(1, a * 9) * (1 - sm(3.6, 5, a)); p.scale.setScalar(p.userData.s * k + 1e-4); if (a > 5) p.visible = false; });
    if (target.visible) { const a = target.userData.a += dt; target.scale.setScalar(1 + Math.sin(a * 6) * .12); target.material.opacity = 1 - sm(1.6, 2.4, a); if (a > 2.4) target.visible = false; }
    if (roam.on) { const r = regionOf(d); if (r !== regionNow) { regionNow = r; onMove(r); } } else regionNow = -1;
    if (pal.children.length) { const f = flat(roam.fp ? roam.f.clone() : V(0, 0, 1).applyQuaternion(ex.quaternion), d), r = new THREE.Vector3().crossVectors(f, d), w = ex.position.clone().addScaledVector(d, (roam.fp ? .82 : 1.05) + Math.sin(T * 2.1) * .07).addScaledVector(r, roam.fp ? 1.35 : .72).addScaledVector(f, roam.fp ? 2.9 : -.3); if (!pal.userData.p || pal.userData.p.distanceTo(w) > 9) pal.userData.p = w.clone(); pal.userData.p.lerp(w, 1 - Math.pow(.012, dt)); pal.position.copy(pal.userData.p); pal.quaternion.slerp(faceQ(d, f), 1 - Math.pow(.01, dt)); pal.visible = !ex.userData.hide; pal.scale.setScalar(bigger()); pal.children.length && palMove(pal); }
  }
  const palMove = p => { const q = p.quaternion.clone(), e = p.rotation.clone(); p.userData.mv.forEach(m => m(T)); if (p.parent === planet) p.quaternion.copy(q); };

  function skyBy(z) { const k = sm(.12, .75, z); hemi.position.copy(view.dir).lerp(POLE, k).normalize(); const a = C('#cfdac6'), b = C('#1a2925'); planet.background.copy(a.lerp(b, k)); planet.fog.color.copy(planet.background); planet.fog.near = mix(20, 400, k); planet.fog.far = mix(62, 900, k); stars.material.opacity = k * .85; atm.material.uniforms.k.value = mix(.25, 1, k); slabs.material.emissiveIntensity = mix(.12, .62, k); }

  function project() {
    for (const L of labels) { const w = L.moon ? (L.moon === 2 ? moon2 : moon).position.clone().add(V(0, 0, 4.3)) : L.dir.clone().multiplyScalar(R + height(L.dir) + L.lift); const facing = L.moon || L.dir.clone().multiplyScalar(R).sub(cam.position).dot(L.dir) < -1.5, z = view.z, okz = z >= L.min && z <= L.max; w.project(cam); const dist = roam.fk > .5 && !L.moon ? L.dir.clone().multiplyScalar(R + 1).distanceTo(cam.position) : 0, vis = active === planet && L.show !== false && (roam.fk > .5 && !L.moon ? dist < 11 && w.z < 1 : facing) && okz && w.z < 1 && Math.abs(w.x) < 1.05 && Math.abs(w.y) < 1.05; L.el.style.visibility = vis ? 'visible' : 'hidden'; if (vis) L.el.style.transform = `translate(-50%,-50%) translate(${((w.x + 1) / 2 * W).toFixed(1)}px,${((1 - w.y) / 2 * H).toFixed(1)}px)`; }
  }

  function setProgress(p, now) {
    prog = Object.assign({}, prog, p); setDoors(now); clouds.forEach((c, i) => c.t = prog.regions > i || i === 2 ? 0 : 1);
    [...nodes, ...cnodes].forEach((n, i) => { const s = i < 8 ? prog.nodes[i] : prog.cn[i - 8], c = s === 'done' ? '#e6c06c' : s === 'now' ? '#57a27f' : '#97a196'; n.ringM.material.color.set(c); n.gem.material.color.set(c); n.gem.material.emissive.set(s === 'lock' ? '#000000' : s === 'now' ? '#1d5b40' : '#6b4f14'); n.gem.visible = s === 'now'; });
    lamps.forEach((l, i) => { const o = i < prog.lamps; l.g.visible = o; l.halo.visible = o; l.gl.material.color.set(o ? '#ffe7a6' : '#7f8a7c'); }); folk.forEach((f, i) => f.userData.on = i < (prog.folk || 0) || i > 13 && i < 14 + (prog.cf || 0)); treeDirty = 1;
    if (now) { shown.rows = prog.rows; shown.tail = prog.tail; shown.forest = prog.forest; shown.can = prog.can; drawSlabs(); applyTrees(true); clouds.forEach(c => c.k = c.t); }
  }


  /* 홈페이지에 보여 주는 작은 별 */
  let az = -.5, tl = .62, ds = 78, gaz = null, gtl = .62, gds = 78, fo = 0, gfo = 0, tgt = null, lx = 0, ly = 0, hemiL, sunL, idle = 1;
  function mini(cv) {
    ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); ren.outputEncoding = THREE.LinearEncoding; quality = 0; look = Object.assign({}, LOOK0);
    MAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,190,1)'); gr.addColorStop(.25, 'rgba(255,220,140,.55)'); gr.addColorStop(1, 'rgba(255,210,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); GLOW = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false });
    cam = new THREE.PerspectiveCamera(42, 1, 1, 400); buildPlanet(); planet.background = null; planet.fog.near = 900; planet.fog.far = 1000; ex.visible = pal.visible = stars.visible = false; [...nodes, ...cnodes].forEach(n => n.mk.visible = false); slabs.material.emissiveIntensity = .3; view.z = 1; moon.visible = false; planet.traverse(o => { if (o.isDirectionalLight) sunL = o; });
    LAY = autoSpots(['d1', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'b8', 'a1', 'c4', 'c5', 'd6', 'c7'].filter(n => SIZE[n]));
    grow(1);
  }
  let LAY = [];
  /* 0: 아무것도 없는 별, 1: 다 이어진 별 */
  function grow(k) { const L = n => Array(8).fill(0).map((_, i) => k * 1.0001 >= n + i * .03 ? 'done' : 'lock'); setProgress({ rows: Math.round(324 * Math.min(1, k / .94)), tail: Math.round(45 * clamp((k - .94) / .06, 0, 1)), forest: Math.min(1, k / .25), nodes: L(.03), regions: k >= 1 ? 5 : Math.floor(k / .25), lamps: Math.min(10, Math.floor(k * 40)), folk: Math.round(26 * k), can: 0, cn: L(.72) }, true); setBuilds(LAY.filter((_, i) => k * 1.0001 >= .04 + i * .04)); }
  function tick(dt) {
    T += dt; if (idle) az += dt * .1; const s = 1 - Math.pow(.02, dt); if (gaz !== null) { const d = Math.atan2(Math.sin(gaz - az), Math.cos(gaz - az)); az += d * s; } tl += (gtl - tl) * s; ds += (gds - ds) * s; fo += (gfo - fo) * s; if (!gfo && fo < .002) fo = 0;
    const a = az + lx, t = clamp(tl + ly, .15, 1.45), n = dirAt(t, a), up = POLE.clone(); W = ren.domElement.clientWidth || 1; H = ren.domElement.clientHeight || 1;
    cam.position.copy(n).multiplyScalar(R + ds * Math.max(1, 1.02 / (W / H))); cam.up.copy(up); cam.lookAt(0, 0, 0);
    if (fo && tgt) { const k = fo * fo * (3 - 2 * fo), wide = Math.max(1, 1.25 / (W / H)), e = dirAt(tgt.p, a).multiplyScalar(R + tgt.h * wide), q0 = cam.quaternion.clone(), p0 = cam.position.clone(); cam.position.copy(e); cam.up.copy(tgt.c); cam.lookAt(tgt.c.clone().multiplyScalar(R + tgt.y)); const q1 = cam.quaternion.clone(); const d = mix(p0.length(), e.length(), k); cam.position.copy(p0.normalize().lerp(e.normalize(), k).normalize().multiplyScalar(d)); cam.quaternion.copy(q0.slerp(q1, k)); } hemi.position.copy(n).lerp(POLE, .4).normalize(); const r = new THREE.Vector3().crossVectors(up, n).normalize(); sunL.position.copy(n).multiplyScalar(40).addScaledVector(r, -38).addScaledVector(POLE, 34);
    drawClouds(T); folk.forEach(f => { if (f.visible) f.position.copy(f.userData.base).addScaledVector(f.userData.up, Math.abs(Math.sin(T * 2 + f.userData.w)) * .07); });
    drawBuilds(dt); if (dirty) dirty = applyTrees(false) ? 1 : 0; ren.render(planet, cam);
  }
  /* 지역마다 내려다보는 자리: c 바라볼 곳, p 카메라 위도, h 카메라 높이, y 눈높이 */
  const SPOT = [{ c: ring(.1, -2.2), p: 1.0, h: 7.4, y: .6 }, { c: ring(.375, -2.9), p: 1.02, h: 6.6, y: 1.6 }, { c: VOLC, p: 1.52, h: 12.5, y: 3.4 }, { c: ring(.855, -2.6), p: 1.04, h: 9.6, y: 2 }, { c: CASTLE, p: 1.45, h: 7, y: 2.2 }];
  return { mini, grow, tick, size(w, h) { ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }, spin(x, y) { idle = 0; gfo = 0; gaz = null; az -= x * .006; gtl = tl = clamp(tl - y * .004, .2, 1.4); }, rest() { idle = 1; }, lean(x, y) { lx += (x - lx) * .06; ly += (y - ly) * .06; }, go(i) { if (i < 0) { gfo = 0; gaz = null; gtl = .62; idle = 1; return; } idle = 0; tgt = SPOT[i]; gaz = Math.atan2(-tgt.c.z, tgt.c.x); gtl = .7; gfo = 1; }, set(a, t, d) { az = a; tl = gtl = t; ds = gds = d; gaz = null; fo = gfo = 0; }, get az() { return az; } };
};
})();
