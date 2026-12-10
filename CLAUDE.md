# Mes projets — consignes de travail

Application personnelle (en français) de gestion de tâches, avec un monde 3D (Three.js r128) où chaque tâche ou thématique
fait avancer une construction. Tout tient dans `index.html`. Publication : artifact claude.ai « Mes projets »
(https://claude.ai/artifact/43SHrQyBgrmiQC9DUQkn5z) ; données utilisateur dans l'ArtifactData `data/users/me` / `state` (champ `json`).

## Exigence (à appliquer partout, sur les constructions existantes ET futures)
L'utilisateur attend un niveau très élevé. Chaque construction doit être **cohérente, logique et vivante** :

1. **Chaque case cochée fait avancer quelque chose de visible**, tout de suite (jamais « il ne se passe rien »).
   Les constructions sur mesure avancent au prorata de chaque case (pas seulement en fin d'étape).
2. **Chaque bloc a un sens** : pris au camion → apporté → posé → la pièce correspondante apparaît ou grandit,
   avec un effet à l'endroit même (poussière, éclats d'or, gerbe d'eau). Jamais d'objet qui disparaît sans effet,
   jamais d'objet qui apparaît sans avoir été apporté. Une étape = N pièces = N blocs (`sp.n`, une pièce par élément visible).
3. **Camions réalistes** : un seul plateau garé pour tout le chantier, chargé au compte près (étapes à venir + marge),
   colis rangés à plat, centrés, dans la benne. Il ne repart pas entre deux cases ; il ne repart que s'il n'a plus la pièce
   demandée (nouvelle livraison). Les engins spéciaux (toupie, benne, citerne + tuyau jusqu'au bassin) restent jusqu'à
   la fin de leur étape et passent par la voie d'en face.
4. **Pas de mouvement inutile** : un ouvrier à son poste ne repart pas pour y revenir ; l'échafaudage reste monté jusqu'à
   la fin de l'étape (on ne démonte pas pour remonter) ; on monte en hauteur par l'échelle, les blocs montent au treuil.
5. **Physique** : personne ne flotte ni ne s'enfonce, rien ne traverse rien (murs, véhicules, bassins), les outils
   correspondent au geste (marteau, pelle, truelle).
6. **Pas de noms d'étapes affichés** (seulement « étape N/M ») : l'utilisateur veut la surprise. Ne pas lui montrer les
   constructions finies quand il demande la surprise.
7. Lisibilité : affiches, enseignes, compteurs bien visibles, rien de masqué par un pilier ou une marquise.

## Façon de travailler
- Rendu : étalonnage dans le shader de contours (`uSat` vibrance, `uCon` contraste, `uTone` ombres froides/lumières chaudes, vignetage). Les lumières colorées vives (néons, faisceaux) : `toneMapped = false` sinon l'ACES les délave en blanc.
- Toute nouvelle construction sur mesure passe par le moteur commun `crewStage` (livraisons, dépôts, échafaudages, treuil).
- **Avant chaque publication** : `node tests/audit.js` (et `node tests/audit.js <kind>` pour une construction précise).
  Corriger tout ce qu'il signale. Vérifier visuellement au besoin (capture via CDP `Page.captureScreenshot` : les
  captures Playwright classiques bloquent sur les polices).
- Commits en français, publication de l'artifact après vérification que la version en ligne n'a pas été modifiée ailleurs.
- Réponses à l'utilisateur : en français, courtes.

## Créer une nouvelle construction (gabarit)
`defineKind(id, { label, the, sign, signBg, intro, visitors, parts: [...], tick, sync })` : chaque pièce
`{ stage, name, desc, n, make: ctx => [objets], mode: 'grow'|'pop'|'rise'|'stake', truck: { type, x, load }, crane, scaf, spots, at, pose, fx }`.
`n` = nombre de blocs (= une pièce visible chacun), `crane: true` = la grue mobile lève les pièces, `make` reçoit
`ctx.M` (matériaux), `ctx.add(obj, live)`, `ctx.grp(x, y, z)`. Le moteur génère les étapes, les livraisons, les
échafaudages, la grue, les visiteurs et l'inauguration. Boîte à pièces réutilisables : `PART.stakes / pit / slab / walls / roof / windows / door / sign / benches / lamps / plants / path / bunting`.
Modèles : travail `bookshop` (librairie), `studio` (studio vidéo) ; loisirs `bandstand` (kiosque à musique), `hanging` (jardin suspendu) ;
autres : `lighthouse` (phare), `observatory` (observatoire) ; travail `academy` (académie), `agency` (agence), `radio` (studio radio/podcast) ;
loisirs `spa` (centre de soins), `concert` (salle de concert) ; sur mesure : `horspiste` (studio du podcast Hors-Piste, 52 facettes = 52 épisodes, logo `HP_LOGO`) ; `jung` (librairie C. G. Jung façon tour de Bollingen, vitrine de 18 livres, images du domaine public `JUNG_*`) ; `trataka` (sanctuaire du 3ᵉ œil : rotonde indigo, bougie, allée de 30 lanternes allumées une par jour, globe d'Ajna qui s'éclaire ; six socles autour attendent les sanctuaires des autres chakras — à faire via un mécanisme type annexe) ; trophée générique `goal` et `defineGoal(id, { label, unit, count, goal, money, color })`.
Pièces : `PART.columns / colRing / stairs / fountain / statue / fence / trees / tower / arch / screen (image) / glassFacade / pool / flags /
solar / counter (cases cochées) / goalStele (voile lié à l'avancement) / medalWall (un médaillon par case)`. Préciser `zone: 'work' | 'leisure'`.

## Outils et recettes
Voir `docs/RECETTES.md` : `tools/data.py` (tâches, sous-objectifs, constructions dans les données), `tools/embed_image.py` (image → texture),
`tests/snap.js` (capture d'une construction), `tests/walk.js` (planche du cycle de marche), `tests/cast.js` (planche des habitants), `tests/click.js` (cocher une case sur les vraies données), `tests/audit.js`.

## L'Œuvre (notre univers)
Le monde est celui du Grand Œuvre alchimique. Ouvriers = Compagnons de l'Œuvre (soleil d'or ☉ dans le dos, tenue aux couleurs
du chantier : `LOOKS[kind].crew` via `crewLook`). Habitants et visiteurs ont l'allure du lieu (`LOOKS[kind].folk` via `folkLook` :
`look: { glasses, beard, headphones, glow, hood, beret, robe, stars, book, staff, bald }`). Deux Alchimistes (un par quartier,
`World.buildGuides / updateGuides`) se postent sur le trottoir devant le chantier affiché et lèvent leur bâton quand on y travaille.
Toute nouvelle construction : prévoir son entrée dans `LOOKS`.

## Annexes du jardin
Une construction finie peut recevoir une petite annexe (`ANNEX[id]`, ex. `en` : pavillon de l'édition anglaise du livre, 11 pièces).
Les sous-objectifs marqués `ax: true` la font avancer (une pièce par case, apportée par un Compagnon) sans toucher à la construction
principale (`siteProgress` les ignore). Activer : `task.site.annex = 'en'` + sous-objectifs `ax`. Test : `REAL=state.json node tests/annex.js <id tâche>`.

## Quartiers
Rangée côté mer = quartier du travail, rangée d'en face = quartier des loisirs (`zoneOf(projet)`, réglable dans la fiche projet).
Une nouvelle construction prend une parcelle libre de son quartier. Chaque quartier a ses totems et sa promenade, qui se garnit
(6 éléments + 4 par construction, du centre vers les bouts) : `World.buildZones / updateZones`.
Agrandissement : terrains réservés (`SLOTS[i].ext`) au bout de chaque quartier ; chaque quartier garde une parcelle libre
d'avance (`OPEN_EXT`, calculé dans `siteSlots`). L'utilisateur choisit la parcelle dans la fiche tâche (« Emplacement ») ;
changer de parcelle fait déménager la construction (reconstruite à sa place, avancement conservé).

## Sauvegardes
Une copie par jour (`maybeBackup`) : en ligne dans `data/users/<id>/backup-AAAA-MM-JJ` (index `data/users/<id>/backups`, 10 gardées)
et sur l'appareil (`localStorage <KEY>.bk`, 5 gardées). Bouton « Sauvegardes » en bas de page : liste, « Sauvegarder maintenant »,
restauration en un clic (l'état actuel est sauvegardé avant, libellé « avant restauration »).

## Feuille de route
- Fait : grue mobile (`sp.crane`), visiteurs des constructions finies (`VISITORS`, `visitors`), gabarit `defineKind`,
  phare et observatoire, librairie, studio, kiosque, jardin suspendu, quartiers travail/loisirs, démarche naturelle.
- Idées suivantes : plans lumineux au sol pour la prochaine pièce, cycle jour/nuit réel, sons discrets, bilan de la semaine,
  autres modèles (librairie, studio, salle de concert, école, jardin suspendu).
