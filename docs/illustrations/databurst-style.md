# Schémas DataBurst

Source visuelle vérifiée sur la page d’accueil `http://127.0.0.1:4173/` le 30 novembre 2026.

Pour chaque schéma d’article DataStart, partir du gabarit `src/assets/images/databurst-diagram-template.svg`, puis adapter sa composition au raisonnement de l’article. Ne pas réutiliser les anciennes couleurs bleu roi et ambre.

## Langage visuel

- Fond de page : `#080F1E` ; panneau : `#0B1220` ; cartes : `#0D1728`.
- Texte principal : `#F2F5FA` ; texte secondaire : `#A7B3C7`.
- Accent turquoise : `#23E6C8` ; accent clair : `#83F5E4`.
- Bordures : `#25344A` ; bordures fortes : `#40536D`.
- Typographie : Manrope pour les titres et libellés, monospace pour les repères courts.
- Panneau cadré avec coins discrets, grille de fond très légère, filet supérieur et repère monospace.
- Utiliser le turquoise pour l’étape active, une décision ou un chemin validé. Garder les autres éléments sobres.
- Éviter dégradés, ombres lourdes, métaphores génériques, icônes décoratives, accents ambre et cartes uniformes sans hiérarchie.

## Construction

- SVG autonome, fond `#080F1E`, marges d’au moins 40 px. Choisir le viewBox selon le contenu : paysage pour une comparaison simple, portrait pour un parcours détaillé.
- Inclure `title`, `desc`, `role="img"` et `aria-labelledby`.
- Construire d’abord le parcours ou les relations utiles au lecteur, puis appliquer les composants visuels.
- Limiter les textes par bloc ; préférer une relation claire à une accumulation de petites cartes.
- Vérifier le SVG rendu à la largeur d’article et sur une vue étroite avant livraison. À 360 px CSS, les libellés doivent rester lisibles ; réorganiser en portrait si le paysage les écrase.
- Pour un article avec plusieurs illustrations, leur donner la même grille, les mêmes couleurs et les mêmes règles de titrage.

## Mise à jour du gabarit

Le fichier `src/assets/images/databurst-diagram-template.svg` fournit le panneau, le motif de grille, le titre et les styles typographiques. Remplacer les textes `{{...}}`, puis remplacer le bloc de contenu marqué `DIAGRAM CONTENT` par les formes et relations nécessaires. Garder les styles partagés.
