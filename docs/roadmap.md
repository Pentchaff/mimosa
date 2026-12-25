# Mimosa · Roadmap de développement

26 décembre 2026 · [Jeu et économie](jeu.md) · [Pédagogie](pedagogie.md) · [Architecture et ressources](architecture.md) · [Guide des agents](../AGENTS.md)

**Décision produit.** Construire d’abord une séance de dix minutes où Miho comprend une commande, cultive un ingrédient et cuisine un plat. Vérifier ensuite qu’elle sait réemployer le français appris et qu’elle revient volontiers. Ce sont les deux critères de réussite.

**État initial.** Le site actuel propose 40 leçons, 200 entrées, des voix, des révisions et des sauvegardes locales. Le commit 10d8df3 traite les durées en chiffres et le son de célébration. Le jardin et la nouvelle pédagogie restent à développer. Ce plan formalise les décisions des rounds 1 à 6. Les choix techniques, l’équilibrage chiffré du prototype et l’ordre des travaux sont des propositions à tester.

## Premier jalon · une commande jouable

Chaque ligne peut servir de lot de travail. Les numéros sont internes au plan. Commencer par M01. Après chaque livraison, renseigner l’état, le commit et les contrôles effectués.

| Lot | Dépend de | Travail | Critère de sortie | État |
|---|---|---|---|---|
| M01 | — | Capturer le comportement actuel avec profil fictif, ancienne sauvegarde et session interrompue | Reprendre une leçon, accepter « 3ans », rejeter une durée fausse, vérifier son et XP uniques | À faire |
| M02 | M01 | Introduire identifiants stables et migration versionnée | Deux migrations donnent le même résultat, export relisible, original récupérable | À faire |
| M03 | M01 | Produire la scène de référence du jardin, du panier et de la cuisine | Sur téléphone, reconnaître la culture mûre et trouver la leçon sans explication | À faire |
| M04 | M02 | Isoler les observations pédagogiques et adapter la leçon du marché | Distinguer premier essai, aide et modalité, accepter les variantes FR/JA prévues | À faire |
| M05 | M02 | Développer cultures, inventaire, recettes et récompenses | Huit recettes accessibles sans hasard, aucun solde négatif ni doublon après reprise | À faire |
| M06 | M03, M05 | Animer deux parcelles, la cuisine et le livre | Six cultures, douze ingrédients, huit recettes, gestes et alternatives tactiles fonctionnent | À faire |
| M07 | M04, M06 | Relier la leçon, Marcel et Louis au jardin et au bilan | Finir la première commande sans attente forcée, puis retrouver le souvenir après rechargement | À faire |
| M08 | M07 | Finaliser cache, sons, mode silencieux et reprise sous /mimosa/ | Depuis un cache prêt, terminer en mode avion, revenir en ligne, préserver les anciennes leçons | À faire |
| M09 | M08 | Observer une première séance puis le retour à J+1 et le rappel à J+7 | Consigner les observations et décider de la suite avec Miho | À faire |

**Hors premier jalon.** Pas de catalogue massif, de restaurant complet, de nouvelle infrastructure payante, de monde 3D ni de conversation IA entièrement libre. Le prototype inclut une vente simple et une récompense décorative pour tester l’usage de la collection.

## Protocole de test avec Miho

1. **Première visite.** Donner le téléphone sans démonstration. Observer comment elle trouve la commande, identifie l’ingrédient manquant, cuisine puis choisit la prochaine plantation. Noter les hésitations, les corrections jugées injustes et le temps réellement consacré au français. Cible de séance guidée autour de dix minutes.
2. **Après la livraison.** Proposer la commande de transfert décrite dans la [spécification pédagogique](pedagogie.md). Relever le choix, la justification et les indices utilisés. L’absence de micro ne doit pas interrompre le test.
3. **Le lendemain.** Observer si elle revient spontanément avant de lui proposer un test guidé. Distinguer les deux cas. Lui demander ce qu’elle voulait retrouver et ce qu’elle aimerait préparer ensuite.
4. **Une semaine plus tard.** Reprendre la notion dans un contexte différent. Demander quelle activité elle garderait si on devait en supprimer deux. Consigner seulement une synthèse non personnelle dans le dépôt.

| Observation | Décision proposée |
|---|---|
| La première recette bloque | Corriger le guidage, le stock ou les gestes avant toute extension |
| Le jeu plaît mais le français ne se transfère pas | Modifier les commandes et rappels avant de produire plus de recettes |
| Le français progresse mais le retour manque | Tester une prochaine recette visible et un choix de plantation |
| La boucle fonctionne et Miho souhaite continuer | Ouvrir le jalon suivant |

Une semaine avec une personne guide le produit personnel. Elle ne permet pas d’estimer une rétention de marché.

## Après le prototype

| Priorité | Jalon et condition d’entrée | Résultat attendu |
|---|---|---|
| P1 | J2 · Après M09 concluant | Une semaine cohérente de séances adaptatives, pause courte, prolongations, marché, commandes, premier restaurant et aide japonaise progressive |
| P1 | J3 · Après validation des rappels et du son | Oral guidé, dialogues à mémoire locale, révisions civiques discrètes, mode silencieux et premières missions à deux |
| P2 | J4 · Après test des sources et dépenses de pièces | Décoration, compagnons, transformations, réputation, fêtes, collections régionales et voyages |
| P2 | J5 · Après validation du consentement et du plafond | Journal facultatif, corrections en ligne et dialogues semi-libres, repli local testé sans réseau ni budget |
| P3 | J6 · Après validation de plusieurs lots FR/JA | Étendre le cursus, proposer un examen blanc, vérifier la réutilisation du moteur avec un exemple Kotoba sans modifier cet autre dépôt |

Les horizons de progression du [jeu](jeu.md) décrivent le temps vécu par la joueuse. Les dates de livraison dépendront des tests.

## Journal de décision

| Date | Décision | Conséquence |
|---|---|---|
| 2026-12-26 | Priorité à Miho, compétences transférables et collection utile | Mesurer l’usage du français et le plaisir de fabriquer |
| 2026-12-26 | Dialogues scénarisés et semi-libres avec mémoire | Prévoir des variantes locales et une sortie guidée |
| 2026-12-26 | Jardin et cuisine en 2D isométrique, première expérience soignée | Valider la scène et la première commande avant extension |
| 2026-12-26 | Progression sans sanction, jeu libre et économie sans achat réel | Préserver toutes les récoltes et garantir chaque découverte |
