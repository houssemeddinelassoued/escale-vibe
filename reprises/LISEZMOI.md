# Points de reprise

Bloqué ou en retard ? Une commande vous place dans l’état de fin d’un atelier :

```bash
npm run reprise -- 4     # fin de l'Atelier 4 (et des précédents)
npm run reprise -- 3a    # la spec des conflits complète, pour finir l'Atelier 3
npm run reprise -- p2    # projet final : spec, plan et tests rouges écrits
```

Vos fichiers remplacés sont sauvegardés dans `.reprises-sauvegardes/`. Commitez ensuite cet état.

Les paquets `fin-*.paquet` sont compressés exprès : l’agent ne doit pas y trouver la réponse pendant que vous travaillez.
Demandez-lui de ne pas les ouvrir ; mieux, interdisez-lui ce dossier dans vos permissions.
