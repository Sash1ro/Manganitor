# Rapports d'avancement

Les PDF sont générés à partir des fichiers Markdown de `sources/`, pour garder la même mise en page chaque semaine.

## Ajouter un rapport

1. Créer `sources/week-XX.md` en suivant ce modèle :

   ```markdown
   # Semaine XX

   ## Frontend (Prénom)
   - Ce qui a été fait

   ## Traçabilité de la méthode
   | Fonctionnalité | Membre | Mode | Outils IA | Corrigé ou rejeté |
   | --- | --- | --- | --- | --- |
   | Page X | Prénom | Hybride | Outil (pour quoi faire) | Ce qui a été corrigé ou rejeté |
   ```

   Le tableau est demandé par le sujet, avec **une ligne par fonctionnalité livrée** :
   - **Mode** : `À la main`, `IA` (majoritairement générée ou assistée) ou `Hybride`.
   - **Outils IA** : `Aucun` si rien n'a été utilisé.
   - **Corrigé ou rejeté** : ce qui n'allait pas dans les propositions de l'IA, `Rien` ou `Sans objet`.

   Chacun remplit ses propres lignes. Les cases `À compléter` ressortent en orange dans le PDF et leur nombre s'affiche à la génération.

2. Générer le PDF :

   ```bash
   pip install reportlab
   python rapports/generate.py week-XX
   ```
