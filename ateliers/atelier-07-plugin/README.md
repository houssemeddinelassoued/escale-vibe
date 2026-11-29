# Atelier 7 · Installer un outil, mesurer, décider

**Individuel · 30 min** · Module 8

**Objectif.** Choisir un projet open source compatible avec votre outil, l’installer **après l’avoir lu**, et mesurer son effet sur **la même tâche**, avant et après.

**Livrables.** La fiche de lecture et la mesure A / B dans `JOURNAL.md` · une décision : garder ou désinstaller.

## Choisir (selon votre outil, README à l’appui)

| Projet | Ce qu’il change | À mesurer |
|---|---|---|
| ccusage | lit les journaux locaux : tokens et coût | c’est l’instrument de mesure (lecture seule) |
| context-mode | exécute en bac à sable, n’injecte que le résultat | contexte occupé après la tâche |
| Headroom | compresse les sorties volumineuses | tokens consommés |
| Superpowers | skills de méthode (débogage systématique…) | qualité de la démarche, tours |

Le formateur colle dans le Chat la liste vérifiée la veille pour chaque outil. Pas d’installation globale sur un poste client sans accord.

## Étapes

| Temps | Étape |
|---|---|
| 0–8 min | **Lire.** Remplissez la fiche ci-dessous, avec l’agent **en lecture seule** : *« liste tout ce que ce projet exécute, lit et envoie sur le réseau »*. Vérifiez vous-même. |
| 8–18 min | **Mesurer A.** `npm run tache:mesure`, puis session neuve : *« trouve pourquoi ce test échoue »*. Notez tokens, tours, temps, cause trouvée. |
| 18–25 min | **Installer, mesurer B.** Version épinglée. `npm run tache:mesure -- --reset`, session neuve, même demande. |
| 25–30 min | **Décider.** On garde, ou on désinstalle proprement. |

## Fiche de lecture (7 points)

1. Qui maintient ? Dernier commit, issues traitées, licence.
2. Les hooks : quels scripts, sur quels événements ?
3. Les serveurs MCP : quel réseau, quels fichiers, quels jetons ?
4. Les scripts d’installation : que lancent-ils ?
5. Une version épinglée, pas la branche principale.
6. Essai dans ce dépôt de formation, pas sur du code client.
7. Désinstallation : où a-t-il écrit ?

## Critères

- Fiche de lecture remplie **avant** l’installation.
- Mesure avant / après sur la même tâche.
- Décision argumentée ; outil retiré s’il n’apporte rien.
