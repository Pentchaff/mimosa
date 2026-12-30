# Mimosa · Carte des tâches

Choisir la ligne qui décrit le résultat attendu. Commencer par la référence du domaine principal, puis suivre les renvois utiles au changement. Pour les domaines sans guide spécialisé, consulter le [guide commun](AGENTS.md).

| Tâche | Domaine principal et point de départ | Contrôle et complément |
| --- | --- | --- |
| Accepter une variante de dictée | **Pédagogie** · [Correction écrite](AGENTS.md#correction-écrite-p1) | Vérifier le verdict dans [le parcours écrit](tests/ecriture.py) et le score dans [la progression](tests/progression.mjs). Si les essais changent, vérifier aussi [les récompenses](tests/potager.mjs) côté gameplay. |
| Vérifier une récolte après reprise | **Gameplay** · [Du premier essai à la commande](docs/gameplay/README.md) | Suivre le solde au bilan dans [le test d’intégration](tests/integration.py). Pour les anciens profils, consulter [les règles de stockage](docs/technique/README.md#ancienne-sauvegarde). |
| Revoir la réaction de Marcel | **Design** · [Scène, gestes et sons](docs/design/README.md) | Comparer la réaction animée et son rendu fixe dans [le test tactile](tests/jardin.py). Vérifier les effets sur les récompenses côté [gameplay](docs/gameplay/README.md). |
| Vérifier une ancienne sauvegarde | **Technique** · [Compatibilité des données](docs/technique/README.md#ancienne-sauvegarde) | Examiner [les tests de stockage](tests/storage.mjs), puis suivre [les contrôles QA](docs/qa/README.md#ancienne-sauvegarde) sur profil fictif et [tester la reprise](tests/reprise.py). |
| Tester les deux entrées du jardin | **QA** · [Navigation du jardin](docs/qa/README.md#deux-entrées-du-jardin) | Comparer [la navigation](tests/navigation.py) aux [choix d’interface](docs/choix-navigation-jardin.md), puis vérifier [l’intégration](tests/integration.py). |
| Retrouver le statut d’un retour | **Pilotage** · [Lots et priorités](docs/roadmap.md) | Recouper le lot avec [les décisions](docs/agents/domain.md) et [le ticket GitHub](docs/agents/issue-tracker.md). Rechercher la preuve du contrôle QA et vérifier séparément [la publication](docs/technique/README.md#publication). |

## Du jardin à la leçon

Partir du **gameplay** et suivre [les deux entrées et leurs contrôles QA](docs/gameplay/README.md#retour-à-la-leçon).
