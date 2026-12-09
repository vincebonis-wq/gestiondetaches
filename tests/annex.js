// Annexe du jardin : coche les cases « ax » une à une sur les vraies données et capture le résultat.
// REAL=state.json node tests/annex.js <id de tâche> [nombre de cases=11] [dossier de captures]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [tid, N = '11', out = '.'] = process.argv.slice(2);
let THREE_JS = null; for (const p of [process.env.THREE_JS, path.resolve(__dirname, 'node_modules/three/build/three.min.js')]) if (p && fs.existsSync(p)) THREE_JS = p;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1300, height: 800 } }), errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  if (THREE_JS) await p.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(THREE_JS), contentType: 'application/javascript' }));
  await p.route('https://fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForTimeout(1500);
  await p.evaluate(([real, tid]) => { adoptRemote(real); const t = findTask(tid); ui.project = t.projectId; ui.view = null; ui.open[t.id] = true; (ui.siteSel ||= {})[t.projectId] = t.id; render() }, [JSON.parse(fs.readFileSync(process.env.REAL)).json, tid]);
  await p.waitForTimeout(3000);
  const st = () => p.evaluate(tid => { const c = siteCtl[tid], t = findTask(tid); return `principal D=${c.D.toFixed(2)}/${c.target.toFixed(2)} · annexe ${c.S.ax ? c.S.ax.shown : '-'} / ${axDone(t)} · occupé=${!!c.axBusy} · ouvriers=${c.S.workers.length}` }, tid);
  const shot = async f => { const bb = await p.evaluate(() => { const r = document.querySelector('.site-scene').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height } }); const cdp = await p.context().newCDPSession(p), r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { ...bb, scale: 1 } }); fs.writeFileSync(path.join(out, f), Buffer.from(r.data, 'base64')) };
  console.log('avant', await st());
  for (let i = 0; i < +N; i++) {
    await p.evaluate(tid => { const t = findTask(tid), s = t.subgoals.find(x => x.ax && !x.done); document.querySelector(`[data-task="${tid}"] [data-sub="${s.id}"]`).click() }, tid);
    const t0 = Date.now(); let mid = false;
    while (Date.now() - t0 < 60000) { await p.waitForTimeout(500); const busy = await p.evaluate(tid => siteCtl[tid].axBusy, tid); if (busy && !mid && Date.now() - t0 > 4000) { mid = true; await shot(`annexe_${i + 1}_pose.png`) } if (!busy && Date.now() - t0 > 1500) break }
    console.log(`case ${i + 1} (${((Date.now() - t0) / 1000).toFixed(0)} s)`, await st());
  }
  await p.waitForTimeout(1500); await shot('annexe_fin.png');
  console.log(errs.join('\n')); await b.close();
})();
