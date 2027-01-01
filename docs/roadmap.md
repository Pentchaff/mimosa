# Mimosa · Roadmap de développement

27 décembre 2026 · [Jeu et économie](jeu.md) · [Pédagogie](pedagogie.md) · [Architecture et ressources](architecture.md) · [Guide des agents](../AGENTS.md) · [Choix de navigation du jardin](choix-navigation-jardin.md)

**Décision produit.** Construire d’abord une séance de dix minutes où Miho comprend une commande, cultive un ingrédient et cuisine un plat. Vérifier ensuite qu’elle sait réemployer le français appris et qu’elle revient volontiers. Ce sont les deux critères de réussite.

## P1 · Équilibrage et parcours A2 → B2

**Priorité 1 décidée le 26 décembre 2026 · Étape 1 livrée (17ba359), étape 2 livrée (e281a77), étape 3 livrée (ac125f3), étape 4 à poursuivre.** Commencer sur les 40 leçons existantes. Le critère principal est la capacité à réutiliser une notion une semaine plus tard dans une situation inédite, sans modèle. Suivre aussi le plaisir de revenir et les corrections jugées injustes.

| Ordre | Lots | Travail et vérification |
|---|---|---|
| 1 | M01, M08 | Vérifier la parité entre main et gh-pages. Accepter « 3ans » pour trois ans, refuser une durée erronée. Distinguer dictée et expression libre, avec quatre retours possibles (modèle, variante correcte, erreur mineure, notion à reprendre). |
| 2 | M02, M04 | Suivre par notion la reconnaissance, la compréhension orale, l’écrit et la parole spontanée. Distinguer premier essai, aide et correction. Vérifier qu’une paire réussie ne valide ni l’écrit ni l’oral. |
| 3 | M04, M07, M09 | Varier les phrases entre exercices. Après « J’habite ici depuis trois ans », faire parler d’un loisir à J+3 puis d’un emploi à J+7. Consigner l’aide nécessaire et le réemploi autonome. |
| 4 | J2 | Adapter les indices et la complexité par compétence. Tester une semaine avec quatre séances de découverte et une aventure de synthèse le vendredi. Vérifier sur profils fictifs en difficulté, intermédiaire et avancé. |
| 5 | J2, J3 | Prévoir 10 min de rappel, découverte, production, mission et bilan. Proposer ensuite 10 min de dialogue à choix puis 10 min d’histoire ou de mission réelle. Faire évoluer les demandes de Marcel de la simple consigne à la négociation d’un menu, avec indices gratuits. |
| 6 | J3 et lots suivants | Déployer le cursus par lots FR/JA après validation du réemploi à J+7. Tester le français courant à plusieurs débits et avec plusieurs voix. Proposer des explications japonaises de 60 à 90 secondes en cas de difficulté répétée (articles, genre, prépositions, pronoms, temps, sons, registre). |

**Réglage à tester.** Sur plusieurs premiers essais comparables sans aide, viser 80 à 90 % de réussite. Sous 65 %, réexpliquer en japonais. De 65 à moins de 80 %, guider davantage. Au-delà de 90 %, varier la tâche et au-delà de 95 %, retirer progressivement les indices. En l’absence de données, proposer une tâche de découverte. Conserver le droit de réessayer sans perte de ressources.

**Six axes du parcours.** Autonomie quotidienne (téléphone et démarches), liens sociaux (invitations et anecdotes), français oral courant (contractions et implicite), société française (institutions et préparation civique en situation), emploi (entretien et consignes), argumentation (nuancer et synthétiser).

**Cibles indicatives à terme.** 40 chapitres, 240 leçons, 2 000 à 3 000 mots et expressions, 250 histoires ou plus, 120 dialogues à embranchements et 80 missions réelles. Ajuster les volumes selon les résultats du pilote. Le nombre de leçons terminées ne suffit pas à établir un niveau B2.

**État initial.** Le site actuel propose 40 leçons, 200 entrées, des voix, des révisions et des sauvegardes locales. Le commit 10d8df3 traite les durées en chiffres et le son de célébration. Le jardin et la nouvelle pédagogie restent à développer. Ce plan formalise les décisions des rounds 1 à 6. Les choix techniques, l’équilibrage chiffré du prototype et l’ordre des travaux sont des propositions à tester.

