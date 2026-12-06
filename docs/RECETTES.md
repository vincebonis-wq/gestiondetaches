# Recettes pour les demandes courantes

Rappel : lire `CLAUDE.md` (exigences). Avant chaque publication : `node tests/audit.js <kind>` puis vérifier l'artifact en ligne.
Outils de test : `npm i three@0.128.0` dans `tests/` (ou lien `tests/node_modules`), Playwright déjà installé dans les sessions cloud.

## « Crée une construction pour la tâche X »
1. Choisir un modèle existant (`KIND_ORDER`) ou en composer un avec `defineKind` + `PART.*` (20 pièces, étapes 1→20, toutes présentes).
2. Une pièce = un élément visible ; `n` = nombre de blocs ; `crane: true` pour ce qui est en hauteur ; `scaf` pour les façades.
3. Rattacher : `python3 tools/data.py state.json out.json set-site "<tâche>" <kind> [parcelle]` puis ArtifactData set (if_version).
4. `node tests/audit.js <kind>` ; `node tests/snap.js <kind> 20 rendu.png` (ne pas montrer le rendu si l'utilisateur veut la surprise).

## « Fête mes N ventes / élèves / abonnés »
- Trophée générique prêt : `defineGoal('mon_id', { label, unit: 'ÉLÈVES', count: 100, goal: '19 500 €', money: n => n * 195, zone: 'work', color })`.
- Tâche de N cases : `python3 tools/data.py state.json out.json goal "<projet>" "<titre>" 100 "Vente" 195` puis `set-site … mon_id`.

## « Ajoute des tâches / sous-tâches »
- `tools/data.py … add-task "<projet>" "<titre>" [n]` · `add-subs "<tâche>" "a|b|c"` · `rename`. Toujours relire puis écrire avec `if_version`.
- Si la page est ouverte, elle se met à jour toute seule (synchronisation en direct).

## « Mets cette image (affiche, couverture) dans la construction »
- `python3 -I tools/embed_image.py image.png out.b64 768 [x0 y0 x1 y1]` → constante `data:image/jpeg;base64,…` dans index.html,
  puis `PART.screen(stage, nom, x, y, z, w, h, MA_CONSTANTE)`.

## « Rien ne se passe quand je coche »
- `REAL=state.json node tests/click.js <kind> 1` : montre si la cible change, si le chantier tourne, les véhicules.
- Causes déjà rencontrées : construction non affichée (l'animation ne joue que pour la construction affichée), pièces discrètes.

## Publication
1. `git commit` + `git push` sur la branche de travail.
2. `Artifact read` (path index.html) → comparer avec le dernier `index.html` publié (seule l'enveloppe doit différer).
3. `Artifact publish` (sans `capabilities`, pour garder db + user).
