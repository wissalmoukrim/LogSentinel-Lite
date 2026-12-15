# LogSentinel Lite

**Prototype multiplateforme de préparation et de consultation de journaux de sécurité**

## 1. Présentation du projet

LogSentinel Lite est un prototype React Native avec Expo. La version actuelle permet de sélectionner un fichier de journal, de lire un fichier texte pour compter ses lignes, de confirmer la pré-analyse et de conserver localement ses métadonnées. Elle propose aussi des écrans d’aperçu explicitement marqués comme démonstration.

Le backend, le parsing normalisé et le moteur de détection ne sont pas encore intégrés. Une pré-analyse ou un jeu d’exemples fictifs ne constitue pas une détection de sécurité.

## 2. Objectifs

- Importer des fichiers `.log`, `.txt`, `.csv` et `.xml` (fonction disponible).
- Lire le texte et compter les lignes totales, non vides et vides (pré-analyse, sans validation complète du format).
- Conserver localement les pré-analyses confirmées et leurs métadonnées.
- Développer ensuite le parsing, la normalisation, les règles de détection, le modèle d’anomalies et l’évaluation sur des données annotées.

## 3. Technologies

- React Native avec Expo SDK 58 et JavaScript
- React Navigation Native Stack 7
- Expo Document Picker et Expo FileSystem
- React Native Web pour le navigateur
- Stockage local : dossier Documents Expo sur iOS/Android et `localStorage` sur le Web
- Tests ciblés avec le runner natif `node --test`

**Backend et analyse :** aucune API ni moteur de sécurité n’est actuellement connecté. Python, FastAPI et scikit-learn restent des technologies envisagées, à confirmer par l’équipe.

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

## 7. Périmètre prévu et limites actuelles

La cible du projet comprend l’import, la normalisation, la détection de scénarios documentés, la visualisation des alertes, l’historique et l’évaluation. À ce stade, seule la sélection et la pré-analyse textuelle, l’historique local et les interfaces de démonstration sont disponibles.

La détection signale des événements potentiellement suspects ; elle ne constitue pas, à elle seule, une preuve d’attaque.

## 8. État du projet

Le dépôt contient les dossiers `backend/`, `data/` et `docs/`, dont les README décrivent les travaux prévus. L’application Expo se trouve dans `mobile/`. Les résultats et la chronologie réels attendent l’intégration backend ; tout exemple fictif affiché dans l’application porte une mention de démonstration.

L’historique local n’est pas synchronisé entre les navigateurs et les installations mobiles. Le formulaire de connexion est une démonstration et ne vérifie pas de compte.