## Premier jalon · une commande jouable

Chaque ligne peut servir de lot de travail. Les numéros sont internes au plan. Commencer par M01. Après chaque livraison, renseigner l’état, le commit et les contrôles effectués.

| Lot | Dépend de | Travail | Critère de sortie | État |
|---|---|---|---|---|
| M01 | — | Capturer le comportement actuel avec profil fictif, ancienne sauvegarde et session interrompue | Reprendre une leçon, accepter « 3ans », rejeter une durée fausse, vérifier son et XP uniques | Node et Chromium OK · 17ba359 |
| M02 | M01 | Introduire identifiants stables et migration versionnée | Deux migrations donnent le même résultat, export relisible, original récupérable | Conversion testée · 9fbd4f3 · intégration à faire |
| M03 | M01 | Produire la scène de référence du jardin, du panier et de la cuisine | Sur téléphone, reconnaître la culture mûre et trouver la leçon sans explication | [Essai interactif](jardin/index.html) · 0956d80 · à observer sur téléphone |
| M04 | M02 | Isoler les observations pédagogiques et adapter la leçon du marché | Distinguer premier essai, aide et modalité, accepter les variantes FR/JA prévues | Observations et adaptation · e281a77 · marché à compléter |
| M05 | M02 | Développer cultures, inventaire, recettes et récompenses | Huit recettes accessibles sans hasard, aucun solde négatif ni doublon après reprise | Validé dans le jardin · 946d479 |
| M06 | M03, M05 | Animer deux parcelles, la cuisine et le livre | Six cultures, douze ingrédients, huit recettes, gestes et alternatives tactiles fonctionnent | Deux parcelles et livre · 946d479 · huit préparations animées · 28d7088 |
| M07 | M04, M06 | Relier la leçon, Marcel et Louis au jardin et au bilan | Finir la première commande sans attente forcée, puis retrouver le souvenir après rechargement | Leçon · 2b4cfca et terrasse · 815ba7f · bilan à compléter |
| M08 | M07 | Finaliser cache, sons, mode silencieux et reprise sous /mimosa/ | Depuis un cache prêt, terminer en mode avion, revenir en ligne, préserver les anciennes leçons | Bruitages du jardin · 888f379 · cache et reprise à faire |
| M09 | M08 | Observer une première séance puis le retour à J+1 et le rappel à J+7 | Consigner les observations et décider de la suite avec Miho | À faire |

### Contrôles du 26 décembre

- M01 — `node tests/progression.mjs` vérifie la reprise sur un profil fictif, le refus de « 4ans », la correction « 3ans », la conservation du premier essai et le bilan unique. Exécution locale avec DOM et lecteur simulés, sans le dictionnaire des voix de la ligne 30. Le test navigateur `python3 tests/reprise.py` reste à exécuter sur le HTML complet avec Playwright et son Chromium installé. Vérifier aussi le rendu sonore sur téléphone.
- M02 — `node tests/storage.mjs` couvre les références, la double migration, la relecture JSON, le retour au format précédent, les quotas et un schéma inconnu. Le module reste isolé. Avant activation, adapter lecture, sauvegarde, export et import ensemble, prévenir de la perte de session à l’import et gérer les accès concurrents. Ne pas lancer upgrade isolément sur un profil réel.
- M03 — `node tests/jardin.mjs` vérifie les étapes avec un DOM simulé. La scène SVG originale de 400 × 314 unités (origine en haut à gauche, largeur fluide, environ 5 Ko) a été contrôlée dans Inkscape. L’essai montre une récolte déjà mûre pour tester sa lisibilité. La commande reste fictive, sans modification de la progression. Observer le premier geste sur téléphone et vérifier si Miho trouve la leçon et la cuisine. Le lien vers la leçon ouvre l’accueil existant.

### Jardin animé · 0956d80

