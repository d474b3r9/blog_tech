---
title: 'J’ai arrêté l’agent pendant son plan. La skill existait déjà.'
excerpt: 'L’agent s’apprêtait à recréer un connecteur alors qu’une skill expliquait comment ajouter une datasource. J’ai interrompu le plan pour comprendre pourquoi il ne l’avait pas trouvée.'
publishDate: 2026-12-01T00:00:00Z
draft: false
image: ~/assets/images/agent-plan-skill-datasource/agent-plan-skill-cover-v2.png
imageAlt: 'Le plan propose de refaire un connecteur. La revue interrompt ce choix et dirige vers la skill déjà présente dans le dépôt.'
category: IA
tags:
  - agents
  - context-engineering
  - retour-experience
author: Jonathan Cattelain
---

<div class="tldr">

⚡ **TL;DR : l’article en 3 points**

- **Le signal :** Le plan prévoyait de refaire un connecteur alors qu’une skill décrivait déjà l’ajout d’une datasource.
- **L’enquête :** J’ai arrêté l’agent avant le code et lui ai demandé pourquoi il n’avait pas utilisé la skill. Il avait mal interprété sa description dans `AGENTS.md`.
- **La correction :** L’agent a modifié `AGENTS.md`. J’ai vérifié le changement et je n’ai plus rencontré le problème depuis.

</div>

Je relis le plan de l’agent avant qu’il écrive du code. Il prévoit de refaire un connecteur. Pourtant, le dépôt contient déjà une skill pour ajouter une datasource.

Je l’arrête là. Je lui demande pourquoi il ne compte pas utiliser cette skill.

L’agent s’excuse : il aurait dû la déclencher. Je lui demande alors d’enquêter et de m’expliquer pourquoi il ne l’a pas fait. Sa réponse pointe vers une ligne d’`AGENTS.md` : il l’avait mal interprétée. Je lui demande de la corriger, puis je vérifie sa correction. Depuis, je n’ai plus rencontré le problème.

Dans [mon article sur les « MD engineers »](/des-yaml-engineers-aux-md-engineers/), j’évoquais ce connecteur et la revue du plan. Je reviens ici sur la suite : pourquoi l’agent avait ignoré la skill et ce que j’ai corrigé dans le dépôt.

## La revue du plan m’a permis d’intervenir avant le code

Le plan annonçait une nouvelle implémentation du connecteur. Je savais qu’une procédure existait déjà dans une skill consacrée à l’ajout de datasource. L’écart était assez clair pour interrompre le travail avant le code.

Cette revue m’a coûté une question et une vérification. Sans elle, j’aurais dû examiner une implémentation de plus, puis comparer ce code à la procédure existante. Je ne peux pas chiffrer le temps ainsi évité : l’agent n’a pas commencé à coder.

La procédure existait. L’agent n’avait pas relié la tâche à la ligne d’`AGENTS.md` qui décrivait la skill.

## L’agent a d’abord reconnu l’écart, puis cherché sa cause

Sa première réponse était simple : il aurait dû utiliser la skill. Je lui ai demandé d’examiner son choix et de m’expliquer pourquoi il ne l’avait pas déclenchée.

L’agent m’a répondu qu’il avait mal interprété la ligne qui la décrivait dans `AGENTS.md`. Je n’avais pas besoin d’ajouter une deuxième procédure d’ajout de datasource. Je devais modifier la description censée orienter l’agent vers celle qui existait déjà.

Je lui ai demandé de corriger cette ligne, puis j’ai relu sa modification. L’agent pouvait proposer le changement, mais je devais confirmer que le texte disait bien ce que nous voulions : dans le cas d’une nouvelle datasource, consulter la skill correspondante.

![Quatre étapes verticales : le plan propose de refaire le connecteur, je m’arrête avant le code, l’agent trouve la description mal interprétée dans AGENTS.md et je relis sa correction.](../../assets/images/agent-plan-skill-datasource/01-etapes-revue.svg)

Le moment de la revue a changé la suite : l’agent a cherché pourquoi la consigne ne l’avait pas orienté vers la skill avant de commencer à coder.

## Une explication de l’agent reste une hypothèse

