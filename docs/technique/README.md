# Technique

[Carte des tâches](../../CONTEXT.md) · [Contrôles QA](../qa/README.md)

## Ancienne sauvegarde

Dans [index.html](../../index.html), le chargement complète les valeurs par défaut de `S` avec `localStorage.miho`. Prévoir les champs absents, y compris dans les anciennes séances. `save` écrit la progression sur la même origine.

- **Identifiants.** La leçon suit son indice `i` dans `D`, le mot dans `W` vaut `5 × i + k` et l’erreur vaut `10 × i + stage`. Préserver ces positions pour les cartes, erreurs, notes, observations et étapes enregistrées. Tout déplacement exige une migration des références.
- **Rechargement.** `resumeDay` reprend `S.session` à l’étape enregistrée via `dailyStep`. Ne pas reconstruire les étapes avec `begin`. Une saisie non validée peut disparaître au rechargement.
- **Transfert.** Pendant la lecture IndexedDB du potager, `backupSnapshot` sérialise le profil sous verrou. Le JSON contient `version: 1`, `profile` (séance comprise), `garden` (état brut avec suivi des récompenses ou `null` si absent) et `gardenSound` (valeur de `mimosa.jardin.son` ou `null`). Un échec de lecture empêche le téléchargement. Après validation et confirmation, une copie complète remplace les deux états. Un bilan historique garde le jardin et ses sons. Dans les deux cas, écarter la séance en pause, vider les tentatives partielles et recaler le curseur sans changer le solde.

**Reprise après interruption (#21–22).** Sous verrou du profil et transaction exclusive du potager, `mimosa.restore` garde le profil et le réglage sonore précédents. Le jardin et le jeton `restoreId` sont écrits dans la même transaction IndexedDB. Au démarrage de la leçon ou à la prochaine transaction du jardin, si le jeton diffère, restaurer les valeurs locales précédentes avant de jouer. Le journal exige de la place pour une copie temporaire du profil. Synchroniser aussi l’index après toute modification de potager.js avec `node src/storage/embed.mjs`.

L’[architecture proposée](../architecture.md) décrit une cible. Le [convertisseur de profils](../../src/storage/profile.mjs) expose `validateBackup` pour refuser les profils invalides avant confirmation. Après modification, lancer `node src/storage/embed.mjs` pour synchroniser les règles du fichier autonome. Pour le jardin seul, utiliser `potager.validate`. Sa conversion réversible ne change pas les indices que lit et écrit le site. Vérifier séparément [conversion, reprise et import](../qa/README.md#ancienne-sauvegarde).

## Jardin et cache

Le [jardin](../jardin/index.html) garde le son dans `localStorage["mimosa.jardin.son"]`. Il lit `miho` et ne le réécrit que pour annuler un transfert interrompu sous transaction exclusive. [atelier.js](../jardin/atelier.js) applique les mutations dans IndexedDB, base `mimosa.potager`, magasin `jeu`, clé `garden`. Préserver les [indices et règles de synchronisation](../gameplay/README.md#vérifier-une-récolte-après-reprise).

Pour l’installation, vérifier [le manifeste](../../manifest.webmanifest) et ses icônes. Ajouter chaque ressource hors ligne à `files` avec un chemin relatif. Vérifier l’enregistrement du service worker en fin d’index principal. Pour les [deux entrées](../qa/README.md#deux-entrées-du-jardin), garder les cadres sur la même origine et les chemins relatifs sous `/mimosa/`. [sw.js](../../sw.js) précache `files`, puis privilégie le réseau avec repli sur le cache. Aligner chemins et paramètres de version avec le HTML du jardin. Synchroniser la clé de cache avec le contrôle en fin d’index principal à chaque changement de clé.

## Publication

`main` contient le développement. GitHub Pages sert `gh-pages`. Comparer les fichiers concernés sur les deux branches, y compris les empreintes de l’index complet avec ses voix. Pour une publication autorisée du jardin, reporter seulement les ressources concernées de `docs/jardin/` sans écraser l’accueil. Vérifier ensuite [Mimosa](https://pentchaff.github.io/mimosa/) et [le jardin autonome](https://pentchaff.github.io/mimosa/docs/jardin/) avec une interaction dans chaque sens. Sans preuve sur le site, indiquer « publication à confirmer ».

## Progression entre onglets (#17)

Dans index.html, openProfile réserve le verrou Web Locks `mimosa.miho` avant de charger le profil. Le jardin autonome laisse ce rôle à sa leçon intégrée. La seconde fenêtre peut reprendre en rechargeant après fermeture de la première. Sans Web Locks, l’application bloque les écritures. ensureProfileCurrent compare le JSON brut avant écriture, au retour au premier plan et pendant l’import. Conserver ces contrôles lors des évolutions de restore. Une ancienne page dépourvue du verrou peut toujours écrire. Fermer les anciennes fenêtres lors de la mise à jour.

Lancer `python3 tests/onglets.py` pour vérifier la reprise, le bilan unique, les XP et la détection d’un changement externe avec un profil fictif.
