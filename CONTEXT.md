# Mimosa · Carte des tâches

Choisir la ligne qui décrit le résultat attendu. Commencer par la référence du domaine principal, puis suivre les renvois utiles au changement. Les consignes restent dans le [guide commun](AGENTS.md) pendant la création des guides spécialisés.

| Tâche | Domaine principal et point de départ | Contrôle et complément |
| --- | --- | --- |
| Accepter une variante de dictée | **Pédagogie** · [Correction écrite](AGENTS.md#correction-écrite-p1) | Vérifier le verdict dans [le parcours écrit](tests/ecriture.py) et le score dans [la progression](tests/progression.mjs). Si les essais changent, vérifier aussi [les récompenses](tests/potager.mjs) côté gameplay. |
| Vérifier une récolte après reprise | **Gameplay** · [Synchronisation du potager](AGENTS.md#travaux-du-premier-jalon) | Vérifier avec [le scénario d’intégration](tests/integration.py) que la reprise puis le bilan ne doublent pas les gains. Pour les anciens profils, consulter [les règles de stockage](docs/technique/README.md#ancienne-sauvegarde) côté technique. |
| Revoir la réaction de Marcel | **Design** · [Scène et animations](docs/jardin/index.html) (chercher `id="reaction"`) | Observer la réaction sur mobile, puis avec les animations réduites. Vérifier aussi [les sons](tests/sons.py) et le déclenchement de la scène côté [gameplay](docs/jardin/atelier.js). |
| Vérifier une ancienne sauvegarde | **Technique** · [Compatibilité des données](docs/technique/README.md#ancienne-sauvegarde) | Examiner [les tests de stockage](tests/storage.mjs), puis suivre [les contrôles QA](docs/qa/README.md#ancienne-sauvegarde) sur profil fictif et [tester la reprise](tests/reprise.py). |
| Tester les deux entrées du jardin | **QA** · [Navigation du jardin](docs/qa/README.md#deux-entrées-du-jardin) | Comparer [la navigation](tests/navigation.py) aux [choix d’interface](docs/choix-navigation-jardin.md), puis vérifier [l’intégration](tests/integration.py). |
| Retrouver le statut d’un retour | **Pilotage** · [Lots et priorités](docs/roadmap.md) | Recouper le lot avec [les décisions](docs/agents/domain.md) et [le ticket GitHub](docs/agents/issue-tracker.md). Rechercher la preuve du contrôle QA et vérifier séparément [la publication](docs/technique/README.md#publication). |

## Du jardin à la leçon

Partir du **gameplay** et suivre [les deux parcours](docs/qa/README.md#deux-entrées-du-jardin). Depuis la leçon, ouvrir le jardin puis revenir à la saisie intacte, sans compter le temps passé au jardin. Depuis le jardin autonome, lancer la leçon puis toucher Jardin pour retrouver le potager.

En **QA**, suivre [les contrôles de navigation et d’intégration](docs/qa/README.md#deux-entrées-du-jardin).
