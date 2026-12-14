---
publishDate: 2026-12-14T10:00:00Z
title: 'Uber, Spotify, RTK : que gagne-t-on à optimiser le contexte des agents IA ?'
excerpt: 'Des skills évalués chez Uber aux lectures déléguées par Spotify et aux sorties filtrées par RTK : trois approches, trois mesures et des limites à connaître.'
image: ~/assets/images/evaluer-optimiser-agents-uber-spotify-rtk/contexte-agents-nuit.png
imageAlt: 'Des flux de données traversent un filtre avant de rejoindre un agent, tandis qu’un élément est écarté.'
category: IA
tags: [agents, context-engineering, evaluation, outils]
author: Jonathan Cattelain
draft: false
---

Une équipe demande à son agent de relire une pull request. Pour formuler ses remarques, il consulte les fichiers modifiés, cherche les conventions du projet et exécute des commandes. Chaque lecture et chaque résultat alimentent son contexte. À la fin, l’équipe doit encore vérifier que les remarques sont utiles et que la facture correspond au service rendu.

Uber, Spotify et les créateurs de RTK abordent ce travail sous trois angles. Les premiers évaluent les workflows de leurs agents, Spotify délègue certaines lectures à un modèle moins coûteux et RTK filtre les sorties de commandes. Leurs chiffres attirent l’attention. Ils ne mesurent pourtant pas tous la même chose.

<div class="tldr">

⚡ **TL;DR : l'article en 3 points**

- **Uber évalue ses skills** : l’entreprise compare les résultats avec et sans instructions, puis utilise les erreurs et les retours humains pour les améliorer.
- **Spotify et RTK réduisent le contexte** : Shunt délègue des lectures et des générations ; RTK compresse des sorties de commandes. Leur effet sur le coût total dépend de la tâche.
- **La qualité reste à mesurer** : une review moins chère qui manque un bug peut coûter plus cher à l’équipe. Les tests doivent compter les défauts trouvés et les faux positifs.

</div>

![Trois façons d’agir sur le travail d’un agent : Uber évalue le workflow et ses résultats, Shunt délègue la lecture de fichiers et renvoie une réponse, RTK filtre les sorties des commandes.](~/assets/images/evaluer-optimiser-agents-uber-spotify-rtk/01-trois-approches.png)

_trois points d’intervention autour d’un agent_

## Un skill mérite les mêmes questions qu’une modification de code

Dans [notre parcours de la demande Jira à la pull request](/de-jira-a-la-pull-request-mes-agents-ia-au-travail/), les agents s’appuient sur des skills pour retrouver la documentation, préparer un plan et proposer du code. Un skill rassemble des instructions et, selon les besoins, des scripts ou des références pour accomplir une tâche.

Au départ, l’équipe sait pourquoi elle l’a écrit. Quelques mois plus tard, le modèle change, une commande évolue et un collègue ajoute une exception. La question devient : ce skill aide-t-il encore l’agent à produire le résultat attendu ?

Uber a dû traiter cette question à grande échelle. Dans un [article publié en novembre 2026](https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/), l’entreprise indique être passée d’un skill partagé à plus de 5 000 en un an, avec plus d’un million d’invocations sur un mois. Une centaine de skills sont disponibles par défaut, d’autres appartiennent aux équipes qui les maintiennent.

Uber utilise une CLI interne, AIFX, pour distribuer cette configuration entre plusieurs agents, dont Claude Code et Codex. L’entreprise conserve ses skills dans un dépôt Git, avec des propriétaires et des règles de revue. Elle décrit aussi Skill Workshop, un plugin et une application qui accompagnent les auteurs dans la création et l’évaluation.

Le point de départ est une spec : l’objectif du skill, les sorties attendues, les actions requises ou interdites, ainsi que les agents et modèles visés. Skill Workshop produit le `SKILL.md` et des prompts de test à partir de cette spec. L’équipe garde ainsi une description du besoin quand elle modifie les instructions.

