# Pilotage · Du retour à la décision

Depuis la [carte des tâches](../../CONTEXT.md), partir du comportement signalé. Résumer le problème sans nom, réponse personnelle ni sauvegarde.

1. Distinguer les fonctions prévues de celles présentes dans le code. À la livraison, mettre à jour l’état du lot avec ses contrôles et la référence du changement. Retrouver le [lot et son état](../roadmap.md#premier-jalon--une-commande-jouable). Lire aussi les contrôles datés du lot pour distinguer ce qui a été testé de ce qui reste ouvert. Consulter les [priorités P1](../roadmap.md#p1--équilibrage-et-parcours-a2--b2) pour la suite.
2. Relier le retour au [journal de décision](../roadmap.md#journal-de-décision) ou au choix documenté dans le lot. Suivre les [conventions de décision](../agents/domain.md). Indiquer explicitement si la décision reste à prendre.
3. Rechercher le ticket et la revue selon les [conventions GitHub](../agents/issue-tracker.md). Vérifier l’état ouvert ou fermé et les [libellés de triage](../agents/triage-labels.md). Relier les travaux au commit et au test correspondant.
4. Pour confirmer une [publication](../technique/README.md#publication), consigner l’URL, la date et le résultat d’une interaction sur la version en ligne. Sans cette preuve, laisser la publication à confirmer.

## Exemple · Jardin silencieux sur Safari

| Étape | Trace |
| --- | --- |
| Retour et statut | Les gestes du jardin ne produisent aucun son sur Safari. Le [suivi audio de M08](../roadmap.md#m08--compatibilité-audio) indique un correctif testé sous Chromium. L’écoute sur Safari iOS reste à confirmer. |
| Décision technique | Le même suivi consigne le choix du lecteur WAV natif au toucher, avec repli Web Audio en cas de refus. |
| Travaux | Le [commit 747a282](https://github.com/Pentchaff/mimosa/commit/747a282651b2ee218923b33760ca58788ff28703) modifie le [jardin](../jardin/index.html) et le [test sonore](../../tests/sons.py). Aucun ticket ni revue associés ne sont référencés dans cette entrée. |
| Contrôle restant | Sur iPhone, ouvrir le [jardin en ligne](https://pentchaff.github.io/mimosa/docs/jardin/) dans Safari, toucher « Tester le son » et vérifier à l’oreille le carillon puis les gestes. Publication du correctif à confirmer. |
