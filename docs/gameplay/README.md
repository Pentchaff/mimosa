# Gameplay · De la leçon à la commande

[Carte des tâches](../../CONTEXT.md) · [Conception du jeu](../jeu.md) · [Présentation de Marcel](../design/README.md)

## Vérifier une récolte après reprise

Dans le dépôt, le potager, la cuisine et la terrasse sont jouables. Le premier restaurant et les collections régionales restent [prévus après le prototype](../roadmap.md#après-le-prototype).

1. **Gagner.** Le jardin lit la progression sans la modifier, sauf pour [annuler un transfert interrompu](../technique/README.md#ancienne-sauvegarde). Dans [potager.js](../jardin/potager.js), `sync` prend le premier relevé comme référence, sans crédit rétroactif. Ensuite, seuls les nouveaux essais de `session.attempts` (booléens ou `compare`) augmentent le solde. Au bilan, `study.cursor` avance dans `history`. Pour la leçon terminée, on déduit de `total + Number(compared === true)` le nombre déjà compté dans `partial`, sans descendre sous zéro. Une comparaison donne droit à une récompense et reste hors score.
2. **Récolter.** Dans `apply`, `redeem` dépense une récompense pour obtenir une graine, une provision ou accélérer la pousse de cinq minutes. Seul `pick` récolte une parcelle mûre, ajoute deux unités et vide la parcelle. Une seconde cueillette est alors impossible.
3. **Cuisiner et livrer.** `cook` vérifie la réponse et l’assiette vide, consomme les ingrédients et inscrit le plat au livre. Seul `deliver` valide la commande courante avec le bon plat, date la livraison, ajoute cinq pièces et vide l’assiette. Préserver les indices du catalogue et des `recipes`. Sur la terrasse, `order` suit `menu` et la position des dates locales dans `deliveries` identifie les souvenirs dans `episodes`. Conserver ces ordres.
4. **Rejouer.** Dans [atelier.js](../jardin/atelier.js), la transaction IndexedDB du premier service (`served` puis `unlock`) réutilise le jardin existant ou appelle `fresh` une seule fois. Ni la réaction de Marcel ni `watchCook` ne relancent la recette ou la livraison.

Passer les mutations par `apply` dans la [transaction du jardin](../technique/README.md#jardin-et-cache). Depuis la racine, exécuter `node tests/potager.mjs` (Node 20+) pour les règles et `python3 tests/potager.py` pour la cueillette et le rejeu, puis `python3 tests/terrasse.py` pour les commandes et souvenirs. Pour isoler un double crédit, suivre le solde ci-dessous.

## Retour à la leçon

Suivre les [choix de navigation](../choix-navigation-jardin.md) avec Playwright Python et Chromium sur un profil fictif, depuis la racine.

Dans [atelier.js](../jardin/atelier.js), `study` rejoint [la leçon](../../index.html) via `requestGardenLesson`. Garder la séance active, sinon reprendre la séance enregistrée ou démarrer la suivante. `gardenPaused` suspend les chronos de séance et d’oral pendant la visite.

- **Depuis Mimosa** (`/mimosa/`), ouvrir Jardin pendant une saisie. `openGarden` affiche `gardenVisit` et conserve `gardenFrame`. La commande de leçon appelle `parent.closeGarden(true)`. Au retour, retrouver le texte intact et les chronos suspendus pendant la visite. Un rechargement complet peut perdre le brouillon.
- **Depuis le jardin autonome** (`/mimosa/docs/jardin/`), ouvrir la leçon dans le cadre `gardenLesson` du dialogue `lesson`, conservé entre deux visites, puis revenir au potager avec Jardin (`backGarden`). Après rechargement, reprendre la séance enregistrée sans recréditer les essais.

Suivre les [contrôles QA des deux entrées](../qa/README.md#deux-entrées-du-jardin). Lancer [`python3 tests/navigation.py`](../../tests/navigation.py) pour les deux allers-retours hors ligne, puis [`python3 tests/integration.py`](../../tests/integration.py). Dans ce second scénario, l’arrosage du radis ramène le solde de deux à une récompense. Le radis est prêt. Vérifier qu’il reste une récompense après rechargement puis au bilan, et zéro après échange contre une graine et nouveau rechargement.
