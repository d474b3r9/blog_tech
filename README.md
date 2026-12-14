# DataStart

Blog statique basé sur [AstroWind](https://github.com/onwidget/astrowind) (Astro + Tailwind), déployé sur GitHub Pages.

## Circuit de publication

Jonathan prépare et relit les articles dans le dépôt privé `d474b3r9/blog_tech_private`, qui constitue la source de vérité. Les aperçus locaux servent à la relecture avant publication.

Les brouillons et autres contenus éditoriaux sont aussi conservés dans `C:\Users\ticta\Documents\John\10-Databrust\03-Contenus`.

Le workflow `.github/workflows/sync-public.yml` synchronise le contenu depuis `main` vers le dépôt public `d474b3r9/blog_tech`, après les contrôles qualité. Il copie les articles dont `draft` n’est pas `true` et dont la date et l’heure de publication sont arrivées, avec leurs images. Il exclut les brouillons, les articles futurs et les fichiers réservés au dépôt privé.

Cette synchronisation tourne lors d’un push sur `main`, toutes les dix minutes ou sur déclenchement manuel depuis `main`. GitHub Actions peut retarder ou omettre une exécution, et le déploiement prend aussi du temps : l’heure indique le début du créneau de publication, sans garantir une mise en ligne à la minute. Le push dans `blog_tech` déclenche ensuite `.github/workflows/deploy.yml`, qui déploie le site sur GitHub Pages à l’adresse <https://datastart.fr>. Le dépôt public relance aussi son déploiement toutes les quatre heures pour rattraper un échec. Après déploiement, le workflow vérifie les articles en ligne, leur canonical, les directives robots et leur présence dans le sitemap. Une erreur laisse le workflow en échec ; les notifications dépendent des réglages GitHub du compte.

Faire les modifications dans `blog_tech_private` pour que les synchronisations suivantes les conservent.

## Prérequis

- Node.js ≥ 22.22.3 (version de référence dans `.nvmrc`, `nvm use` si besoin)
- npm

## Lancer en local

```bash
npm install
npm run dev      # http://localhost:4321
```

Ouvrir ensuite <http://localhost:4321> dans le navigateur : le terminal affiche seulement l'URL, pas de fenêtre qui s'ouvre.

Autres commandes :

```bash
npm run build    # sortie dans dist/
npm run preview  # sert dist/ en local (après build)
npm run check    # astro check + eslint + prettier
npm run check:seo # après build : indexation, canonical, sitemap et articles publiés
npm run fix      # corrige eslint + prettier
```

## Dépannage

- `Another astro dev server is already running` : un serveur tourne déjà (voir l'URL et le PID affichés). Soit l'utiliser, soit `npx astro dev stop`, soit `npx astro dev --force` pour le remplacer.
- Erreur au démarrage ou modules manquants : `rm -rf node_modules && npm install`.
- Port 4321 occupé par autre chose : `npm run dev -- --port 4322`.

## Contenu

Articles: `src/data/post/*.md|mdx`. Config: `src/config.yaml` (`site.site` = `https://datastart.fr`), navigation: `src/navigation.ts`.
