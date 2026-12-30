# Pédagogie · Correction et progression

## Accepter une variante de dictée

1. Identifier la cible dans [Correction et tests de référence](../pedagogie.md#correction-et-tests-de-référence). Une graphie équivalente doit préserver le nombre, la négation et le sens. Une consigne qui impose un mot doit aussi en vérifier l’emploi.
2. Dans [index.html](../../index.html), suivre `dictate` → `writingBox` → `assessPhrase`. La dictée guidée attend la phrase entendue. En expression libre, les reformulations de `otherWays` suivent l’ordre de `D`. Ajouter une reformulation à cette liste ne la valide pas en dictée.
3. Vérifier les deux modes avec les [cas de référence](../../tests/progression.mjs) (lignes 50 à 63). Dans la première leçon, « J’habite ici depuis trois ans. » donne `variant` en expression libre et `retry` en dictée. Tester aussi une durée fausse et une négation ajoutée.

## Du premier essai au bilan

- **Score.** `record` conserve le premier essai par étape dans `session.attempts`. Une correction ultérieure ne le remplace pas. `finishDay` compte uniquement les booléens dans le total et les valeurs vraies dans les réussites.
- **Autoévaluation.** En expression libre, une formulation inconnue peut ouvrir une comparaison guidée (`compare`). Elle reste hors score et ne valide aucune compétence. Conserver dans `history.writing` les verdicts initial et final, le mode et l’aide, sans la réponse saisie. Le texte libre des rappels reste à l’écran. Utiliser des exemples fictifs.
- **Jardin.** [La synchronisation du potager](../jardin/potager.js) (fonction `sync`) compte aussi `compare` comme effort. Au bilan, `total` et `compared` permettent de déduire les efforts déjà crédités pendant la séance. Une reprise ne doit rien doubler.

## Progression actuelle et suite prévue

Les [étapes P1 livrées](../roadmap.md#p1--étape-1--correction-écrite--17ba359) couvrent 40 leçons. Les XP ne prouvent pas la maîtrise.

- **Compétences.** `observe` sépare reconnaissance, écoute, écrit et parole autodéclarée. Distinguer premier essai, aide (`aid`, `writingHelp`) et correction. `guidance` compare les essais du même format. Ne déduire aucun acquis des anciens bilans sans observation.
- **Rappels.** `planRecall` part de la première séance terminée et datée par leçon. `begin` propose au plus deux défis en contexte (J+3 puis J+7), sans réordonner une séance commencée. `recallScene` dévoile l’exemple après réponse. `gradeRecall` rattache le réemploi oral ou écrit à la leçon d’origine, hors score.
- **À tester ou développer.** La [suite de P1](../roadmap.md#p1--équilibrage-et-parcours-a2--b2) prévoit d’approfondir l’adaptation par compétence, d’essayer quatre séances de découverte suivies d’une synthèse le vendredi, puis d’étendre les dialogues et missions selon le réemploi à J+7.

## Contrôles

Depuis la racine, avec Node 20+ et, pour les scénarios Python, Playwright et Chromium.

| Quand | Commande et résultat attendu |
| --- | --- |
| Toute variante | `node tests/progression.mjs` vérifie les 40 modèles et les variantes dans les deux modes, les durées et le calendrier de rappel. |
| Correction | `python3 tests/ecriture.py` vérifie les deux verdicts après réessai et l’exclusion de la comparaison du score. |
| Reprise | `python3 tests/reprise.py` vérifie le premier échec après rechargement, un seul bilan et les XP. |
| Aide ou rappel modifié | `python3 tests/competences.py` vérifie les compétences séparées et `python3 tests/rappels.py` le réemploi. Vérifier aussi les anciennes sauvegardes avec `node tests/storage.mjs`. |
| Effort ou bilan modifié | `node tests/potager.mjs` puis `python3 tests/integration.py` vérifient les crédits du jardin en séance et au bilan. |
