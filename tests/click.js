// Cocher une case comme l'utilisateur, sur ses vraies données, et suivre la construction :
// REAL=state.json node tests/click.js <kind> [nombre de cases=1]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [kind, N = '1'] = process.argv.slice(2);
let THREE_JS = null; for (const p of [process.env.THREE_JS, path.resolve(__dirname, 'node_modules/three/build/three.min.js')]) if (p && fs.existsSync(p)) THREE_JS = p;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1300, height: 800 } }), errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  if (THREE_JS) await p.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(THREE_JS), contentType: 'application/javascript' }));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForTimeout(600);
  const tid = await p.evaluate(([real, kind]) => { if (real) adoptRemote(real); const t = db.tasks.find(x => x.site?.kind === kind); ui.project = t.projectId; ui.view = null; ui.open[t.id] = true; render(); return t.id }, [process.env.REAL ? JSON.parse(fs.readFileSync(process.env.REAL)).json : null, kind]);
  await p.waitForTimeout(2500);
  const st = () => p.evaluate(K => { const c = Object.values(siteCtl).find(c => c.S.kind === K); let s = 0; for (let i = 1; i <= 20; i++) s += c.S.prog(i); return `D=${c.D.toFixed(2)} cible=${c.target.toFixed(2)} en cours=${c.busy} avancement=${s.toFixed(2)} véhicules=${c.S.vehicles.map(v => v.type).join(',')}` }, kind);
  console.log('avant  ', await st());
  for (let i = 0; i < +N; i++) await p.evaluate(id => document.querySelector(`[data-task="${id}"] .subrow:not(.done) [data-action="toggle-sub"]`).click(), tid);
  for (let i = 0; i < 8; i++) { await p.waitForTimeout(3000); console.log(`+${(i + 1) * 3}s`, await st()) }
  console.log(errs.join('\n')); await b.close();
})();
