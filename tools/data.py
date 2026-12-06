#!/usr/bin/env python3
"""Modifier les données de l'utilisateur (document ArtifactData data/users/me/state, champ `json`).

Usage type (dans une session Claude) :
  1. ArtifactData get  collection=data/users/me doc_id=state out_dir=<dossier>   -> state.json (+ version)
  2. python3 tools/data.py <state.json> <sortie.json> <commande> [args…]
  3. ArtifactData set  file_path=<sortie.json> if_version=<version lue>

Commandes :
  list                                   projets, thématiques, tâches avec construction
  add-task  <projet> <titre> [n_sous]    ajoute une tâche (n sous-objectifs vides « Étape i ») dans un projet (nom partiel)
  add-subs  <tâche> <titre1|titre2|…>    ajoute des sous-objectifs à une tâche (titre partiel)
  set-site  <tâche> <kind> [parcelle]    active la construction 3D d'une tâche (kind : villa, bookshop, goal…)
  goal      <projet> <titre> <n> <unité> [prix]  tâche « objectif » de n cases (« <unité> n°i · prix € (total …) »)
  rename    <tâche> <nouveau titre>
"""
import json, sys, time, random, string

def uid(): return ''.join(random.choice(string.ascii_lowercase + string.digits) for _ in range(8))
def eur(v):
    c = round(v * 100) / 100
    return (f"{c:,.2f}" if round(c % 1, 2) else f"{int(round(c)):,}").replace(',', ' ').replace('.', ',')
def find(items, key, name):
    hits = [x for x in items if name.lower() in (x.get(key) or '').lower()]
    if len(hits) != 1: sys.exit(f"« {name} » : {len(hits)} correspondance(s) — préciser : " + ', '.join(x.get(key, '') for x in hits[:8]))
    return hits[0]
def task(j, pid, title, subs):
    order = max([t.get('order', 0) for t in j['tasks'] if t['projectId'] == pid] + [0]) + 1
    t = {'id': uid(), 'projectId': pid, 'themeId': None, 'title': title, 'due': None, 'flagged': False, 'done': False, 'est': 0, 'order': order,
         'createdAt': int(time.time() * 1000), 'subgoals': [{'id': uid(), 'title': s, 'due': None, 'est': 0, 'done': False} for s in subs]}
    j['tasks'].append(t); return t

def main():
    if len(sys.argv) < 4: sys.exit(__doc__)
    src, dst, cmd, *a = sys.argv[1:]
    d = json.load(open(src)); j = json.loads(d['json'])
    if cmd == 'list':
        for p in j['projects']: print('P', p['name'], '| zone:', p.get('zone', 'auto'), '|', [th['name'] for th in j['themes'] if th['projectId'] == p['id']])
        for t in j['tasks']:
            if t.get('site', {}).get('on'): print('  🏗', t['title'][:50], '→', t['site'].get('kind'), 'parcelle', t['site'].get('slot'), f"{sum(s['done'] for s in t['subgoals'])}/{len(t['subgoals'])}")
        return
    if cmd == 'add-task':
        p = find(j['projects'], 'name', a[0]); n = int(a[2]) if len(a) > 2 else 0
        t = task(j, p['id'], a[1], [f'Étape {i + 1}' for i in range(n)]); print('ajoutée :', t['title'])
    elif cmd == 'add-subs':
        t = find(j['tasks'], 'title', a[0])
        for s in a[1].split('|'): t['subgoals'].append({'id': uid(), 'title': s.strip(), 'due': None, 'est': 0, 'done': False})
        print(t['title'], '→', len(t['subgoals']), 'sous-objectifs')
    elif cmd == 'set-site':
        t = find(j['tasks'], 'title', a[0]); t['site'] = {**t.get('site', {}), 'on': True, 'shown': 0, 'kind': a[1], 'since': int(time.time() * 1000)}
        if len(a) > 2: t['site']['slot'] = int(a[2])
        print(t['title'], '→', a[1])
    elif cmd == 'goal':
        p = find(j['projects'], 'name', a[0]); n, unit = int(a[2]), a[3]; price = float(a[4]) if len(a) > 4 else None
        subs = [f"{unit} n°{i + 1}" + (f" · {eur(price)} € (total {eur(price * (i + 1))} €)" if price else '') for i in range(n)]
        t = task(j, p['id'], a[1], subs); t['site'] = {'on': True, 'shown': 0, 'kind': 'goal', 'since': int(time.time() * 1000)}; print('objectif :', t['title'], n, 'cases')
    elif cmd == 'rename':
        t = find(j['tasks'], 'title', a[0]); t['title'] = a[1]; print('renommée :', a[1])
    else: sys.exit('commande inconnue : ' + cmd)
    json.dump({'json': json.dumps(j, ensure_ascii=False), 'savedAt': int(time.time() * 1000)}, open(dst, 'w'), ensure_ascii=False)
    print('écrit :', dst)

if __name__ == '__main__': main()
