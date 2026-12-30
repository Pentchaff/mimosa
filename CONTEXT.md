# Mimosa · Carte des tâches

Choisir la ligne qui décrit le résultat attendu. Commencer par la référence du domaine principal, puis suivre les renvois utiles au changement. Les consignes restent dans le [guide commun](AGENTS.md) pendant la création des guides spécialisés.

| Tâche | Domaine principal et point de départ | Contrôle et complément |
| --- | --- | --- |
| Accepter une variante de dictée | **Pédagogie** · [Correction écrite](AGENTS.md#correction-écrite-p1) | Vérifier le verdict dans [le parcours écrit](tests/ecriture.py) et le score dans [la progression](tests/progression.mjs). Si les essais changent, vérifier aussi [les récompenses](tests/potager.mjs) côté gameplay. |
| Vérifier une récolte après reprise | **Gameplay** · [Synchronisation du potager](AGENTS.md#travaux-du-premier-jalon) | Vérifier avec [le scénario d’intégration](tests/integration.py) que la reprise puis le bilan ne doublent pas les gains. Pour les anciens profils, consulter [les règles de stockage](AGENTS.md#ajouter-une-fonctionnalité) côté technique. |
| Revoir la réaction de Marcel | **Design** · [Scène et animations](docs/jardin/index.html) (chercher `id="reaction"`) | Observer la réaction sur mobile, puis avec les animations réduites. Vérifier aussi [les sons](tests/sons.py) et le déclenchement de la scène côté [gameplay](docs/jardin/atelier.js). |
| Vérifier une ancienne sauvegarde | **Technique** · [Compatibilité des données](AGENTS.md#ajouter-une-fonctionnalité) | Examiner [les tests de stockage](tests/storage.mjs), puis suivre [les contrôles QA](AGENTS.md#corriger-et-vérifier) sur profil fictif et [tester la reprise](tests/reprise.py). |
| Tester les deux entrées du jardin | **QA** · [Navigation du jardin](AGENTS.md#navigation-du-jardin) | Comparer [la navigation](tests/navigation.py) aux [choix d’interface](docs/choix-navigation-jardin.md), puis vérifier [l’intégration](tests/integration.py). |
| Retrouver le statut d’un retour | **Pilotage** · [Lots et priorités](docs/roadmap.md) | Recouper le lot avec [les décisions](docs/agents/domain.md) et [le ticket GitHub](docs/agents/issue-tracker.md). Rechercher la preuve du contrôle QA et vérifier séparément [la publication](AGENTS.md#travaux-du-premier-jalon). |

## Du jardin à la leçon

Partir du **gameplay** et suivre [les deux parcours](AGENTS.md#navigation-du-jardin). Depuis la leçon, ouvrir le jardin puis revenir à la saisie intacte, sans compter le temps passé au jardin. Depuis le jardin autonome, lancer la leçon puis toucher Jardin pour retrouver le potager.

En **QA**, avec Playwright Python et Chromium, lancer depuis la racine `python3 tests/navigation.py` pour ces allers-retours hors ligne, puis `python3 tests/integration.py` pour la reprise et les gains au bilan.
