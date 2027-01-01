# Championnats F1 Academy et Formule E - enrichissement du 1er janvier 2027

Sources associées aux fiches et aux classements dans `data/season-2027.json`.

- F1 Academy : 7 pilotes annoncées pour 2027, 6 structures documentées en 2026 ; 4 saisons historiques de 2023 à 2026. La saison 2022 est explicitement inexistante.
- Formule E : 22 pilotes listés, 12 écuries ; 5 saisons terminées 2021/22 à 2025/26.
- Les classements sont ceux publiés par F1 Academy, la FIA et Formula E. Les effectifs historiques sont sourcés séparément.
- Les images sont des liens vers les ressources officielles, non intégrées au HTML. Les 13 liens Cloudinary F1 Academy ont été identifiés dans les pages officielles mais leur chargement n’a pas pu être vérifié ici. Le site affiche un repli et un lien de fiche en cas d’erreur. Les livrées F1 Academy sont des archives 2026.
- Les responsables de F1 Academy sont datés 2026 ; ceux non confirmés en 2027 ne sont pas présumés reconduits. Les responsables historiques non documentés sont affichés comme tels.
- Les archives ne constituent pas encore des fiches exhaustives individuelles de chaque ancienne écurie, pilote ou manager ; elles donnent les classements complets disponibles et les associations vérifiées.
- Les spécifications GEN4 sont les valeurs publiées par Formula E, la vitesse est projetée.

## Couverture des archives

| Championnat | Saison | Pilotes classés | Écuries classées | Managers documentés |
|---|---:|---:|---:|---:|
| F1 Academy | 2026 | 23 | 6 | 6 |
| F1 Academy | 2025 | 26 | 6 | 5 |
| F1 Academy | 2024 | 21 | 5 | 2 |
| F1 Academy | 2023 | 15 | 5 | 1 |
| Formule E | 2025/26 | 20 | 10 | 10 |
| Formule E | 2024/25 | 24 | 11 | 11 |
| Formule E | 2023/24 | 28 | 11 | 2 |
| Formule E | 2022/23 | 25 | 11 | 11 |
| Formule E | 2021/22 | 24 | 11 | 4 |

## Vérification

Syntaxe JS, JSON et test de rendu simulé des sept onglets de chaque championnat, cinq sélections annuelles et quatre sous-onglets, plus validation des positions et points : réussis. Le navigateur local et le serveur HTTP local n’ont pas pu être lancés à cause des permissions de cet environnement.
