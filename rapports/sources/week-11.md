# Semaine 11

## Backend (Nino)
- Réentraînement de YOLOv11s en classe unique (`single_cls=True`) sur le dépôt dédié afin d'affiner le cadrage des mangas tout en conservant la reconnaissance des 404 tomes via DINOv2.

## Frontend (Nino)
- Intégration du nouveau modèle `yolo.onnx` avec adaptation de la sortie du tenseur de 408 à 5 canaux et correction de l'affichage par défaut de la couverture détectée sur l'interface.

## Frontend (Mattéo)
- Optimisation des boxes et de la taille de l'image traitée par l'IA.
- Possibilité de zoomer sur les images.
- Résolution de bugs

## Traçabilité de la méthode
| Fonctionnalité | Membre | Méthode |
| --- | --- | --- |
| Réentraînement de YOLO en classe unique | Nino | Hybride (outil : À compléter) |
| Intégration du nouveau modèle dans l'application | Nino | Hybride, Gemini (origine du décalage d'affichage) |
| Optimisation des boxes et de la taille d'image | Mattéo | Hybride, Gemini (problèmes d'optimisation) |
| Zoom sur les images | Mattéo | Hybride (outil : À compléter) |
| Résolution de bugs | Mattéo | Hybride (outil : À compléter) |

### Corrigé ou rejeté
- **Nino** : À compléter
- **Mattéo** : À compléter

## Précisions sur l'utilisation de l'IA
### Nino
- Recours à un assistant IA (gémini hygrogen) pour trouver l'origine du décalage d'affichage côté frontend entre les dimensions du modèle ONNX et le décodage des coordonnées TypeScript.

### Mattéo
- Recours à Gemini pour certains problèmes d'optimisation pour notre IA locale
