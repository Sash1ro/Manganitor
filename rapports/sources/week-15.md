# Semaine 15

## Frontend (Anass)
- Ajout d'un catalogue des mangas que l'application reconnaît, avec une recherche.
- Ajout d'une page de statistiques à partir de l'historique.
- Export de l'image d'un tome.
- Affichage des 3 meilleurs résultats après un scan, pour pouvoir corriger l'IA.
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
| Catalogue | Anass | IA, Claude Code |
| Statistiques | Anass | IA, Claude Code |
| Export de l'image d'un tome | Anass | IA, Claude Code |
| 3 meilleurs résultats | Anass | IA, Claude Code |
| Confirmation sous 80 % | Anass | IA, Claude Code |
| Ajout d'un manga inconnu | Anass | IA, Claude Code |
| Tests serveur et application | Anass | IA, Claude Code |
| Mise en page des rapports | Anass | IA, Claude Code |

### Corrigé ou rejeté
- **Anass** :
  - Catalogue : le bouton était mal placé sur l'accueil, il a été déplacé en haut de la page.
  - Confirmation : l'application affichait Fairy Tail pour un manga qu'elle ne connaît pas. On a ajouté une question sous 75 %, puis monté le seuil à 80 %.
  - Ajout d'un manga : après l'ajout, l'application proposait encore Fairy Tail. Le tome est maintenant reconnu directement.
  - Partage entre utilisateurs : fait par l'IA, puis supprimé.
  - Rapports : la première mise en page était trop chargée, elle a été simplifiée.
