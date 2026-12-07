// Planche des habitants de l'Œuvre : node tests/cast.js [sortie.png] — compagnons, visiteurs par lieu, Alchimistes (face et dos)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const out = process.argv[2] || 'cast.png';
let THREE_JS = null; for (const p of [process.env.THREE_JS, path.resolve(__dirname, 'node_modules/three/build/three.min.js')]) if (p && fs.existsSync(p)) THREE_JS = p;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 800 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  if (THREE_JS) await p.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(THREE_JS), contentType: 'application/javascript' }));
  await p.route('https://fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForTimeout(1500);
  const shots = await p.evaluate(() => {
    const R = new T3.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(200, 300); R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping;
    const cast = [['Compagnon', { ...crewLook('') }], ['Compagnon Hors-Piste', crewLook('horspiste')], ['Compagnon Jung', crewLook('jung')], ['Auditeur', { civil: true, ...folkLook('horspiste', 0) }], ['Lecteur de Jung', { civil: true, ...folkLook('jung', 1) }], ['Lectrice', { civil: true, ...folkLook('jung', 3) }], ['Moine', { civil: true, ...folkLook('sanctuary', 0) }], ['Alchimiste', { civil: true, vest: 0x23305a, shirt: 0x23305a, pants: 0x1a1a22, look: { robe: 0x23305a, stars: true, hood: 0x23305a, beard: true, staff: 0x8fd0ff } }]];
    const res = [];
    for (const [, o] of cast) for (const back of [0, 1]) {
      const sc = new T3.Scene(); sc.background = new T3.Color(0xdde6ee); sc.add(new T3.HemisphereLight(0xffffff, 0x667755, 1.1)); const L = new T3.DirectionalLight(0xffffff, 1.6); L.position.set(2, 5, back ? -4 : 4); sc.add(L);
      const w = makeWorker(o); sc.add(w.g); w.update(1 / 60, { t: 1 }); const cam = new T3.PerspectiveCamera(30, 200 / 300, .1, 50); cam.position.set(back ? -1.2 : 1.2, 1.5, back ? -4.6 : 4.6); cam.lookAt(0, 1.05, 0); R.render(sc, cam); res.push(R.domElement.toDataURL('image/png'))
    }
    return res });
  await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(8,200px)">${shots.map(s => `<img src="${s}">`).join('')}</body>`); await p.setViewportSize({ width: 1600, height: 600 }); await p.waitForTimeout(300);
  const cdp = await p.context().newCDPSession(p), r = await cdp.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(out, Buffer.from(r.data, 'base64'));
  console.log(out, errs.join(' | ')); await b.close();
})();
