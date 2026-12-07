---
publishDate: 2026-12-07T00:00:00Z
title: 'Distillation des modèles d’IA : pourquoi entraîner un petit modèle avec un grand ?'
excerpt: 'Comment un modèle élève apprend d’un modèle professeur, à quoi sert la distillation et quels contrôles prévoir avant de la déployer.'
category: IA
tags:
  - intelligence artificielle
  - modèles de langage
draft: false
image: ~/assets/images/distillation-modeles-google/couverture-distillation.png
imageAlt: 'Un modèle professeur transmet des exemples à un modèle élève plus petit, dont les réponses doivent être évaluées.'
author: Jonathan Cattelain
---

Une entreprise reçoit des factures aux formats variés. Un grand modèle de langage peut en extraire les montants, mais l’appeler pour chaque document a un coût. Une autre piste consiste à utiliser ses réponses pour entraîner un modèle plus petit, spécialisé dans cette tâche, puis à mesurer si ce dernier répond aux exigences du métier.

Cette technique porte un nom : la distillation des connaissances. Google l’utilise dans ses modèles et propose aussi des outils pour entraîner des modèles élèves. Regardons ce que cette méthode transmet, ce qu’elle coûte et comment juger le résultat.

<div class="tldr">

⚡ **TL;DR : l’article en 3 points**

- **Le principe** : un modèle élève apprend à partir des réponses ou des prédictions d’un modèle professeur.
- **L’intérêt** : un modèle adapté à une tâche peut demander moins de ressources à l’exécution. Le gain dépend du matériel et du volume traité.
- **La limite** : l’élève peut reprendre les erreurs du professeur. Il faut le comparer à des réponses de référence sur des données séparées de l’entraînement.

</div>

## Un modèle en entraîne un autre

Imaginez que vous souhaitiez extraire le nom du fournisseur, la date et le montant d’une facture. Vous présentez des documents à un modèle professeur et récupérez ses réponses structurées. Ces exemples servent ensuite à entraîner un modèle élève. Une fois l’entraînement terminé, vous évaluez l’élève sur d’autres factures dont les réponses ont été vérifiées.

![Le professeur génère des exemples pour entraîner un élève. Ses réponses sont comparées à des références sur des données séparées.](~/assets/images/distillation-modeles-google/01-parcours-distillation.png)

_du professeur à l’évaluation de l’élève_

Le modèle élève ne reçoit pas une copie des poids du professeur dans ce scénario. Il apprend à produire des sorties à partir des exemples fournis. Le professeur peut se tromper sur un total ou confondre deux dates : ces erreurs peuvent contaminer le jeu d’entraînement.