Je n’ai trouvé ni dépôt public ni procédure d’installation pour Skill Workshop, AIFX ou `log-papercut`. Uber partage sa méthode et ses résultats, mais je ne peux pas lancer sa plateforme telle quelle sur mon poste. Le [Skill Creator d’Anthropic](https://github.com/anthropics/skills/tree/main/skills/skill-creator) fournit une piste ouverte pour créer un skill, le tester et comparer ses résultats à une référence. Il ne reproduit pas l’ensemble de la plateforme Uber.

## Retirer des instructions fait partie du test

Uber rejoue des demandes réelles avec un skill, sans lui ou avec une partie de ses instructions. Un juge compare ensuite les réponses sans connaître leur origine. L’équipe peut ainsi repérer un skill qui ajoute du contexte sans améliorer le résultat, ou retirer une consigne devenue inutile avec un nouveau modèle.

Sur un skill chargé d’interroger le data warehouse, Uber rapporte que la réponse avec skill gagne **87 % des comparaisons**. Sans ce skill, les sessions font 13 % d’appels d’outils en plus, rencontrent six fois plus d’erreurs d’outils et prennent 31 % de temps en plus. Ce 87 % décrit la préférence du juge dans ces comparaisons, pas un taux de réponses correctes sur toutes les requêtes. [Méthode et résultats d’Uber](https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/)

Uber recommande de combiner des cas de référence avec entrée et sortie attendues, des demandes réelles évaluées sur le parcours de l’agent et des cas relus par l’auteur du skill. Le parcours permet de voir si l’agent appelle les outils attendus. Il faut aussi examiner sa réponse : un agent peut suivre les étapes prévues et produire une conclusion fausse.

Ce test prolonge la question que je posais pour [les consignes du fichier AGENTS.md](/votre-fichier-agents-md-aide-t-il-vos-agents/) : quelle différence observe-t-on sur les tâches de notre dépôt quand on retire une instruction ? Garder le même ticket, le même modèle et une conversation neuve aide à isoler ce changement. Répéter les essais aide à voir si le résultat tient d’un passage à l’autre.

## Les agents signalent leurs erreurs, les équipes décident des corrections

Uber met un skill nommé `log-papercut` à disposition des agents. Lorsqu’un agent rencontre une commande cassée, une documentation erronée ou un résultat inattendu, il peut consigner la difficulté et son contexte. Un responsable peut ensuite examiner le signalement, rechercher la cause et préparer une correction.

L’un des bugs concerne un skill de pull request. Il enregistrait le message de commit dans un fichier temporaire partagé. Deux sessions menées en parallèle pouvaient modifier les PR l’une de l’autre. Dans un autre cas, une instruction demandait des secondes alors que l’API attendait des millisecondes.

Uber indique avoir reçu des milliers de signalements en trois mois et corrigé des centaines de problèmes. L’entreprise décrit une boucle de tri, de diagnostic, de correction, d’eval et d’approbation humaine. Les commentaires et les PR bloquées peuvent aussi servir à enrichir les jeux d’évaluation. [Source : Uber Engineering](https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/)

Un signalement d’agent reste une piste. Il peut décrire un symptôme sans trouver la cause, ou proposer un correctif qui déplace le problème. La trace aide l’équipe à reproduire le cas ; les tests et la revue servent ensuite à décider quoi changer.

## Un résultat plus court peut coûter moins cher, selon la tâche

Uber utilise aussi des scripts pour certaines opérations répétitives. Dans la configuration décrite, les définitions de plus de 100 outils MCP occupaient entre 50 000 et 70 000 tokens avant même la demande. Les scripts de Code Mode appellent les outils via une passerelle et enregistrent les résultats dans des fichiers. L’agent lit ensuite ce dont il a besoin.

Pour une requête de 50 lignes, Uber estime le volume à 1,4 million de tokens avec le serveur d’outils installé, contre 900 dans sa configuration Code Mode. L’article précise que ce sont des estimations pour cet exemple. D’autres clients MCP peuvent découvrir ou charger leurs outils autrement : ces chiffres ne décrivent pas chaque installation. [Source : Uber Engineering](https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/)

L’entreprise a aussi confié un skill de tracing à un sous-agent sur un modèle moins coûteux. Le résultat volumineux reste dans le contexte du sous-agent, qui renvoie une synthèse. Le coût par invocation a baissé de 46 % dans cette comparaison avant/après. Sur un skill de déploiement, Uber n’a observé aucune baisse la première semaine.

De notre côté, nous avons testé une délégation comparable sur notre benchmark de review. Dans notre essai, la configuration avec délégation coûtait plus cher et obtenait de moins bons résultats qu’Opus seul. Je n’ai pas ici les chiffres ni le protocole détaillé pour comparer les deux études : je garde ce constat à son périmètre. Une recherche de trace et une review de code ne demandent pas forcément les mêmes capacités au modèle chargé de résumer.

## Spotify délègue la lecture, puis Claude travaille avec la réponse

Spotify s’attaque à un cas précis : demander à Claude Code de lire un gros fichier pour répondre à une question. Son plugin [Shunt](https://github.com/spotify/portal-ai-plugins/tree/main/plugins/shunt) s’appuie sur Portal et AiKA. Un hook bloque certaines lectures complètes au-delà de 350 lignes par défaut et dirige Claude vers le skill `bulk-reader`. Le seuil est configurable et une lecture partielle reste possible.

Le lecteur délégué reçoit les fichiers et la question, puis renvoie une réponse condensée. Un autre skill, `code-writer`, peut produire du code répétitif à partir d’une spec et d’exemples, puis l’écrire sur disque. Le modèle principal peut ensuite consulter les fichiers et vérifier le résultat. Le hook ne force pas toutes les générations à passer par ce second skill.

Dans [son retour d’expérience](https://engineering.atspotify.com/2026/9/portal-by-spotify-cut-my-claude-code-token-usage-by-90), l’auteur compare plusieurs lectures dans un monorepo Java. Pour une paire fichier source et tests de 7 408 lignes, les tokens consommés par Claude passent de 75 990 à 4 148. Les autres cas présentés donnent aussi des baisses de plus de 80 % pour Claude sur les lectures considérées.

Le chiffre de 90 % résume ces scénarios de lecture. Pour connaître la facture de bout en bout, il faudrait ajouter le coût du modèle délégué, les éventuelles reprises, le cache et le travail de vérification. Il faut aussi vérifier ce que la synthèse oublie : l’auteur rapporte qu’un modèle léger a manqué un problème subtil de concurrence que Claude avait trouvé.

Dans [un essai sur deux bases de code](https://aakashgupta.medium.com/spotify-says-it-cut-claude-code-token-use-90-so-i-tested-it-ae641675f7ba), Aakash Gupta compare une instruction de délégation à Haiku et une adaptation du hook. Il teste les configurations avec la recherche de fichiers activée, puis désactivée pour imposer des lectures complètes. Dans ses essais, la délégation lui coûte davantage avec la recherche activée. Lorsque la recherche est désactivée, le résultat varie selon le dépôt et la méthode choisie. Son retour donne une piste de test ; il ne suffit pas à prévoir le résultat sur un autre projet.

Une synthèse convient bien à une question ciblée si elle conserve les éléments qui permettent de vérifier la réponse. Pour une review de concurrence, un détail écarté peut être le bug recherché. Le choix du modèle et du périmètre de délégation mérite donc ses propres evals.

## RTK filtre les sorties de commandes avant leur lecture

J’utilise RTK au quotidien et je suis convaincu de son efficacité dans ma pratique. Les résultats ci-dessous permettent de regarder ce que l’outil mesure et ce qu’un benchmark indépendant a observé sur d’autres tâches.

[RTK](https://github.com/rtk-ai/rtk), pour Rust Token Killer, intervient ailleurs. Dans son fonctionnement de base, cette CLI filtre et condense les sorties de commandes. Un `git status` peut devenir plus court ; une sortie de tests peut mettre les échecs en avant et résumer les succès. Un hook peut réécrire certaines commandes shell pour que l’agent reçoive cette version réduite.

Ce filtre de base ne nécessite pas de second modèle. Le projet propose aussi des pipelines optionnels, dont certains peuvent déléguer des lectures à un modèle moins coûteux. Avec le hook de base, les outils natifs de lecture et de recherche de Claude Code ne passent pas par la compression des commandes shell.

La commande `rtk gain` estime la réduction sur les sorties que RTK traite. Cette mesure aide à observer le filtre, mais elle ne correspond pas à une facture totale. Elle estime les tokens à partir de la taille du texte et ne sait pas à elle seule ce que l’agent aurait coûté sans RTK.

Les chercheurs de [JetBrains ont comparé RTK v0.43.0 à Claude Code sans RTK](https://blog.jetbrains.com/ai/2026/07/rtk-claude-code-token-savings/) sur SkillsBench avec Sonnet 5. À effort de raisonnement faible, ils observent un coût médian supérieur de 7,6 % avec RTK sur 80 paires de tâches exploitables. À effort élevé, ils ne détectent pas de différence de coût. La qualité mesurée reste comparable dans leur protocole.

Sur la série à effort faible, `rtk gain` annonçait pourtant 96,2 millions de tokens économisés. JetBrains relève que Claude Code tronquait déjà certaines grosses sorties et que l’estimation de RTK partait de la sortie brute. Les chercheurs observent aussi des différences de trajectoire et de lectures en cache. Leur résultat concerne une version et un benchmark précis ; il ne dit pas ce que RTK fera sur votre dépôt.

## Les trois approches peuvent se tester ensemble

| Approche      | Intervention                                                                         | Ce qu’il faut mesurer                                           |
| ------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| Uber          | Specs, évaluation et maintenance des skills ; scripts et délégation selon les tâches | Qualité du résultat, parcours, coût et temps du workflow        |
| Spotify Shunt | Lecture ou génération confiée à un modèle délégué                                    | Coût des deux modèles, omissions, reprises et qualité finale    |
| RTK           | Sorties de commandes condensées avant leur lecture                                   | Détails perdus, commandes répétées et coût de la tâche complète |

Une équipe peut utiliser des evals inspirées d’Uber pour comparer une review sans optimisation, avec RTK, puis avec des lectures déléguées. Un quatrième essai peut combiner les deux outils. Le point de comparaison reste la même tâche, sur la même version du dépôt, avec une conversation neuve à chaque exécution.

Pour une review, je conserverais des PR dont les problèmes ont été identifiés et annotés par des humains. Certaines contiendraient des bugs subtils, d’autres des changements corrects. Je compterais les problèmes trouvés, ceux qui manquent et les remarques inutiles. Je mesurerais aussi la facture complète, le temps jusqu’à une review exploitable et les retouches humaines. Plusieurs passages sur une même PR aideraient à estimer la variabilité.

Un juge automatique peut aider à comparer des réponses, mais ses notes doivent elles aussi être contrôlées. Une remarque absente de la review humaine n’est pas forcément fausse. À l’inverse, une correction apportée après la review ne prouve pas à elle seule que la remarque de l’agent était pertinente.

![Une équipe prépare des PR annotées, rejoue plusieurs configurations, compare les résultats puis choisit celle qui convient.](~/assets/images/evaluer-optimiser-agents-uber-spotify-rtk/02-evaluer-review.png)

_comparaison des configurations sur les mêmes PR_

## Ce que ces chiffres ne permettent pas de conclure

Les résultats d’Uber et de Spotify viennent des équipes qui ont conçu ou utilisé leurs solutions. Le benchmark JetBrains est indépendant de RTK, mais il porte sur une version et un ensemble de tâches donnés. Aucun de ces chiffres ne prédit votre économie sur une autre stack ou une autre activité.

Je n’ai pas installé Skill Workshop ou Shunt pour cet article. Je n’ai pas non plus retrouvé de source publique qui confirme les chiffres de la présentation Mirakl sur la Shadow Review évoquée pendant mes recherches. Je préfère attendre les supports ou une confirmation avant de les utiliser comme résultats publiés.

Les modèles changent, les outils aussi. Un filtre qui aide à lire un log peut retirer une ligne nécessaire au diagnostic suivant. Un worker rapide peut répondre à une question précise et manquer une relation entre plusieurs fichiers. Les données envoyées au modèle délégué méritent aussi le même examen que celles envoyées au modèle principal.

## Ce que je retiens pour nos agents

Je garderais la spec et les cas de test près du skill, avec un propriétaire capable de relire les échecs. Quand une personne ou un agent rencontre un problème reproductible, l’équipe peut ajouter ce cas au jeu d’évaluation avant de modifier les instructions ou le script. Au changement de modèle, elle peut rejouer ces cas et vérifier si chaque consigne apporte encore quelque chose.

Pour réduire la facture, je commencerais par un workflow dont je sais juger le résultat. Une fois la référence mesurée, je testerais le filtre ou la délégation sur les mêmes tâches, en comptant les coûts des modèles et les reprises. La meilleure configuration est celle que l’équipe peut vérifier et maintenir pour le travail qu’elle lui confie.

## Sources

- [Uber Engineering : évaluer un million d’invocations de skills par mois](https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/)
- [Spotify Engineering : retour d’expérience sur Shunt](https://engineering.atspotify.com/2026/9/portal-by-spotify-cut-my-claude-code-token-usage-by-90)
- [Dépôt Shunt de Spotify](https://github.com/spotify/portal-ai-plugins/tree/main/plugins/shunt)
- [Dépôt RTK](https://github.com/rtk-ai/rtk)
- [JetBrains : benchmark RTK avec Claude Code](https://blog.jetbrains.com/ai/2026/07/rtk-claude-code-token-savings/)
- [Skill Creator d’Anthropic](https://github.com/anthropics/skills/tree/main/skills/skill-creator)
