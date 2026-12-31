# F1 CONSTANT - V59

Le site utilise désormais data/season-2027.json pour les trois championnats actuels. Les données 2026, archives, jeu et sauvegardes restent indépendants ; ne jamais remplacer assets/site.js par une ancienne copie locale, car GitHub Actions y publie les résultats historiques récents.

Données initiales : 31/12/2026. F1 : calendrier de 24 GP avec 10 Sprints, 22 titulaires, 11 écuries, directions annoncées ; horaires locaux. Turquie : homologation FIA à confirmer. F1 Academy : sept manches, grille partielle ; Formule E : 21 courses en 13 événements (calendrier révisé en novembre). Les nouveaux circuits ne disposent pas encore de plans 2027 vérifiés ; les liens des circuits connus ouvrent les plans 2026 et l'indiquent.

## Maintenance
Modifier exclusivement data/season-2027.json pour les annonces, calendrier, composition de grille, managers et classements 2027. Conserver les identifiants stables, la structure JSON et les clés sources. Ajouter une source HTTPS officielle identifiée pour toute nouvelle information. Ne pas supprimer une annonce confirmée en cas d'indisponibilité temporaire ; les rumeurs ne constituent pas une confirmation. Mettre à jour verified uniquement après vérification. Pour standings.drivers et standings.teams, utiliser des objets {position, name, points}, asOf ISO et source (clé de sources) après publication des résultats ; conserver les tableaux vides tant qu'il n'y a pas de classement vérifié. Le front relit le JSON à l'ouverture et toutes les 15 minutes en gardant la dernière copie valablement chargée. Les automatismes F1DB et actualités existants sont inchangés.

## Contrôles
Script JavaScript compilé par JavaScriptCore ; tests du rendu avec DOM minimal et données JSON (accueil, 24 événements et 10 Sprints, 22 pilotes, managers, 7 manches Academy, 13 événements Formula E). Vérification des identifiants HTML et des cibles de navigation. Aucun test sur un téléphone physique.
