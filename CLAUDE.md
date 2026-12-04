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
- Toute nouvelle construction sur mesure passe par le moteur commun `crewStage` (livraisons, dépôts, échafaudages, treuil).
- **Avant chaque publication** : `node tests/audit.js` (et `node tests/audit.js <kind>` pour une construction précise).
  Corriger tout ce qu'il signale. Vérifier visuellement au besoin (capture via CDP `Page.captureScreenshot` : les
  captures Playwright classiques bloquent sur les polices).
- Commits en français, publication de l'artifact après vérification que la version en ligne n'a pas été modifiée ailleurs.
- Réponses à l'utilisateur : en français, courtes.

## Feuille de route (validée par l'utilisateur, à faire)
1. **Petite grue mobile** : arrive par la route comme un camion, se cale (stabilisateurs), lève les pièces lourdes
   (dôme, toit, écran géant, sphère…) du plateau jusqu'à leur place ; utilisée par `crewStage` quand `sp.crane` est défini.
2. **Habitants** des constructions finies : spectateurs qui entrent au cinéma, disciples au sanctuaire, lecteurs au trophée,
   promeneurs autour de la villa… (va-et-vient réaliste, jamais à travers les murs).
3. **Modèles de constructions faciles à personnaliser** : un gabarit déclaratif (`makeKind({ label, sign, palette,
   footprint, parts: [{ stage, n, mesh, truck, scaf }] })`) qui génère build/sync/spécifications d'étapes à partir d'une
   liste de pièces, pour créer vite de nouvelles constructions (temple, phare, observatoire, studio, librairie, jardin
   suspendu, salle de concert, école…) en ne décrivant que leurs pièces.
4. Démarche : garder une marche naturelle (genou plié en phase d'oscillation, bras opposés, pas de penché dans les virages).
