# Rapports d'avancement

Les PDF sont générés à partir des fichiers Markdown de `sources/`, pour garder la même mise en page chaque semaine.

## Ajouter un rapport

1. Créer `sources/week-XX.md` en suivant ce modèle :

   ```markdown
   # Semaine XX

   ## Frontend (Prénom)
   - Ce qui a été fait

   ## Utilisation de l'IA
   ### Prénom
   - Outil utilisé, pour quoi faire, ce qui a été corrigé ou rejeté
   ```

2. Générer le PDF :

   ```bash
   pip install reportlab
   python rapports/generate.py week-XX
   ```
