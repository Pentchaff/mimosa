# Mimosa — guide de développement

**Travailler exclusivement dans le dépôt GitHub [Pentchaff/mimosa](https://github.com/Pentchaff/mimosa) pour toute intervention sur Mimosa.**

Dans chaque session, lire ce guide et partir du code à jour du dépôt (branche principale `main` ou branche de travail concernée). Développer, tester et versionner les modifications dans ce dépôt. Un clone Git est utilisable pour les tests et les éditions. Ne jamais repartir d’un ancien fichier `Mimosa.html`, d’une copie de la bibliothèque ou d’un extrait de chat. Ne pas créer de version parallèle hors dépôt. Si GitHub est inaccessible, signaler le blocage et conserver les changements éventuels dans le clone jusqu’à la synchronisation.

Pour choisir le domaine principal et les contrôles adaptés, suivre la [carte des tâches](CONTEXT.md).

## Préparer une évolution

Lire la [roadmap](docs/roadmap.md) et le lot concerné, puis consulter la [conception du jeu](docs/jeu.md), la [spécification pédagogique](docs/pedagogie.md) ou l’[architecture proposée](docs/architecture.md) selon le sujet. Distinguer les fonctionnalités prévues du code disponible. Pour un lot livré, mettre à jour son état et renseigner les contrôles et la référence du changement. Conserver les données personnelles hors du dépôt.

## Commencer une tâche

1. Vérifier le dépôt, la branche, les modifications locales et les commits récents. Avec Git, utiliser `git remote -v`, `git status -sb`, `git fetch origin` et `git log -5 --oneline origin/main`. Partir de la dernière version pertinente et conserver le travail en cours.
2. Avec le connecteur GitHub, lire les fichiers de la branche visée. Si le HTML dépasse les limites du connecteur, demander des plages de lignes (actuellement 1–29 puis 31–95 et 97–270 pour éviter les gros blocs audio). Ces extraits servent à la lecture uniquement. Pour modifier le HTML, travailler sur le fichier complet.
3. Avant de publier, vérifier les changements concurrents. Si la branche a bougé, intégrer les autres modifications et rejouer les tests concernés. Ne jamais écraser une session voisine par un envoi forcé ou une copie obsolète.
4. Indiquer dans le compte rendu la branche, le commit ou la PR, les tests réalisés et les limites. Actualiser ce guide si les points d’entrée changent.

## Lancer et explorer

Application statique de français pour japonophones, utilisable sur téléphone et hors ligne. Depuis la racine du dépôt, lancer `python3 -m http.server 8000 --bind 127.0.0.1` et ouvrir [localhost](http://127.0.0.1:8000/). Aucun build requis. Le mode fichier ne teste pas le service worker.

`index.html` regroupe CSS, SVG, contenu, audio et JavaScript. Pour repérer les fonctions sans afficher les données audio, utiliser `grep -nE '^(async )?function |^const (raw|stories|clips|chimes)=' index.html | cut -c1-100`. Éviter le reformatage global.

| Besoin | Points d’entrée |
| --- | --- |
| Interface et navigation | CSS en tête, modèle SVG `scene`, puis `show`, `home`, `plan`, `settings`. Conserver les fonctions appelées par les attributs HTML accessibles depuis ces gestionnaires. |
| Leçon du jour | `start` → `begin` ou `resumeDay` → `dailyStep` → `advance` → `studio` → `finishDay`. Viser 10 min avec deux prolongations facultatives de 10 min. |
| Exercices | `pairs` et `match` pour les associations FR/JA, `wordCheck` et `storyCheck` pour les étapes quotidiennes, `pick`, `run`, `norm`, `check` pour les exercices partagés ou libres. |
| Révision et bilan | `due`, `review`, `retry`, `lex`, `gain`, `historyPanel`, `stats`. Les cartes stockent une date locale et un palier de 0 à 5. |
| Voix et sons | `speak` recherche le texte exact dans `clips` et peut basculer vers une voix française du navigateur. `silence` et `playID` interrompent les anciennes lectures. `tone` utilise `chimes` pour les effets. |
| Installation et cache | `manifest.webmanifest` et icônes pour l’installation. `sw.js` précache les fichiers et privilégie le réseau. L’enregistrement et le contrôle du cache sont en fin de HTML. |

## Ajouter une fonctionnalité

- Définir un résultat observable. Pour un exercice quotidien, ajouter son identifiant dans les étapes de `begin`, le traiter dans `dailyStep`, afficher le retour puis appeler `advance` une fois. Utiliser `record` pour retenir le premier essai. Tester aussi une session créée avant le changement, dont la liste des étapes est déjà enregistrée.
- Pour une leçon, suivre le format de `raw` avec huit champs séparés par `|` — titre, cinq paires FR=JA séparées par des virgules, phrase avec [réponse], distracteurs séparés par /, traduction JA, explication JA, reformulation et question orale. Vérifier `D`, `W`, l’histoire au même indice dans `stories` et les clés audio, accents et apostrophes compris.
- Le parcours actuel compte 8 chapitres, 40 leçons et 200 entrées. Avant de l’étendre, vérifier les tailles de groupes dans `plan`, les niveaux, les libellés et le modulo 40 dans `finishDay`.
- Au démarrage, `openProfile` réserve le verrou avant de lire le profil. Vérifier `ensureProfileCurrent` avant mutation et tester la reprise avec `python3 tests/onglets.py`.
- La progression `S` est enregistrée par `save` dans `localStorage.miho`. Les identifiants dépendent de la position (mot = i × 5 + k, erreur = i × 10 + stage). Tout réordonnancement nécessite une migration des références existantes. Prévoir des valeurs par défaut pour les anciennes sauvegardes. Vérifier `backup` et `restore` qui, à l’import, écarte la session en cours. Ne pas publier de sauvegarde personnelle.
- Pour une nouvelle ressource hors ligne, ajouter un chemin relatif dans `files` de `sw.js`. Si la clé de cache change, synchroniser les deux occurrences dans `sw.js` et `index.html` (actuellement `mimosa-pages-v5`). Préserver les chemins relatifs sous `/mimosa/`.

## Corriger et vérifier

Reproduire le bug avant modification. Relever l’écran, le mode, les étapes, le résultat attendu et le résultat observé. Pour isoler un problème de cache ou de progression, comparer avec un profil de test neuf en conservant les données existantes. Corriger la cause puis rejouer le scénario initial et un parcours voisin.

Choisir les contrôles pertinents pour le changement.

- **Interface** — vérifier sur mobile et ordinateur les boutons, le clavier, la navigation, les textes japonais, la réduction des animations et les erreurs console.
- **Leçon** — faire une erreur puis réussir, recharger en cours de route, reprendre et vérifier que le bilan et les XP ne sont comptés qu’une fois. Essayer aussi le mode libre.
- **Données** — tester une ancienne sauvegarde, un export puis import sur profil de test et le rejet d’un JSON invalide.
- **Audio** — essayer un mot et une phrase, vitesse normale puis lente, changer d’écran pendant la lecture et vérifier l’arrêt. Distinguer lecture réellement entendue et simple déclenchement du lecteur.
- **Hors ligne** — ouvrir en ligne, attendre la confirmation du cache, couper le réseau et recharger. Tester la leçon et les voix embarquées puis rétablir le réseau et vérifier la mise à jour.
- **Diff** — examiner `git diff --stat` et `git diff --check`. Vérifier que les blocs audio restent intacts si la tâche ne les concerne pas.

## Travaux du premier jalon

Lancer `node tests/progression.mjs`, `node tests/storage.mjs` et `node tests/jardin.mjs` depuis la racine avec Node 20 ou ultérieur. Pour le navigateur, installer Playwright Python et son Chromium, puis lancer `python3 tests/reprise.py`. Les contrôles et limites figurent dans la roadmap. Le jardin sous `docs/jardin/` mémorise le choix du son dans localStorage (`mimosa.jardin.son`) et le potager dans IndexedDB (`mimosa.potager`, magasin jeu, clé garden). Le jardin lit miho sans jamais le modifier. Le dialogue lesson lance la leçon existante dans une iframe de même origine via requestGardenLesson(). Le cadre reste en mémoire pendant une séance et gardenPaused() suspend les deux chronos. potager.sync rapproche session.attempts et history dans la transaction du jardin. Conserver la correspondance entre les deux au bilan et exécuter aussi python3 tests/integration.py. Le service de la première commande déclenche served et initialise une seule fois les récompenses. Conserver les indices du catalogue dans potager.js. Les mutations passent par apply puis par la transaction de atelier.js. Tester avec `node tests/potager.mjs` et `python3 tests/potager.py` (WIDTH facultative en pixels). Les cinq bruitages sont dans `sons.js`, chargé avant le script du jardin. Exécuter `python3 tests/sons.py` avec les mêmes prérequis que le test tactile pour vérifier les WAV natifs, le repli Web Audio et le refus de lecture. `src/storage/profile.mjs` expose le convertisseur et `validateBackup` pour l’import. Après modification du profil, synchroniser le bloc généré via `node src/storage/embed.mjs` puis tester hors ligne avec `python3 tests/import.py`. Le site utilise toujours les indices historiques, conserver ce format tant que la migration des lecteurs et des écritures n’est pas terminée.

Pour tester les gestes du jardin, exécuter `python3 tests/jardin.py` avec Playwright et Chromium (variable CHROMIUM facultative pour son chemin). Le site public est servi par la branche `gh-pages`. Une modification sur main seule ne le met pas à jour. Pour publier le jardin, vérifier les deux branches et reporter uniquement les ressources de docs/jardin/ concernées sur gh-pages, sans écraser l’accueil. Vérifier ensuite [la page en ligne](https://pentchaff.github.io/mimosa/docs/jardin/) et une interaction.

La terrasse de Marcel utilise menu et order dans potager.js, ainsi que episodes dans atelier.js. Conserver leur ordre, car les dates locales de deliveries identifient les souvenirs par leur position. Seule l’action deliver valide une commande. Tester avec python3 tests/terrasse.py et node tests/potager.mjs.

Dans atelier.js, kitchen(i) produit la scène SVG de plateView après la sauvegarde du plat. Garder les scènes et les sons dish alignés sur les indices de potager.recipes. Le bouton watchCook rejoue uniquement la présentation. Les animations sont dans atelier.css et mix dans index.html. Toujours vérifier le rendu statique avec les animations coupées.

## Correction écrite P1

Dans index.html, l’étape historique dictate affiche writingBox et propose expression libre ou dictée. assessPhrase compare la saisie aux modèles et à otherWays dans l’ordre de D. Le verdict compare ouvre une autoévaluation sans note. Dans session.attempts, cette valeur compte pour le jardin, seuls les booléens entrent dans le score. finishDay conserve compared et writing (premier et dernier verdict, mode, aide), sans le texte. Garder potager.sync compatible avec ces deux formats. Lancer node tests/progression.mjs, node tests/potager.mjs et les tests Playwright ecriture.py, reprise.py et integration.py. Vérifier les empreintes Git de l’index complet sur les deux branches, y compris les voix.

## Compétences P1

Dans index.html, observe enregistre les essais dans session.observations puis finishDay les conserve dans history. Les identifiants w et l suivent W et D. Les compteurs de skillsPanel sont indépendants des XP et des récompenses. Garder les versions de séance antérieures compatibles. Les résultats antérieurs sans observation ne sont pas convertis en acquis. Les aides passent par aid ou writingHelp. guidance utilise les essais comparables du même format. focusWord choisit séparément un rappel en écoute et en écriture. Tester avec node tests/progression.mjs et python3 tests/competences.py en complément des tests de reprise.

## Rappels en contexte P1

Dans index.html, contexts et prompts suivent strictement l’ordre de D. planRecall utilise la première date de séance terminée par leçon et les rappels consignés dans history. begin place au plus deux étapes recall en tête de séance. Ne jamais réordonner une séance déjà commencée. recallScene ne montre l’exemple qu’après réponse. gradeRecall rattache sayAgain ou writeAgain à la leçon d’origine, hors score. Le texte libre reste uniquement à l’écran. Tester le calendrier avec node tests/progression.mjs, la migration avec node tests/storage.mjs et le parcours tactile avec python3 tests/rappels.py.

## Navigation du jardin

Voir [les choix et alternatives](docs/choix-navigation-jardin.md). Dans index.html, openGarden affiche gardenVisit et conserve gardenFrame pour préserver la saisie. Dans docs/jardin/atelier.js, study appelle closeGarden(true) dans ce cadre. Depuis la page autonome, gardenLesson revient au potager par backGarden. Garder les chemins et les paramètres de version des ressources du jardin synchronisés avec sw.js. Lancer python3 tests/navigation.py puis python3 tests/integration.py avec Chromium. Contrôler les deux entrées publiques.

## Skills de développement

Pour une commande `/nom`, lire `.agents/skills/nom/SKILL.md`. Si un skill en appelle un autre et que l’outil Skill est absent, lire et suivre le fichier correspondant dans ce même dossier.

- Cadrage et décisions avec `/grill-with-docs` et `/wayfinder`. Consulter les [conventions du glossaire et des décisions](docs/agents/domain.md).
- Spécification et découpage avec `/to-spec` et `/to-tickets`. Utiliser [GitHub Issues](docs/agents/issue-tracker.md) et les [libellés de triage](docs/agents/triage-labels.md).
- Livraison avec `/implement` et `/pr`, puis bilan avec `/retro`. Pour la revue du ticket, consulter aussi les conventions GitHub Issues.

Les sept commandes et leurs huit dépendances proviennent de [mattpocock/skills](https://github.com/mattpocock/skills/tree/558baad362af1352fb24c7998d758ba15ed8d581) sous [licence MIT](.agents/skills/LICENSE).

Pour auditer l’organisation des dossiers et les chemins de contexte, utiliser [`/icm`](.agents/skills/icm/SKILL.md) (Wekoodo 1.2.0, [licence MIT](.agents/skills/icm/LICENSE)). Depuis la racine, lancer `python3 -B .agents/skills/icm/scripts/audit_routed_context.py . --strict` avec Python 3.10 ou ultérieur, puis vérifier manuellement un parcours de travail. Un audit seul reste en lecture seule.

- Utiliser `/ponytail` pour privilégier la solution la plus simple qui couvre le besoin et `/ponytail-audit` pour une revue priorisée en lecture seule. Ces deux commandes proviennent de [SuperCodeAgents/ponytail-skill](https://github.com/SuperCodeAgents/ponytail-skill/tree/09c434ab73ca43761c5d8b0c5d341926c2fba710) sous [licence MIT](.agents/skills/ponytail/LICENSE).
