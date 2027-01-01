# Pédagogie · Correction et progression

## Accepter une variante de dictée

1. Identifier la cible dans [Correction et tests de référence](../pedagogie.md#correction-et-tests-de-référence). Une graphie équivalente doit préserver le nombre, la négation et le sens. Une consigne qui impose un mot doit aussi en vérifier l’emploi.
2. Dans [index.html](../../index.html), suivre `dictate` → `writingBox` → `assessPhrase`. La dictée guidée attend la phrase entendue. En expression libre, les reformulations de `otherWays` suivent l’ordre de `D`. Ajouter une reformulation à cette liste ne la valide pas en dictée.
3. Vérifier les deux modes avec les [cas de référence](../../tests/progression.mjs) (lignes 50 à 63). Dans la première leçon, « J’habite ici depuis trois ans. » donne `variant` en expression libre et `retry` en dictée. Tester aussi une durée fausse et une négation ajoutée.

## Ajouter un exercice ou une leçon

- **Séance de 10 minutes**, avec deux prolongations facultatives de 10 minutes. Suivre `start` → `begin` ou `resumeDay` → `dailyStep` → `advance` → `studio` → `finishDay`. Ajouter l’identifiant dans les étapes de `begin`, traiter le cas dans `dailyStep`, enregistrer le premier essai avec `record`, afficher le retour et appeler `advance` une fois. Tester une séance antérieure avec ses étapes déjà enregistrées.
- **Exercices.** Voir `pairs` et `match` pour les associations FR/JA, `wordCheck` et `storyCheck` pour le quotidien, `pick`, `run`, `norm`, `check` pour les exercices partagés ou libres.
- **Contenu.** Dans `raw`, séparer huit champs par `|` — titre, cinq paires FR=JA séparées par des virgules, phrase avec [réponse], distracteurs séparés par /, traduction JA, explication JA, reformulation et question orale. Contrôler `D`, `W`, l’histoire au même indice dans `stories` et les clés audio, accents et apostrophes compris. Avant de dépasser 8 chapitres, 40 leçons et 200 entrées, vérifier les groupes de `plan`, niveaux, libellés, modulo 40 de `finishDay` et [indices persistants](../technique/README.md#ancienne-sauvegarde).
- **Révision et bilan.** Suivre `due`, `review`, `retry`, `lex`, `gain`, `historyPanel`, `stats`. Chaque carte conserve une date locale et un palier de 0 à 5.

## Du premier essai au bilan

- **Score.** `record` conserve le premier essai par étape dans `session.attempts`. Une correction ultérieure ne le remplace pas. `finishDay` compte uniquement les booléens dans le total et les valeurs vraies dans les réussites.
- **Autoévaluation.** En expression libre, une formulation inconnue peut ouvrir une comparaison guidée (`compare`). Elle reste hors score et ne valide aucune compétence. Conserver dans `history.writing` les verdicts initial et final, le mode et l’aide, sans la réponse saisie. Le texte libre des rappels reste à l’écran. Utiliser des exemples fictifs.
- **Jardin.** Vérifier les [crédits du potager](../gameplay/README.md#vérifier-une-récolte-après-reprise) si `attempts`, `total` ou `compared` changent.

## Progression actuelle et suite prévue

Les [étapes P1 livrées](../roadmap.md#p1--étape-1--correction-écrite--17ba359) couvrent 40 leçons. Les XP ne prouvent pas la maîtrise.

### Compétences

`observe` sépare reconnaissance, écoute, écrit et parole autodéclarée. Les essais passent de `session.observations` à `history` via `finishDay`. Les identifiants `w` et `l` suivent `W` et `D`. Garder `skillsPanel` indépendant des XP et récompenses. `focusWord` choisit séparément un rappel en écoute et en écriture. Distinguer premier essai, aide (`aid`, `writingHelp`) et correction. `guidance` compare les essais du même format. Ne déduire aucun acquis des anciens bilans sans observation.

### Rappels

Aligner `contexts` et `prompts` sur `D`. `planRecall` utilise les rappels de `history` et part de la première séance terminée et datée par leçon. `begin` propose au plus deux défis en contexte (J+3 puis J+7), sans réordonner une séance commencée. `recallScene` dévoile l’exemple après réponse. `gradeRecall` rattache `sayAgain` ou `writeAgain` à la leçon d’origine, hors score.

### À tester ou développer

La [suite de P1](../roadmap.md#p1--équilibrage-et-parcours-a2--b2) prévoit d’approfondir l’adaptation par compétence, d’essayer quatre séances de découverte suivies d’une synthèse le vendredi, puis d’étendre les dialogues et missions selon le réemploi à J+7.

## Contrôles

Depuis la racine, avec Node 20+ et, pour les scénarios Python, Playwright et Chromium.

| Quand | Commande et résultat attendu |
| --- | --- |
| Toute variante | `node tests/progression.mjs` vérifie les 40 modèles et les variantes dans les deux modes, les durées et le calendrier de rappel. |
| Correction | `python3 tests/ecriture.py` vérifie les deux verdicts après réessai et l’exclusion de la comparaison du score. |
| Reprise | `python3 tests/reprise.py` vérifie le premier échec après rechargement, un seul bilan et les XP. |
| Aide ou rappel modifié | `python3 tests/competences.py` vérifie les compétences séparées et `python3 tests/rappels.py` le réemploi. Vérifier aussi les anciennes sauvegardes avec `node tests/storage.mjs`. |
| Effort ou bilan modifié | `node tests/potager.mjs` puis `python3 tests/integration.py` vérifient les crédits du jardin en séance et au bilan. |
