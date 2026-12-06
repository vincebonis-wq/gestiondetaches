// Capture d'une construction : node tests/snap.js <kind> [avancement 0-20] [fichier.png] [yaw] [dist]
// Avec REAL=chemin/state.json, utilise les vraies données (ArtifactData data/users/me/state). Capture via CDP (les polices bloquent page.screenshot).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [kind, D = '20', out = `snap_${kind}.png`, yaw = '.45', dist = '46'] = process.argv.slice(2);
let THREE_JS = null; for (const p of [process.env.THREE_JS, path.resolve(__dirname, 'node_modules/three/build/three.min.js')]) if (p && fs.existsSync(p)) THREE_JS = p;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1700, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  if (THREE_JS) await p.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(THREE_JS), contentType: 'application/javascript' }));
  await p.route('https://fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForTimeout(600);
  const real = process.env.REAL ? JSON.parse(fs.readFileSync(process.env.REAL)).json : null;
  await p.evaluate(([kind, real]) => { if (real) adoptRemote(real); let t = siteSources().find(x => x.site?.kind === kind);
    if (!t) { const pj = db.projects[0], used = new Set(siteSources().map(x => x.site.slot)), slot = SLOTS.findIndex((s, i) => !s.special && !used.has(i) && !s.ext); t = { id: 'snap-' + kind, projectId: pj.id, themeId: null, title: kind, subgoals: Array.from({ length: 20 }, (_, i) => ({ id: kind + i, title: 'c', done: true })), site: { on: true, shown: 20, kind, slot: SLOTS.some(s => s.kind === kind) ? undefined : slot, since: Date.now() } }; db.tasks.push(t) }
    ui.project = t.projectId; ui.view = null; (ui.siteSel ||= {})[t.projectId] = t.id; render() }, [kind, real]);
  await p.waitForTimeout(2500);
  await p.evaluate(([kind, D, yaw, dist]) => { WORLD.pr = 1; WORLD.R.setPixelRatio(1); siteW = 1100; setSiteH(760, false); siteLayout(); WORLD.resize(); const c = Object.values(siteCtl).find(c => c.S.kind === kind); c.D = c.target = D; c.S.apply(D); const V = WORLD.view, [x, z] = slotToWorld(SLOTS[c.S.slot], 0, -1), r = SLOTS[c.S.slot].r ? Math.PI : 0; V.free = { yaw: yaw + r, pitch: .25, dist, x, y: 7, z }; Object.assign(V, { cyaw: V.free.yaw, cpitch: .25, cdist: dist, ctx: x, cty: 7, ctz: z }) }, [kind, +D, +yaw, +dist]);
  await p.waitForTimeout(5000);
  const bb = await p.evaluate(() => { const r = document.querySelector('.site-scene').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height } });
  const cdp = await p.context().newCDPSession(p), r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { ...bb, scale: 1 } }); fs.writeFileSync(out, Buffer.from(r.data, 'base64'));
  console.log(out, errs.length ? 'erreurs : ' + errs.join(' | ') : ''); await b.close();
})();
