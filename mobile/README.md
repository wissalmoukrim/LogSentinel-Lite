# LogSentinel Lite — application mobile

## Démarrer l’application

Depuis ce dossier :

```bash
npm install
npx expo start
```

Raccourcis disponibles : `npm run web`, `npm run android` et `npm run ios`. L’application est écrite en JavaScript avec Expo et React Native Web.

## Navigation

`App.js` charge `src/navigation/AppNavigator.js`. Le Native Stack React Navigation déclare huit écrans : Login, Dashboard, ImportLogs, PreAnalysis, Results, Chronology, AlertDetail et History. Le parcours de pré-analyse transmet les métadonnées nécessaires entre les écrans par paramètres de route.

## Gestion d’état

L’application choisit l’état local React avec `useState` pour les valeurs et erreurs de formulaires, le fichier sélectionné, les filtres et les états de chargement. `useEffect` déclenche notamment la lecture de fichier dans PreAnalysis. `useFocusEffect` rafraîchit les données d’historique lorsque Dashboard ou History reprend le focus.

Les données passent entre écrans de trois façons ciblées :

- Les métadonnées du fichier sélectionné passent d’ImportLogs à PreAnalysis par paramètres React Navigation. Après confirmation, Results reçoit les statistiques de lignes et le nom du fichier, sans le contenu brut.
- Sur le Web, l’objet `File` sélectionné est conservé temporairement en mémoire par `pickedWebFileStore.js`, car il ne convient pas de le placer dans des paramètres de route. Sur iOS et Android, le lecteur utilise l’URI fournie par Document Picker.
- Les écrans Dashboard et History utilisent le dépôt commun `preAnalysisHistory.js`. Son noyau valide, sérialise et ordonne les entrées; ses adaptateurs utilisent le fichier JSON du dossier Documents Expo sur iOS/Android et `localStorage` sur le Web.

Les états de filtres, formulaires et chargements restent locaux aux écrans qui les affichent. Les alertes fictives ont leur propre source en mémoire et leur statut n’est pas une donnée d’analyse réelle. L’historique persiste localement par plateforme, sans synchronisation entre le Web et le mobile.

Cette organisation évite un état global artificiel : les écrans partagent peu d’état vivant et les données durables ont déjà un dépôt dédié. Context API ou `useReducer` deviendraient pertinents si une session utilisateur ou un résultat backend devait être consommé et modifié par plusieurs écrans.

## Limites et intégration backend future

La connexion est une démonstration; aucune API n’est appelée. L’import actuel accepte `.log`, `.txt`, `.csv` et `.xml` avec une limite locale de 10 Mo. Le contrat backend actuellement présent documente `.log`, `.txt` et `.csv` avec une limite de 5 Mo. Les champs de pré-analyse backend (`detected_format`, `estimated_events`, `encoding_used`, avertissements) diffèrent aussi des statistiques locales de lignes. Ces contrats devront être rapprochés pendant la tâche P, sans présenter une pré-analyse locale comme une détection de sécurité.

## Tests disponibles

Les tests unitaires JavaScript utilisent `node:test`; ils se lancent depuis `mobile/` avec `node --test`. Le projet ne définit pas actuellement de script `test` ou `lint` dans `package.json`.
