# Rapports d'avancement

Les PDF sont générés à partir des fichiers Markdown de `sources/`, pour garder la même mise en page chaque semaine.

## Ajouter un rapport

1. Créer `sources/week-XX.md` en suivant ce modèle :

   ```markdown
   # Semaine XX

   ## Frontend (Prénom)
   - Ce qui a été fait

   ## Traçabilité de la méthode
   | Fonctionnalité | Membre | Méthode |
   | --- | --- | --- |
   | Page X | Prénom | Hybride, Outil (pour quoi faire) |

   ### Corrigé ou rejeté
   - **Prénom** : ce qui a été corrigé ou rejeté dans les propositions de l'IA
   ```

   Ces informations sont demandées par le sujet, avec **une ligne par fonctionnalité livrée** :
   - **Méthode** : `À la main`, `IA` (majoritairement générée ou assistée) ou `Hybride`, suivi des outils IA utilisés.
   - **Corrigé ou rejeté** : une ou deux phrases par personne concernée. Ne pas mettre la partie s'il n'y a rien à dire.

   Chacun remplit ses propres réponses. Les `À compléter` ressortent en orange dans le PDF et leur nombre s'affiche à la génération.

2. Générer le PDF :

   ```bash
   pip install reportlab
   python rapports/generate.py week-XX
   ```
