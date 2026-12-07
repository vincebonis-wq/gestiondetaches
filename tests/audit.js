// Contrôle de qualité des constructions : fait avancer chaque construction case par case et signale tout manquement
// aux exigences (CLAUDE.md). Usage : node tests/audit.js [kind…]   (sans argument : toutes les constructions)
// Prérequis : playwright (navigateur Chromium) et three@0.128 (sinon la page charge three.js depuis cdnjs).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const HTML = 'file://' + path.resolve(__dirname, '..', 'index.html'), SUB = +(process.env.SUB || 2), ONLY = process.argv.slice(2);
let THREE_JS = null; for (const p of [process.env.THREE_JS, path.resolve(__dirname, 'node_modules/three/build/three.min.js')]) if (p && fs.existsSync(p)) THREE_JS = p;
try { THREE_JS = THREE_JS || require.resolve('three/build/three.min.js') } catch (e) {}
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const kinds = ONLY.length ? ONLY : await (async () => { const p = await b.newPage(); if (THREE_JS) await p.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(THREE_JS), contentType: 'application/javascript' })); await p.goto(HTML); await p.waitForTimeout(500); const k = await p.evaluate(() => KIND_ORDER.filter(k => !/^trophy/.test(k) || k === 'trophyF' || k === 'trophyB')); await p.close(); return k })();
  let bad = 0;
  for (const kind of kinds) {
    const p = await b.newPage({ viewport: { width: 900, height: 700 } }), errs = [];
    p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
    if (THREE_JS) await p.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(THREE_JS), contentType: 'application/javascript' }));
    await p.route('https://fonts.googleapis.com/**', r => r.abort());
    await p.goto(HTML); await p.waitForTimeout(600);
    const ok = await p.evaluate(kind => {
      // une tâche d'essai pour cette construction (ou la construction existante pour les parcelles spéciales)
      let t = siteSources().find(x => x.site?.kind === kind);
      if (!t) { const pj = db.projects[0], used = new Set(siteSources().map(x => x.site.slot)); const slot = SLOTS.findIndex((s, i) => !s.special && !used.has(i)); if (slot < 0 && !SLOTS.some(s => s.kind === kind)) return false;
        t = { id: 'audit-' + kind, projectId: pj.id, themeId: null, title: 'Audit ' + kind, due: null, flagged: false, done: false, est: 0, order: 999, createdAt: Date.now(), subgoals: Array.from({ length: 20 }, (_, i) => ({ id: 'a' + i, title: 'Case ' + i, done: false })), site: { on: true, shown: 0, kind, slot: SLOTS.some(s => s.kind === kind) ? undefined : slot, since: Date.now() } }; db.tasks.push(t) }
      ui.project = t.projectId; ui.view = null; (ui.siteSel ||= {})[t.projectId] = t.id; render(); return true;
    }, kind);
    if (!ok) { console.log(`— ${kind} : pas de parcelle libre, ignoré`); await p.close(); continue }
    await p.waitForTimeout(2000);
    await p.evaluate(kind => {
      const c = Object.values(siteCtl).find(c => c.S.kind === kind), S = c.S; window._c = c; S.W.draw = () => {};
      let T = performance.now(); window.requestAnimationFrame = f => setTimeout(() => { T += 33; f(T) }, 0);
      const A = window._a = { stage: 0, issues: [], scaf: {}, trucks: {}, under: 0 };
      const note = m => { if (A.issues.length < 60 && !A.issues.includes(m)) A.issues.push(m) };
      const sa = window.scafAdd; window.scafAdd = (S2, s) => { A.scaf[A.stage] = (A.scaf[A.stage] || 0) + 1; return sa(S2, s) };
      // chaque effet de pose doit se produire là où la pièce change réellement (sinon : « on creuse ici, ça apparaît ailleurs »)
      const root = S.scene, sig = () => { const m = new Map(), k = S.h.k || {}, skip = new Set([...(k.crew || []), ...(k.guests || []), ...S.workers].map(w => w.g)); const walk = o => { if (skip.has(o) || o.isLight || o.isPoints || o.isSprite || o.userData.gauge || S.vehicles.some(v => v.g === o)) return; m.set(o, `${o.visible}|${o.scale.x.toFixed(3)},${o.scale.y.toFixed(3)},${o.scale.z.toFixed(3)}|${o.position.x.toFixed(2)},${o.position.y.toFixed(2)},${o.position.z.toFixed(2)}`); o.children.forEach(walk) }; root.children.forEach(walk); return m };
      const dfx = window.depositFx; window.depositFx = (S2, pt, fx, ...r) => { if (S2 === S) { const A0 = sig(), t0 = S.t, st = A.stage; const iv = setInterval(() => { if (A.stage !== st) { clearInterval(iv); return } if (S.t < t0 + 1.2) return; clearInterval(iv); /* l'étape suivante a commencé : ses changements ne comptent pas pour cet effet */ const B = sig(), inv = new THREE.Matrix4().copy(root.matrixWorld).invert(); let best = 1e9, any = false;
          for (const [o, g] of B) { if (A0.get(o) === g || !o.visible) continue; const b = new THREE.Box3().setFromObject(o); if (b.isEmpty()) continue; b.applyMatrix4(inv); const sz = b.getSize(new THREE.Vector3()); if (sz.x > 40 || sz.z > 40) continue; any = true; const dx = Math.max(b.min.x - pt[0], 0, pt[0] - b.max.x), dz = Math.max(b.min.z - pt[2], 0, pt[2] - b.max.z); best = Math.min(best, Math.hypot(dx, dz)) }
          if (any && best > 2.5) note(`effet de pose à ${best.toFixed(1)} m de la pièce qui change (étape ${st})`) }, 30) } return dfx(S2, pt, fx, ...r) };
      const ar = S.arrive.bind(S); S.arrive = (type, x, o) => { if (type === 'flatbed') A.trucks[A.stage] = (A.trucks[A.stage] || 0) + 1; return ar(type, x, o) };
      setInterval(() => {
        const k = S.h.k || {}, ws = [...(k.crew || []), ...S.workers];
        ws.forEach(w => { if (w.g.visible && w.y < -.25 && w.pose !== 'climb' && !(S.groundAt && S.groundAt(w.x, w.z) < -.2)) note(`ouvrier sous le sol (y=${w.y.toFixed(2)}) à l'étape ${A.stage}`) });
        S.vehicles.forEach(v => { if (!v.cargo) return; const bed = (typeof BEDS !== 'undefined' ? BEDS : {})[v.type]; if (!bed) return; v.cargo.children.forEach(m => { if (Math.abs(m.position.x) > bed[0] / 2 + .05 || Math.abs(m.position.z) > bed[1] / 2 + .05 || m.position.y < -.01) note(`colis hors de la benne (${v.type}) à l'étape ${A.stage}`) }) });
      }, 120);
    }, kind);
    const N = await p.evaluate(() => activeStages(window._c.S.kind).length);
    let last = await p.evaluate(() => { let s = 0; for (let i = 1; i <= SITE_N; i++) s += window._c.S.prog(i); return s });
    for (let d = 1; d <= 20 * SUB; d++) {
      const target = d / SUB, st = Math.ceil(target - 1e-9);
      if (!(await p.evaluate(st => activeStages(window._c.S.kind).includes(st), st))) continue;
      const t0 = await p.evaluate(([t, st]) => { const c = window._c; window._a.stage = st; c.target = t; window._done = false; window._t0 = c.S.t; siteRun(c).then(() => window._done = true); clearInterval(window._ri); window._ri = setInterval(() => { c.S.rate = 4 }, 50); return c.S.t }, [target, st]);
      const w0 = Date.now(); while (Date.now() - w0 < 120000) { await p.waitForTimeout(250); if (await p.evaluate(() => window._done)) break }
      const r = await p.evaluate(() => { let s = 0; for (let i = 1; i <= SITE_N; i++) s += window._c.S.prog(i); return [window._done, s, window._c.S.t - window._t0] });
      if (!r[0]) await p.evaluate(() => window._a.issues.push('étape bloquée (plus de 2 min)'));
      if (r[1] <= last + 1e-6) await p.evaluate(st => window._a.issues.push(`case sans effet visible (étape ${st})`), st);
      if (r[2] > 90) await p.evaluate(([st, t]) => window._a.issues.push(`case trop lente : ${t.toFixed(0)} s à l'étape ${st}`), [st, r[2]]);
      last = r[1];
    }
    const A = await p.evaluate(() => window._a);
    Object.entries(A.scaf).forEach(([st, n]) => { const want = 1; if (n > 3) A.issues.push(`échafaudage monté ${n} fois à l'étape ${st}`) });
    Object.entries(A.trucks).forEach(([st, n]) => { if (n > 1) A.issues.push(`${n} plateaux arrivés à l'étape ${st}`) });
    errs.forEach(e => A.issues.push('erreur : ' + e));
    bad += A.issues.length;
    console.log(A.issues.length ? `✗ ${kind} (${N} étapes)\n  - ` + A.issues.join('\n  - ') : `✓ ${kind} (${N} étapes)`);
    await p.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
