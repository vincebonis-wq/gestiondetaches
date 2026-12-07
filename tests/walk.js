// Planche de la marche : node tests/walk.js [sortie.png] — 8 instants d'un cycle, de profil puis de face (vérifier bras/jambes opposés, genoux, bassin)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const out = process.argv[2] || 'walk.png';
let THREE_JS = null; for (const p of [process.env.THREE_JS, path.resolve(__dirname, 'node_modules/three/build/three.min.js')]) if (p && fs.existsSync(p)) THREE_JS = p;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 800 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  if (THREE_JS) await p.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(THREE_JS), contentType: 'application/javascript' }));
  await p.route('https://fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForTimeout(1500);
  const shots = await p.evaluate(() => {
    const R = new T3.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(220, 300); R.outputEncoding = T3.sRGBEncoding;
    const sc = new T3.Scene(); sc.background = new T3.Color(0xdde6ee); sc.add(new T3.HemisphereLight(0xffffff, 0x667755, 1.2)); const L = new T3.DirectionalLight(0xffffff, 1.4); L.position.set(3, 5, 4); sc.add(L);
    const gr = new T3.Mesh(new T3.PlaneGeometry(200, 200), new T3.MeshStandardMaterial({ color: 0x88aa66 })); gr.rotation.x = -Math.PI / 2; sc.add(gr);
    const w = makeWorker({}); sc.add(w.g); const cam = new T3.PerspectiveCamera(30, 220 / 300, .1, 50), S = { t: 0 }, res = [];
    w.moving = true; w.tyaw = w.yaw = 0; const dt = 1 / 60, v = 1.4;
    for (let i = 0; i < 240; i++) { S.t += dt; w.z += v * dt; w.step += v * dt; w.update(dt, S) }
    const cyc = 2 * Math.PI / 2.7 * w.g.scale.x;
    for (const side of [1, 0]) for (let k = 0; k < 8; k++) {
      const target = w.step + cyc / 8; while (w.step < target) { S.t += dt; w.z += v * dt; w.step += v * dt; w.update(dt, S) }
      if (side) cam.position.set(w.x + 6, 1.1, w.z); else cam.position.set(w.x, 1.1, w.z + 6); cam.lookAt(w.x, .95, w.z); R.render(sc, cam); res.push(R.domElement.toDataURL('image/png'))
    }
    return res });
  const html = `<body style="margin:0;display:grid;grid-template-columns:repeat(8,220px)">${shots.map(s => `<img src="${s}">`).join('')}</body>`;
  await p.setContent(html); await p.setViewportSize({ width: 1760, height: 600 }); await p.waitForTimeout(300);
  const cdp = await p.context().newCDPSession(p), r = await cdp.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(out, Buffer.from(r.data, 'base64'));
  console.log(out, errs.join(' | ')); await b.close();
})();
