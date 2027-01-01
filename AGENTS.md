# Mimosa — guide de développement

**Travailler exclusivement dans le dépôt GitHub [Pentchaff/mimosa](https://github.com/Pentchaff/mimosa) pour toute intervention sur Mimosa.**

Dans chaque session, lire ce guide et partir du code à jour du dépôt (branche principale `main` ou branche de travail concernée). Développer, tester et versionner les modifications dans ce dépôt. Un clone Git est utilisable pour les tests et les éditions. Ne jamais repartir d’un ancien fichier `Mimosa.html`, d’une copie de la bibliothèque ou d’un extrait de chat. Ne pas créer de version parallèle hors dépôt. Si GitHub est inaccessible, signaler le blocage et conserver les changements éventuels dans le clone jusqu’à la synchronisation.

Pour choisir le domaine principal et les contrôles adaptés, suivre la [carte des tâches](CONTEXT.md).

## Préparer une évolution

Lire le lot concerné dans la [roadmap](docs/roadmap.md). Définir un résultat observable et suivre le [guide de pilotage](docs/pilotage/README.md) pour le suivi du lot. Ne publier aucune donnée personnelle, réponse ou sauvegarde.

## Commencer une tâche

1. Vérifier le dépôt, la branche, les modifications locales et les commits récents. Avec Git, utiliser `git remote -v`, `git status -sb`, `git fetch origin` et `git log -5 --oneline origin/main`. Partir de la dernière version pertinente et conserver le travail en cours.
2. Avec le connecteur GitHub, lire les fichiers de la branche visée. Si le HTML dépasse les limites du connecteur, demander des plages de lignes (actuellement 1–29 puis 31–95 et 97–270 pour éviter les gros blocs audio). Ces extraits servent à la lecture uniquement. Pour modifier le HTML, travailler sur le fichier complet.
3. Avant de publier, vérifier les changements concurrents. Si la branche a bougé, intégrer les autres modifications et rejouer les tests concernés. Ne jamais écraser une session voisine par un envoi forcé ou une copie obsolète.
4. Indiquer dans le compte rendu la branche, le commit ou la PR, les tests réalisés et les limites. Actualiser ce guide si les points d’entrée changent.

## Lancer et explorer

Application statique de français pour japonophones, utilisable sur téléphone et hors ligne. Depuis la racine du dépôt, lancer `python3 -m http.server 8000 --bind 127.0.0.1` et ouvrir [localhost](http://127.0.0.1:8000/). Aucun build requis. Le mode fichier ne teste pas le service worker.

`index.html` regroupe CSS, SVG, contenu, audio et JavaScript. Pour repérer les fonctions sans afficher les données audio, utiliser `grep -nE '^(async )?function |^const (raw|stories|clips|chimes)=' index.html | cut -c1-100`. Éviter le reformatage global.

## Corriger et vérifier

Suivre les [contrôles QA](docs/qa/README.md). Les anciennes sections renvoient désormais aux guides responsables.

- <a name="ajouter-une-fonctionnalité"></a>[Ajouter un exercice ou une leçon](docs/pedagogie/CONTEXT.md#ajouter-un-exercice-ou-une-leçon) ou choisir une autre tâche dans la [carte](CONTEXT.md).
- <a name="travaux-du-premier-jalon"></a>[Premier jalon du jardin](docs/gameplay/README.md) et [publication](docs/technique/README.md#publication).
- <a name="correction-écrite-p1"></a>[Correction écrite](docs/pedagogie/CONTEXT.md#accepter-une-variante-de-dictée).
- <a name="compétences-p1"></a>[Compétences](docs/pedagogie/CONTEXT.md#compétences).
- <a name="rappels-en-contexte-p1"></a>[Rappels en contexte](docs/pedagogie/CONTEXT.md#rappels).
- <a name="navigation-du-jardin"></a>[Navigation du jardin](docs/gameplay/README.md#retour-à-la-leçon).

## Skills de développement

Pour une commande `/nom`, lire `.agents/skills/nom/SKILL.md`. Si un skill en appelle un autre et que l’outil Skill est absent, lire et suivre le fichier correspondant dans ce même dossier.

- Cadrage et décisions avec `/grill-with-docs` et `/wayfinder`. Consulter les [conventions du glossaire et des décisions](docs/agents/domain.md).
- Spécification et découpage avec `/to-spec` et `/to-tickets`. Utiliser [GitHub Issues](docs/agents/issue-tracker.md) et les [libellés de triage](docs/agents/triage-labels.md).
- Livraison avec `/implement` et `/pr`, puis bilan avec `/retro`. Pour la revue du ticket, consulter aussi les conventions GitHub Issues.

Les sept commandes et leurs huit dépendances proviennent de [mattpocock/skills](https://github.com/mattpocock/skills/tree/558baad362af1352fb24c7998d758ba15ed8d581) sous [licence MIT](.agents/skills/LICENSE).

Pour auditer l’organisation des dossiers et les chemins de contexte, utiliser [`/icm`](.agents/skills/icm/SKILL.md) (Wekoodo 1.2.0, [licence MIT](.agents/skills/icm/LICENSE)). Depuis la racine, lancer `python3 -B .agents/skills/icm/scripts/audit_routed_context.py . --strict` avec Python 3.10 ou ultérieur, puis vérifier manuellement un parcours de travail. Un audit seul reste en lecture seule.

- Utiliser `/ponytail` pour privilégier la solution la plus simple qui couvre le besoin et `/ponytail-audit` pour une revue priorisée en lecture seule. Ces deux commandes proviennent de [SuperCodeAgents/ponytail-skill](https://github.com/SuperCodeAgents/ponytail-skill/tree/09c434ab73ca43761c5d8b0c5d341926c2fba710) sous [licence MIT](.agents/skills/ponytail/LICENSE).
