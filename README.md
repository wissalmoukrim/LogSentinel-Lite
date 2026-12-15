# LogSentinel Lite

**Application mobile d’analyse intelligente des journaux de sécurité**

## 1. Présentation du projet

LogSentinel Lite est une application mobile développée avec React Native qui permet d’importer des journaux de sécurité, de normaliser leurs événements, de détecter des activités potentiellement suspectes et de consulter des alertes explicables dans un tableau de bord mobile.

Le projet vise à faciliter l’analyse de journaux provenant de sources telles que Linux, SSH, certains événements Windows exportés et des exemples de journaux de firewall.

## 2. Objectifs

- Importer des fichiers de journaux de sécurité pris en charge.
- Extraire et normaliser les événements dans un format commun.
- Détecter des scénarios suspects à l’aide de règles de cybersécurité.
- Expérimenter un modèle de détection d’anomalies.
- Afficher les alertes, leurs priorités, leurs explications et les événements associés.
- Conserver localement l’historique utile des analyses.
- Évaluer les performances de détection à l’aide de données de test annotées.

## 3. Technologies

- React Native
- JavaScript
- React Navigation
- Gestion d’état React
- API REST
- Stockage local
- Git et GitHub

**Technologies envisagées pour le backend et l’analyse :** Python, FastAPI et scikit-learn. Ces choix seront validés par l’équipe pendant le prototypage.

## 4. Organisation du dépôt

```text
LogSentinel-Lite/
├── mobile/
├── backend/
├── data/
├── docs/
└── README.md
```

- `mobile/` : application mobile React Native.
- `backend/` : API REST et traitement des journaux.
- `data/` : jeux de données synthétiques, annotations et scripts d’évaluation.
- `docs/` : cahier des charges, maquettes, documentation technique et documentation utilisateur.

## 5. Équipe et responsabilités

| Membre | Responsabilité principale |
|---|---|
| Wissal | Développement mobile, tableau de bord, chronologie, filtres et détails des alertes |
| Salma Goubar | Cybersécurité, scénarios de menace, règles de détection et validation des alertes |
| Salma Guerbaz | Backend, ingestion, parsing, normalisation des journaux et API REST |
| Majdouline | Intelligence artificielle, détection d’anomalies et classification des événements suspects |
| Ihssane | Data Science, préparation des données, annotations, métriques et analyse des erreurs |

## 6. Règles de contribution

- Chaque membre travaille sur les tâches qui lui sont attribuées.
- Les modifications importantes sont développées sur une branche dédiée.
- Les commits doivent avoir des messages descriptifs.
- Les changements sont proposés via une pull request et relus par une autre membre avant intégration dans `main`.
- Chaque membre contribue régulièrement et documente son travail.
- Aucun mot de passe, jeton, secret ou journal réel contenant des informations sensibles ne doit être ajouté au dépôt.

## 7. Périmètre de la première version

La première version se concentre sur l’import de journaux, la normalisation, la détection de plusieurs scénarios documentés, la visualisation mobile des alertes, la gestion de l’historique local et l’évaluation des résultats.

La détection signale des événements potentiellement suspects ; elle ne constitue pas, à elle seule, une preuve d’attaque.

## 8. État du projet

Phase initiale : organisation du dépôt, conception des écrans, définition des contrats d’échange et préparation du développement.