Dans la méthode décrite par [Hinton, Vinyals et Dean en 2015](https://arxiv.org/abs/1503.02531), l’élève apprend aussi à partir des probabilités attribuées par le professeur aux différentes réponses possibles. Ces probabilités fournissent plus d’information qu’une seule étiquette. Cette famille de techniques existait déjà sous d’autres formes : les auteurs citent des travaux antérieurs sur la compression de modèles.

Pour les modèles de langage, plusieurs signaux sont possibles : les probabilités des tokens, les réponses générées ou des traces de raisonnement. Leur disponibilité dépend du modèle et du service. La [documentation Google Cloud pour les modèles ouverts](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/tuning/open-model-tuning) décrit un flux où le professeur génère les réponses à partir de prompts, puis où ces réponses servent à ajuster l’élève.

![Trois signaux possibles du professeur : probabilités, réponses générées et traces de raisonnement. Leur disponibilité dépend du modèle et du service.](~/assets/images/distillation-modeles-google/02-signaux-distillation.png)

_les signaux utilisables pour entraîner un élève_

## Ce que la distillation peut apporter

Un modèle plus petit peut demander moins de mémoire et de calcul, ce qui facilite son hébergement et peut réduire le temps de réponse. Le résultat dépend aussi du matériel, du nombre de requêtes simultanées et de la longueur des réponses. Il faut mesurer le système complet avant de promettre une économie.

La méthode peut aussi aider à spécialiser un modèle sur une tâche répétitive. Un élève entraîné sur des demandes de support peut apprendre à les classer dans les catégories utiles à une équipe. Son niveau sur cette tâche ne dit toutefois rien de sa capacité à traiter toutes les autres demandes couvertes par le professeur.

Le fine-tuning et la distillation peuvent se combiner : l’un désigne l’ajustement d’un modèle, l’autre décrit l’apprentissage à partir d’un professeur. Google emploie d’ailleurs le terme « distillation fine-tuning » pour son offre de réglage des modèles ouverts.

## Google utilise la distillation dans Gemma et Gemini Nano

Pour [Gemma 2](https://storage.googleapis.com/deepmind-media/gemma/gemma-2-report.pdf), Google DeepMind explique avoir entraîné les modèles 2B et 9B avec les distributions de prédictions d’un grand modèle professeur. Le rapport distingue le modèle 27B, entraîné depuis zéro. Il ne faut donc pas supposer que tous les membres de la famille suivent le même procédé.

Dans son [rapport sur Gemini](https://storage.googleapis.com/deepmind-media/gemini/gemini_1_report.pdf), Google indique que la famille Gemini Nano utilise des avancées en distillation et en entraînement pour des usages sur appareil, dont le résumé et la compréhension de texte. Le rapport ne détaille pas pour autant chaque étape d’entraînement ni toutes les combinaisons professeur et élève.

Un autre exemple concerne l’audio. Google Research présente [FRILL](https://research.google/blog/frill-on-device-speech-representations-using-tensorflow-lite/), un modèle élève entraîné à reproduire les sorties d’un modèle plus grand pour produire des représentations de la parole sur appareil. Les chercheurs l’ont évalué sur plusieurs tâches et sur un téléphone Pixel. C’est un exemple de recherche documenté, sans supposer que chaque application audio de Google utilise ce modèle.

## Les services Google Cloud demandent des données et une évaluation

Google décrit deux offres distinctes. Pour le [réglage par distillation des modèles ouverts](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/tuning/open-model-tuning), le jeu d’entraînement peut contenir uniquement des prompts : le professeur produit les réponses. Si vous fournissez un jeu de validation, celui-ci doit contenir des réponses de référence. Les appels au professeur, le réglage et les services associés sont facturés selon les conditions applicables.

La page du [service de distillation Gemini](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/tuning/distillation?hl=fr) décrit une autre approche, qui utilise les réponses et des traces de raisonnement du professeur. Lors de la consultation, Google indiquait un accès anticipé réservé à l’expérimentation, avec Gemini 3.1 Pro comme professeur et Gemini 2.5 Flash comme élève. Google déconseille l’usage en production pendant cette phase. Vérifiez la documentation avant de lancer un projet : disponibilité et modèles pris en charge peuvent changer.

## Trois scénarios pour choisir une tâche

Ces exemples illustrent une démarche. Ils ne décrivent pas des déploiements ni des résultats mesurés.

**Factures.** Constituez un ensemble de documents représentatif : fournisseurs différents, avoirs, devises et factures difficiles à lire. Demandez au professeur d’extraire les champs, faites vérifier un échantillon et entraînez l’élève. Sur un jeu séparé, comparez chaque montant et chaque date à la référence. Une validation humaine reste nécessaire lorsque le montant conditionne un paiement.

**Demandes de support.** Le professeur attribue une catégorie à des tickets, puis l’élève apprend à faire de même. Mesurez les erreurs par catégorie, surtout pour les demandes urgentes ou rares. Un bon score global peut masquer une mauvaise détection des incidents prioritaires. Prévoyez une orientation vers un opérateur pour les cas incertains.

**Assistant local.** Un élève spécialisé pourrait reformuler des notes ou classer des documents sur un appareil compatible. Mesurez la mémoire, la vitesse, l’autonomie et la qualité sur le matériel cible. Pour les contraintes matérielles, les [mesures de modèles locaux sur une carte de 12 Go](/ia-locale-deployer-optimiser-12go/) donnent un point de comparaison. Une exécution locale peut limiter les transferts pendant l’utilisation ; elle ne garantit pas que les données utilisées pour créer le jeu d’entraînement sont restées locales.

## Le coût se calcule sur tout le cycle

Avant d’entraîner un élève, comparez au moins deux solutions : utiliser le professeur directement et utiliser l’élève après entraînement. Ajoutez le coût de préparation et de contrôle des données, les appels au professeur, l’entraînement, l’hébergement, la maintenance et les interventions humaines. Divisez ensuite ce coût par le nombre de tâches réellement traitées sur la période choisie.

![Coût du professeur : appels et contrôles. Coût de l’élève : données, professeur, entraînement, hébergement, contrôles et maintenance. Comparer les deux sur la même période et à qualité attendue égale.](~/assets/images/distillation-modeles-google/03-cout-complet.png)

_les coûts à comparer sur une même période_

Le volume compte. Un investissement initial peut être difficile à amortir sur une tâche peu fréquente. À l’inverse, une tâche stable et répétée offre davantage d’occasions de répartir ce coût. Les prix et les performances doivent venir de vos propres mesures.

## Les limites à vérifier avant de déployer

**Qualité.** Gardez un jeu de test indépendant, représentatif des cas courants et difficiles. Mesurez les erreurs importantes pour le métier, pas seulement la ressemblance avec les réponses du professeur. Un modèle qui imite une réponse fausse reste faux.

**Données.** Contrôlez les droits et la confidentialité des documents transmis au professeur, puis les conditions de conservation du service utilisé. Vérifiez aussi les règles applicables aux sorties et au modèle élève.

**Autorisations.** Google distingue les usages autorisés de ses services des tentatives d’extraction non autorisées de Gemini. Son [équipe de renseignement sur les menaces](https://cloud.google.com/blog/topics/threat-intelligence/distillation-experimentation-integration-ai-adversarial-use) décrit ces tentatives et indique qu’elles peuvent enfreindre ses conditions. Les [conditions Gemma](https://ai.google.dev/gemma/terms) définissent de leur côté les modèles dérivés. Lisez les conditions propres à chaque modèle et service.

**Portée.** Un élève adapté à une tâche peut échouer sur des demandes éloignées de ses exemples. La recherche de Google montre aussi que les distributions de prédictions du professeur et de l’élève peuvent rester différentes, même après distillation. [Does Knowledge Distillation Really Work?](https://research.google/pubs/does-knowledge-distillation-really-work/)

Pour choisir, commencez par une tâche dont vous pouvez vérifier les réponses. Mesurez le professeur et l’élève sur les mêmes cas, puis calculez le coût complet. La taille du modèle devient alors un critère parmi d’autres, à côté de la qualité et du temps de réponse.
