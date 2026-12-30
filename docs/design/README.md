# Design · Revoir la réaction de Marcel

[Carte des tâches](../../CONTEXT.md) · [Règles de service et de récompense](../gameplay/README.md)

## Scène disponible

Dans [le jardin](../jardin/index.html), chercher `id="reaction"` et `stage===5`. Servir la première commande. Le plat disparaît, Marcel remercie le joueur et sourit. Depuis la racine, utiliser Playwright Python avec Chromium pour les contrôles suivants.

- **Tactile et clavier** — [`python3 tests/jardin.py`](../../tests/jardin.py) couvre six largeurs de 320 à 1 050 px. Vérifier les appuis et la validation avec Entrée, sans chevauchement, texte tronqué ni défilement horizontal. Après le service, toucher `#again` et vérifier que `#chefNod` repart et que le basilic reste à × 1.
- **Image fixe** — avec `prefers-reduced-motion: reduce` ou la pause manuelle, garder le sourire (`.happy` opaque) et masquer le bouton de rejeu. À 320 et 430 px, le test simule la préférence système et vérifie aussi que la commande de mouvement est masquée.
- **Cuisine** — [`python3 tests/terrasse.py`](../../tests/terrasse.py) contrôle le SVG de `kitchen` dans [atelier.js](../jardin/atelier.js). Avec les animations réduites, le plat terminé doit rester visible et `.watchCook` disparaître. Vérifier les styles dans [atelier.css](../jardin/atelier.css) et `mix` dans le jardin. Aligner scène et son `dish` sur le même indice de recette.

## Sons disponibles

Charger [sons.js](../jardin/sons.js) avant le script du jardin. Conserver le choix de silence dans `mimosa.jardin.son`. Avec [`python3 tests/sons.py`](../../tests/sons.py), vérifier les WAV natifs, le repli Web Audio si la lecture est refusée, puis le message de lecture bloquée si le repli échoue. Confirmer séparément à l’oreille sur téléphone le volume et la synchronisation.

Les ambiances saisonnières et les réglages séparés par famille sonore restent des objectifs de [direction artistique et sonore](../jeu.md#direction-artistique-et-sonore).