La première commande propose une récolte, la découpe, le dressage et le service dans [l’essai public](https://pentchaff.github.io/mimosa/docs/jardin/). Les illustrations SVG sont originales. Le fond de 400 × 314 unités reste dans jardin.svg, les couches mobiles, Marcel, la planche et le plat sont intégrés au HTML. Les gestes ont des boutons équivalents. L’animation respecte la réduction des mouvements ou se coupe avec le bouton de vent.

Contrôles réussis avec Node et Chromium (320, 375, 390, 430, 768 et 1 050 px), y compris indice, toucher, clavier, contrôle des collisions entre blocs et service unique. Texte agrandi vérifié à 320, 390 et 960 px. Reste à observer sur téléphone réel. Cette démo sans sauvegarde couvre une des huit recettes. L’inventaire persistant, le livre et l’intégration à la leçon restent à faire.

**M06 · Réaction de Marcel · dcfe9ed.** Le basilic oscille plus lentement et sa chute est raccourcie. Au service, Marcel se penche sur le plat puis sourit et lève les pattes. « Revoir Marcel » relance uniquement la réaction. La pose finale reste visible en mode réduit. Tests du jardin réussis avec Node et Chromium sur les six largeurs ci-dessus, avec vérification du panier après relecture et contrôle visuel à 375 × 500 px.

**M08 · Sons du jardin · 888f379.** Cinq effets originaux créés avec Sound, recadrés et ajustés en mono à 24 kHz (100 Ko avec encodage). Chaque geste a une séquence synchronisée. Le haut-parleur mémorise un choix local distinct des animations et reprend le réglage de la leçon au premier lancement. Tests Chromium du signal des cinq étapes, de la coupure et du rechargement réussis. Écoute du montage effectuée. Reste à tester sur téléphone réel et à intégrer le jardin et sons.js au cache hors ligne.

### M08 · Compatibilité audio

**747a282** · Après un retour de silence sur Safari, le jardin crée un WAV en mémoire par geste et lance le lecteur natif directement au toucher. Le bouton « Tester le son » active les effets et joue le carillon immédiatement. Web Audio prend le relais sur rejet de lecture. Contrôles Chromium réussis pour les cinq WAV, la coupure, la préférence, le repli et le message en cas de double refus. L’écoute réelle sur Safari iOS reste à confirmer.

### M05 et M06 · Potager personnel · 946d479

Après le premier service, ouvrir le potager pour utiliser les six graines et les provisions. Le jardin se rouvre automatiquement après rechargement. Rejouer la commande guidée ne redonne pas le coffre. Les démos antérieures ne laissaient aucune trace, il faut donc servir Marcel une fois dans cette version. Le jeu libre garde séparément deux parcelles, douze ingrédients, les graines, les huit compteurs de recettes, une assiette en attente, les pièces et le pot turquoise. Les ressources restent locales au navigateur. Le tutoriel en cours et les questions ouvertes ne sont pas sauvegardés.

Une question FR/JA chez Louis donne une graine, une provision ou cinq minutes de pousse selon le bouton choisi. Le livre propose un choix de geste en français pour chaque recette. Le service du plat déclenche un commentaire de Marcel ou rapporte cinq pièces. Le pot coûte dix pièces. La liaison aux exercices du parcours quotidien est décrite en M07. Les gestes animés ont été ajoutés dans 28d7088.

Tests Node des huit recettes et de l’horloge, puis Chromium à 320, 375 et 1 120 px. Reprise après plantation et préparation, concurrence entre deux onglets sur la vente, décoration, révision, cadeau et rejeu contrôlés. À vérifier sur téléphone réel avec Miho.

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
| P3 | J6 · Après validation de plusieurs lots FR/JA | Proposer un examen blanc, vérifier la réutilisation du moteur avec un exemple Kotoba sans modifier cet autre dépôt |

Les horizons de progression du [jeu](jeu.md) décrivent le temps vécu par la joueuse. Les dates de livraison dépendront des tests.

## Journal de décision

| Date | Décision | Conséquence |
|---|---|---|
| 2026-12-26 | Équilibrage et extension du cursus en P1 | Tester le moteur sur les 40 leçons puis enrichir le parcours par lots. L’examen blanc reste en J6. |
| 2026-12-26 | Priorité à Miho, compétences transférables et collection utile | Mesurer l’usage du français et le plaisir de fabriquer |
| 2026-12-26 | Dialogues scénarisés et semi-libres avec mémoire | Prévoir des variantes locales et une sortie guidée |
| 2026-12-26 | Jardin et cuisine en 2D isométrique, première expérience soignée | Valider la scène et la première commande avant extension |
| 2026-12-26 | Progression sans sanction, jeu libre et économie sans achat réel | Préserver toutes les récoltes et garantir chaque découverte |


**M07 · Leçon et récompenses · 2b4cfca.** Après la première commande, ouvrir la leçon depuis le potager. Un premier essai enregistré donne un choix, même en cas d’erreur. Le compteur reste visible et les choix non utilisés se conservent. Au retour, choisir une graine, une provision ou cinq minutes de pousse. Le suivi commence au premier accès au potager mis à jour sur le même navigateur. Les tentatives déjà présentes servent de référence.

Node et Chromium ont vérifié le passage au bilan, le rechargement, le réessai, les trois récompenses et le refus de dépenser deux fois. Test intégré à 320 px avec les scripts des deux branches sans la banque de voix. Jardin vérifié de 320 à 1 050 px. À vérifier sur Safari réel. Un historique restauré plus court suspend le décompte jusqu’au retour au niveau précédent. Sans identifiant de séance, recommencer une séance abandonnée au même indice avant tout bilan ne récompense que les essais au-delà du nombre déjà atteint. Restent la séance du marché scénarisée, le souvenir au bilan et le cache hors ligne du jardin.

**M07 · La terrasse de Marcel · 815ba7f.** Après la commande guidée, huit épisodes racontent la réouverture du restaurant. Louis aide à obtenir les ingrédients manquants par une question FR/JA. La livraison donne cinq pièces et un souvenir daté avec la réaction de Marcel et une expression traduite. La commande suivante apparaît le lendemain local, sans expiration. Vendre ou offrir le plat laisse la commande ouverte. L’album reste accessible après le huitième épisode.

Tests Node des huit plats, des absences et du service unique. Parcours Chromium complet à 320 et 430 px avec rechargement après chaque livraison. Tests de régression du potager, des sons et de la scène guidée réussis. Restent la liaison au bilan de la leçon et le contrôle sur Safari réel.

**M06 · Huit préparations animées · 28d7088.** Une bonne réponse lance une scène SVG propre au plat. Le bouton « Revoir le geste » rejoue le mouvement et son mixage sans consommer de ressources. Le service est immédiat et le mode à mouvement réduit montre directement le plat. Les sons réutilisent les échantillons du jardin.

Contrôles Node et Chromium, huit livraisons avec relecture à 320 et 430 px, mode statique système et manuel, inspection visuelle des huit scènes, tests potager, jardin et sons. L’écoute des nouveaux mixages sur Safari reste à vérifier.


### P1 · Étape 1 · Correction écrite · 17ba359

Les 40 leçons proposent une expression libre et une dictée. Pour chaque modèle, au moins une variante relue est acceptée en expression libre. Les retours distinguent la phrase attendue, une reformulation, un détail à corriger et une notion à reprendre. Les formulations inconnues passent en comparaison guidée sans pénalité automatique et sans point de maîtrise. Le jardin conserve la récompense d’effort. Les variantes sont explicites, la couverture des formulations reste partielle.

Vérifications Node sur les 40 paires modèle et variante, les durées et les anciennes sauvegardes. Chromium à 320 px pour les deux modes, à 360 et 1280 px pour la reprise après erreur, les XP et le carillon. Intégration avec le potager testée. Voix, carillon et bruitages identiques à ceux de main avant modification. Même index complet publié sur gh-pages. Safari et appréciation par Miho restent à vérifier.

Étape 2 prévue à cette date · généraliser les observations à chaque notion et distinguer reconnaissance, écoute, écrit et expression orale. Les premiers et derniers retours écrits sont enregistrés avec le mode et l’aide dans history. Ils ne suffisent pas à conclure à une maîtrise.

### P1 · Étape 2 · Quatre compétences · e281a77

Dans les séances quotidiennes, chaque observation associe un mot ou une leçon à un format, une compétence et une date. Le premier essai, les aides et les corrections sont séparés. La dictée est guidée. La parole est autodéclarée et facultative. Aucun enregistrement. Une comparaison sans note reste hors du calcul. Mon bilan détaille les 60 dernières séances, sans attribuer de compétence aux anciens XP.

Réglage expérimental après cinq essais comparables, sur les douze derniers du format. En dessous de 65 %, proposer une consigne en japonais. Sous 80 %, guider. Au-dessus de 90 %, augmenter le défi. En écoute de mots, proposer deux à cinq choix. Le rappel peut ajouter un mot en écoute et réserver une des cinq places à l’écrit dès le lendemain. Les cartes historiques restent disponibles. Le score de séance et les récompenses ne valent pas validation de maîtrise.

Node et Chromium · profils fictifs à 20, 80 et 100 % en écoute, seuil intermédiaire, séparation des dimensions, réessai et rappel, autoévaluation facultative, écran 320 px, reprise 360 et 1 280 px, intégration potager et sauvegardes. Voix et sons inchangés. À observer sur Safari avec Miho.

Étape 3 prévue à cette date · varier les situations à J+3 et J+7 pour vérifier le réemploi sans modèle. Le cas du marché et la semaine adaptative complète restent à développer.

### P1 · Étape 3 · Changer de situation · ac125f3

Les 40 leçons ont chacune deux situations inédites avec une consigne japonaise. À partir de la première séance terminée et datée, le rappel à J+3 précède celui à J+7. Après une absence, les deux situations d’une même leçon restent espacées d’au moins un jour. La séance propose au maximum deux défis et permet de reporter au lendemain. Une séance en cours conserve son ordre.

Miho peut parler ou écrire avant de voir un exemple, puis signaler un réemploi autonome, avec indice ou à retravailler. Mon bilan et Révisions affichent ces déclarations séparément du score. Vérifier avec Miho si les consignes sont suffisamment précises et si le rythme lui convient.

Tests Node et Chromium sur profils fictifs · 80 situations, année bissextile, reports, absences, reprise, migration, bilan oral et écrit à 320 px, régressions de séance et de potager. Les sons intégrés sont inchangés. Safari sur iPhone reste à vérifier.

Étape 4 · tester quatre séances de découverte puis une aventure de synthèse le vendredi sur trois profils de difficulté.

### M07 et M08 · Navigation du jardin · 27 décembre 2026

Onglet Jardin, retour à la saisie, pause des chronos et cache v4 livrés dans f1555aa sur main et a4bde31 sur gh-pages. [Choix et alternatives](choix-navigation-jardin.md).

Contrôles Node et Chromium réussis. Le test de navigation vérifie les largeurs de 320 à 1 280 px et les deux sens du parcours hors ligne à 320 px. Le serveur de test simule les icônes et le manifeste lorsqu’ils sont absents du clone. Le test d’intégration a réussi seul après un dépassement de délai en parallèle. Safari sur iPhone et le mode avion sur appareil réel restent à vérifier.

### M07 · Navigation du jardin · #19

Les deux entrées demandent explicitement la leçon du jour ou sa reprise. Le formulaire reste en mémoire pendant la visite, jusqu’au rechargement. Contrôles sur profil fictif avec `tests/navigation.py` (hors ligne, accueil réordonné) et `tests/integration.py` (récompenses et bilan).

### Sauvegarde · Validation avant import · #18

Le bilan est contrôlé avant confirmation. Les anciens champs facultatifs peuvent manquer. Le potager valide le jardin des copies complètes. Vérifier avec `node tests/storage.mjs`, `node tests/potager.mjs` et `python3 tests/import.py` sur profils fictifs.

### Sauvegarde · Export hors ligne · #20

Un fichier JSON réunit le bilan, la séance en cours, le potager et son réglage sonore. Vérifier avec `python3 tests/import.py` sur profil fictif, à heure fixe, avec une écriture concurrente et un refus de stockage.

### Sauvegarde · Restauration et gains · #5, #21 et #22

Depuis les réglages, vérifier le sort du jardin et des séances avant confirmation. Le [journal de restauration](technique/README.md#ancienne-sauvegarde) permet de reprendre après interruption. Le premier nouvel essai rapporte immédiatement. Contrôles sur profils fictifs dans `tests/import.py`, `tests/potager.mjs`, `tests/onglets.py`, `tests/navigation.py` et `tests/integration.py`. Publication à confirmer.

**Complément #21 · Quota.** Après interruption, rétablir le son avant le profil pour libérer la place prise par un nouveau réglage. Le test `tests/potager.mjs` simule un quota atteint dès la création du journal. `tests/import.py` contrôle l’annulation après la première étape puis ferme et rouvre l’onglet hors ligne après import.
