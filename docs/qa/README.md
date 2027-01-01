# QA par comportement

[Carte des tâches](../../CONTEXT.md) · [Technique](../technique/README.md)

Depuis la racine, utiliser un profil fictif. Pour les fichiers `.mjs`, utiliser Node ≥ 20 (`node tests/storage.mjs`). Pour les `.py`, installer Playwright Python. Ensuite, installer Chromium (`python3 -m playwright install chromium`) ou définir `CHROMIUM` vers un exécutable compatible. Les scripts ouvrent leur propre site de test.

Avant correction, reproduire le problème et noter écran, mode, étapes, attendu et résultat observé. Pour isoler le cache ou la progression, comparer avec un profil neuf sans effacer les données. Corriger la cause et rejouer le scénario et un parcours voisin. Sur mobile et ordinateur, contrôler boutons, clavier, navigation, textes japonais, animations réduites et erreurs console. Vérifier `git diff --stat`, `git diff --check` et l’intégrité des blocs audio hors périmètre.

Dans la revue, indiquer révision, commande ou gestes, environnement, attendu et observation anonymisée. **Réussi** si les assertions ou observations concordent, **échec** si le comportement diverge (préciser l’étape), **non exécuté** si le scénario n’a pas démarré (préciser le prérequis manquant). En cas d’arrêt, distinguer les étapes atteintes de celles restant à vérifier. Ne joindre aucune sauvegarde ni réponse personnelle.

## Ancienne sauvegarde

1. Lancer [node tests/storage.mjs](../../tests/storage.mjs). Vérifier l’aller-retour des 40 leçons, 200 cartes, 120 erreurs et de la séance, la sauvegarde de l’original et sa conservation en cas de quota ou de profil invalide. Ce test utilise un stockage simulé et le [convertisseur isolé](../technique/README.md#ancienne-sauvegarde).
2. Lancer [node tests/progression.mjs](../../tests/progression.mjs) puis [python3 tests/reprise.py](../../tests/reprise.py). Le profil historique doit rester lisible. Après rechargement, reprendre la dictée, se tromper puis réussir. À 360 et 1280 px, contrôler le premier essai, la note conservée et un seul bilan sans doubler les XP.
3. Dans Réglages, exporter un profil fictif avec séance en cours. Dans un autre profil de test, importer et confirmer. Comparer progression et cartes après rechargement, sans reprise de la séance importée. Essayer ensuite un JSON mal formé et vérifier le message de refus et la progression intacte. Lancer [python3 tests/import.py](../../tests/import.py) pour vérifier le sélecteur hors ligne, les deux stockages et la persistance des XP après chaque refus.

## Deux entrées du jardin

Suivre les [choix de navigation](../choix-navigation-jardin.md) et les [gestionnaires des deux cadres](../gameplay/README.md#retour-à-la-leçon).

1. Lancer [python3 tests/navigation.py](../../tests/navigation.py) avec le port local dynamique autorisé. Après amorçage du cache en ligne sous `/mimosa/`, le script coupe le réseau et recharge.
   - **Depuis la leçon**, saisir une phrase, ouvrir Jardin (`gardenFrame`), puis revenir à la leçon. Le temps d’étude reste figé pendant la visite, la saisie reste intacte et aucun cadre supplémentaire ne s’empile.
   - **Depuis le jardin autonome**, ouvrir la leçon (`gardenLesson`), puis toucher Jardin. Le dialogue se ferme et le potager réapparaît sans erreur JavaScript.
2. Lancer [python3 tests/integration.py](../../tests/integration.py). Depuis le jardin autonome à 320 px, semer, ouvrir la leçon, faire une erreur, revenir arroser, recharger puis terminer la séance. Vérifier un seul bilan et une récompense restante, puis zéro après récupération et rechargement, sans écriture du jardin dans `miho`. Le script bloque les service workers et simule une séance courte. Il ne teste ni le cache ni un second bilan depuis l’entrée principale.

## Autres contrôles

| Comportement | Contrôles depuis la racine | Attendu et limite |
| --- | --- | --- |
| Concurrence | [onglets.py](../../tests/onglets.py) | [Reprise et verrou du profil](../technique/README.md#progression-entre-onglets-17), bilan unique et détection des modifications externes. |
| Dictée, compétences, rappels | [progression.mjs](../../tests/progression.mjs), [ecriture.py](../../tests/ecriture.py), [competences.py](../../tests/competences.py), [rappels.py](../../tests/rappels.py) | Autoévaluation hors score, aides distinctes, rappels repris à la bonne échéance. Vérifier aussi le mode libre à la main. |
| Gestes et réaction | [jardin.mjs](../../tests/jardin.mjs), [jardin.py](../../tests/jardin.py) | Service unique, réaction visible même avec animations réduites. Examiner aussi textes japonais et clavier sur téléphone. |
| Récolte, cuisine, terrasse | [potager.mjs](../../tests/potager.mjs), [potager.py](../../tests/potager.py) (`WIDTH` facultative en pixels), [terrasse.py](../../tests/terrasse.py) | Stock et album conservés à la reprise, commande servie une fois. Vérifier visuellement le plat statique et le rejeu sans gain supplémentaire. |
| Sons et voix | [sons.py](../../tests/sons.py), [reprise.py](../../tests/reprise.py) | WAV, repli, refus, silence et déclenchement de la célébration. Écouter réellement un mot et une phrase aux deux vitesses, vérifier l’arrêt au changement d’écran. |
| Hors ligne et publication | [navigation.py](../../tests/navigation.py), puis [vérification du site](../technique/README.md#publication) | Sur téléphone, attendre le cache, recharger en mode avion, essayer leçon, jardin et voix embarquées, reconnecter et vérifier la mise à jour. Chromium local ne valide ni Safari ni la version publiée. |
