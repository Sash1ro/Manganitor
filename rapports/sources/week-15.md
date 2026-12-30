# Semaine 15

## Frontend (Anass)
- Ajout d'un catalogue des mangas que l'application reconnaît, avec une recherche.
- Ajout d'une page de statistiques à partir de l'historique.
- Export de l'image d'un tome.
- Affichage des 3 meilleurs résultats après un scan.
- Quand la ressemblance est sous 80 %, l'application demande si c'est le bon tome.
- Quand un manga n'est pas trouvé, on peut l'ajouter, et il est reconnu tout de suite sur l'appareil.

## Tests (Anass)
- Ajout de tests sur le serveur (pytest) et sur l'application (Jest).
- Les nouvelles pages ont été testées dans le navigateur, pas encore sur téléphone.

## Rapports (Anass)
- Même mise en page pour tous les rapports et ajout de la traçabilité de la méthode.

## Traçabilité de la méthode
| Fonctionnalité | Membre | Méthode |
| --- | --- | --- |
| Catalogue | Anass | Hybride, Claude Code |
| Statistiques | Anass | Hybride, Claude Code |
| Export de l'image d'un tome | Anass | Hybride, Claude Code |
| 3 meilleurs résultats | Anass | Hybride, Claude Code |
| Confirmation sous 80 % | Anass | Hybride, Claude Code |
| Ajout d'un manga inconnu | Anass | Hybride, Claude Code |
| Tests serveur et application | Anass | Hybride, Claude Code |
| Mise en page des rapports | Anass | Hybride, Claude Code |

### Corrigé ou rejeté
- **Anass** :
  - Catalogue : le bouton était mal placé sur l'accueil, il a été déplacé en haut de la page.
  - Confirmation : l'application affichait Fairy Tail pour un manga qu'elle ne connaît pas. J'ai ajouté une limite à 75 %, puis je l'ai montée à 80 %.
  - Ajout d'un manga : après l'ajout, l'application proposait encore Fairy Tail. Le tome est maintenant reconnu directement.
  - Rapports : refactor de la mise en page.