Le bon sens m’a donné le premier réflexe : arrêter le travail, regarder ce que l’agent allait faire et lui demander pourquoi. Mais sa réponse ne suffit pas à établir la cause. Dans Claude Code, la commande `/memory` liste les fichiers de consignes et permet d’ouvrir les fichiers de mémoire automatique. Je peux ainsi vérifier les règles persistantes disponibles. La commande `/context all` indique quels fichiers de mémoire ont été chargés dans la session. Ces commandes montrent le contexte écrit, pas le raisonnement interne de Claude. Anthropic rappelle que le récit d’un modèle sur ses propres motifs n’est pas, à lui seul, une preuve fiable. [La documentation de Claude Code décrit ces commandes et leurs limites](https://code.claude.com/docs/en/memory).

Pour analyser l’écart, je peux repartir de la trace : le plan, les consignes disponibles à ce moment-là, la description de la skill et les réponses des outils. Je formule ensuite plusieurs explications possibles. La skill était-elle accessible ? Sa description correspondait-elle clairement à la tâche ? Une autre consigne orientait-elle l’agent ailleurs ? Je vérifie chaque piste dans les fichiers et les journaux, au lieu de prendre l’explication de l’agent pour un constat.

Si je veux savoir si le problème revient, je rejoue la même tâche dans des conditions comparables. Je ne change qu’un élément à la fois, par exemple la description de la skill, puis je répète l’essai : les modèles peuvent répondre différemment à la même demande. Anthropic décrit cette démarche comme le passage d’un cas observé à une évaluation comportementale qui mesure la fréquence du comportement dans plusieurs situations. [Son équipe recommande aussi de rejouer des transcriptions modifiées pour tester les causes possibles](https://www.anthropic.com/research/investigating-unintended-model-actions) ; [ses travaux sur les audits comportementaux](https://alignment.anthropic.com/2025/automated-auditing/) détaillent la répétition des essais et la comparaison entre contextes.

Dans mon cas, je n’ai pas mené cette évaluation : j’ai corrigé la description et je n’ai pas revu l’écart depuis. Je peux décrire ce que j’ai observé, pas conclure que cette ligne était l’unique cause ni mesurer la fréquence du problème.

## Une skill disponible ne suffit pas à orienter le travail

J’avais déjà écrit la skill d’ajout de datasource. Pourtant, sa présence ne garantissait pas que l’agent la choisirait. Dans ce cas, la ligne censée la rendre pertinente n’a pas produit l’effet attendu.

Cet incident ne permet pas de conclure que les skills sont difficiles à déclencher en général. Dans ce dépôt, l’agent a mal interprété la ligne qui présentait la skill. Depuis la correction, je n’ai pas revu le même écart dans mon usage.

Cette différence compte quand on écrit des consignes. Ajouter un lien aide si l’agent ne sait pas où chercher. Ici, la procédure existait déjà ; sa description devait aider l’agent à reconnaître quand l’utiliser. C’est cette indication que j’ai corrigée.

## Le plan m’a donné le bon moment pour intervenir

J’aurais pu relire le code après sa génération et constater qu’il recréait le connecteur. Le plan m’a permis de voir ce choix avant que l’agent le mette en œuvre.

Je garde cette revue pour les décisions qui changent le périmètre du travail : réutiliser un composant, appeler une skill existante ou modifier un contrat. Le plan rend ces choix visibles assez tôt pour que je puisse les discuter.

Quand je repère un écart, je demande à l’agent de retrouver la règle et d’expliquer son choix. Je vérifie ensuite les fichiers concernés. Cette enquête m’aide à situer le problème dans le plan, la documentation ou la règle elle-même.

## La correction a tenu dans une ligne, la vérification dans une revue

Après mon enquête, l’agent a modifié `AGENTS.md`. J’ai contrôlé le changement, puis repris le travail. Depuis, je n’ai pas rencontré le même problème.

Je ne dispose pas d’un décompte des tâches passées par cette consigne ni d’une comparaison avec d’autres formulations. Je ne peux donc pas mesurer son taux de réussite ni attribuer l’absence de récidive à une seule modification. Je peux rapporter le résultat dans mon usage, avec cette limite.

Le plan a rendu le choix visible. Ma question a lancé l’enquête et la revue a confirmé la nouvelle consigne. Ajouter une règle de plus aurait pu épaissir `AGENTS.md` sans corriger la mauvaise interprétation.

## Ce que je retiens de cet incident

Quand un agent ignore une skill existante, je regarde d’abord le moment où il aurait dû la choisir. Je garde sa réponse comme une piste, puis je vérifie le contexte et les consignes. Pour savoir si l’écart revient, il faut répéter la tâche en ne faisant varier qu’un facteur à la fois.

Relisez les plans avant de lancer les changements proposés. Si une ressource existe déjà, demandez à l’agent pourquoi il ne l’a pas consultée. Vérifiez la correction dans le dépôt, puis observez si le même écart revient.

Les modèles deviennent plus performants, et ce type d’écart se fait rare. Il peut encore arriver : une skill disponible ne garantit pas que l’agent la choisira au bon moment. La skill était là. Une ligne devait encore lui donner sa place dans le travail.
