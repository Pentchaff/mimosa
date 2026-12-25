# Mimosa · Architecture et production des ressources

[Roadmap](roadmap.md) · [Jeu](jeu.md) · [Pédagogie](pedagogie.md)

## Point de départ et choix proposés

État de référence au commit [10d8df3](https://github.com/Pentchaff/mimosa/commit/10d8df3f57d5e20304cee1785d8d1490c805aad7). Application statique dans `index.html`, données et voix embarquées, état `S` enregistré dans `localStorage.miho`, cache géré par `sw.js`. Voir [AGENTS.md](../AGENTS.md) pour les fonctions et les tests existants. Les modules décrits ci-dessous sont à construire.

Contraintes validées — téléphone, GitHub Pages sous /mimosa/, fonctionnement hors ligne du parcours principal, jeu 2D isométrique, moteur pédagogique réutilisable pour Kotoba, IA facultative à 5 € maximum par mois. Aucune dépendance à une session ChatGPT.

**Proposition pour le prototype.** Conserver le site statique sans compilation. Introduire des modules JavaScript ES par petites étapes derrière une option locale désactivable. Maintenir les anciens gestionnaires HTML tant que leurs écrans sont utilisés. Extraire les fonctions pures avant de changer l’affichage. Ne publier aucun paquet partagé avant d’avoir vérifié un deuxième cas d’usage.

| Module envisagé | Contrat | Point d’intégration |
|---|---|---|
| src/learning | choisir une tâche, évaluer, planifier un rappel | due, record, check, dailyStep |
| content/fr-ja | notions, variantes, traductions, audio, scénarios | raw, stories, clips |
| src/game | appliquer une action à un état et à une heure injectée | exercice terminé, finishDay, jardin |
| src/storage | charger, migrer, valider, sauvegarder, exporter | save, backup, restore |
| src/ui | vue du jardin, cuisine, commandes, bilan | home, study, celebrate |
| src/audio | lecture, priorité vocale, volumes, mode silencieux | speak, silence, tone |

Le moteur pédagogique ignore les recettes et les langues concrètes. Le contenu FR/JA fournit les variantes et les règles. Le jeu reçoit un résultat structuré sans texte privé. Une correction en ligne ne décide jamais seule du solde d’un inventaire.

## État et cohérence

1. **Identifiants.** Figer un index de correspondance des 40 leçons, des mots (i × 5 + k) et erreurs (i × 10 + stage) avant tout réordonnancement. Introduire des identifiants stables indépendants des positions. Remplacer le modulo 40 et les regroupements fixes avant extension.
2. **Migration.** Préserver une copie locale de l’état brut, construire et valider la nouvelle version en mémoire, puis écrire. Conserver cartes, notes, historique, XP, réglages et session en cours. Une ancienne session sans étape de jeu peut se terminer normalement. La restauration par import écarte actuellement la session, prévenir avant confirmation. Un schéma inconnu ou un stockage saturé laisse la sauvegarde intacte.
3. **Transaction.** Attribuer un identifiant persistant à chaque séance et tentative. Exemple de clé logique — session-7/etape-2/recompense. Vérifier disponibilité et doublon, calculer nouvel état, consommation, gain et reçu dans la même écriture, puis animer. En cas d’échec, conserver l’état antérieur et offrir une reprise. Sérialiser les modifications entre onglets ou rendre le second onglet consultatif. Ne pas compter sur une simple lecture suivie d’une écriture concurrente.
4. **Temps.** Enregistrer échéance absolue et accélérations appliquées. Calculer à la reprise, sans minuterie active en arrière-plan. Une récolte consomme l’identifiant de plantation. Recul d’horloge, changement de fuseau ou double toucher ne doivent ni dupliquer une récolte ni remettre une plante mûre en croissance.
5. **Volume.** Garder les médias hors de la sauvegarde JSON. Mesurer la taille et prévoir IndexedDB pour les volumes importants. Export versionné, validation des quantités et références, test de retour arrière sur profil synthétique. Aucun contenu personnel dans Git.

## Atelier graphique et sonore

- Commencer par une scène fixe sur écran étroit. Tester la lisibilité des six cultures et la distinction entre plante prête et parcelle sélectionnée avant de produire les animations.
- Proposition de grille isométrique de 128 × 64 unités. Pour la case (i,j), placer le centre en ((i−j) × 64, (i+j) × 32) plus l’origine. Trier par profondeur des pieds. Conserver des boutons HTML accessibles pour les interactions, y compris hors du dessin.
- Inventaire initial — sol, deux parcelles, six cultures à trois stades, douze icônes d’ingrédients, huit plats et silhouettes, deux habitants au repos et en réaction, cuisine, livre, récolte et vapeur. Réutiliser les silhouettes à partir des plats. Tester une planche complète avant déclinaison.
- Garder sources éditables et exports séparés. Pour chaque ressource, suivre identifiant, auteur ou provenance, droits, dimensions, point d’ancrage, poids et alternatives. Illustrations originales, exports WebP ou SVG selon le besoin. Aucun élément repris d’un jeu tiers.
- Interrompre les boucles hors écran. Réduire les mouvements selon les préférences. Prévoir retour visuel sans son, activation audio au premier geste, priorité aux voix et mélange réglable. Tester sur téléphone réel avant de multiplier les pistes.

## Hors ligne et diffusion

Utiliser des chemins relatifs. Précacher tous les modules, contenus, voix et images nécessaires à la première commande. Aligner le nom du cache dans le HTML et le service worker. Vérifier la reprise avec un ancien cache et une ancienne session. Ne supprimer que les caches appartenant à Mimosa après installation réussie. Télécharger les futurs packs régionaux séparément en indiquant leur disponibilité hors ligne. Garder le parcours existant accessible si le jardin ne charge pas.

## IA et confidentialité

Le prototype fonctionne sans serveur. Préparer les contenus et les dialogues à l’avance. Plus tard, proposer la correction de texte, les réponses semi-libres et le journal via un service distinct authentifié, avec consentement explicite sur les extraits transmis. Aucune clé dans le site, les sauvegardes ou Git. Ne pas transmettre le journal entier, les souvenirs ni l’historique par défaut. Permettre consultation et effacement des souvenirs.

Pour tenir le plafond mensuel de 5 € tous frais compris, réserver côté serveur le coût maximal de chaque appel avant envoi, en tenant compte des appels concurrents, des frais fixes et des limites de sortie. Refuser si le coût ne peut être borné ou si le solde est insuffisant. Aucune activation payante avant validation des tarifs et du plafond. En cas de panne, quota épuisé ou refus, reprendre les scénarios locaux sans perte. La reconnaissance vocale peut dépendre du réseau. Informer avant usage et fournir une alternative écrite.

Tester le moteur avec une horloge et un tirage contrôlés. Utiliser des profils synthétiques. Pour chaque livraison, couvrir navigation tactile, clavier, japonais, audio, reprise, export/import et mode avion selon les [contrôles du dépôt](../AGENTS.md).
