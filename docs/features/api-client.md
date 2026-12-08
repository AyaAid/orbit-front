# Client API

## Vue d'ensemble

Le client API permet de créer un projet à partir d'un dépôt Git et de consulter son état. Aucun écran ne l'utilise encore.

**Fichiers** : `src/api/client.ts`, `src/api/http.ts`, `src/api/mock.ts`, `src/api/errors.ts`, `src/types/project.ts`, `src/vite-env.d.ts`, `vite.config.ts`

**Déroulement** : action de l'utilisateur → `api.createProject` ou `api.getProject` → selon `VITE_USE_MOCK`, soit le mock, soit une requête vers `/api/...` relayée au backend par le proxy Vite.

Le reste de l'application importe uniquement `api` et `ApiError` depuis `src/api/client.ts`.

## Types

Les types sont définis dans `src/types/project.ts` et suivent le contrat `docs/CONTRACT.md` du dépôt backend.

| Type | Usage |
|---|---|
| `ProjectStatus` | `QUEUED`, `BUILDING`, `DEPLOYING`, `STARTING`, `READY` ou `FAILED` |
| `Project` | projet renvoyé par l'API |
| `CreateProjectRequest` | données envoyées à la création, `port` étant facultatif |
| `ProjectsApi` | les deux fonctions communes aux appels réels et au mock |

## Mode mock

Activé par `VITE_USE_MOCK=true`. Le statut avance d'une étape toutes les 3 secondes.

| Cas | Comportement |
|---|---|
| Cas normal | `QUEUED` → `BUILDING` → `DEPLOYING` → `STARTING` → `READY` |
| Nom contenant `fail` | `QUEUED` → `BUILDING` → `FAILED`, avec l'erreur `Docker build failed` |
| Identifiant inconnu | `ApiError` 404 |

`image` est renseignée à partir de `DEPLOYING`, et `url` seulement à `READY`. Les projets sont gardés en mémoire : ils disparaissent au rechargement de la page.

## Limites actuelles du backend

Le backend n'applique pas encore tout le contrat : `POST /projects` attend la fin du déploiement et ne renvoie que le statut `READY`, sans champ `error`, et répond 502 en cas d'échec. `GET /projects/{id}` n'existe pas encore.

## Fonctions

### `httpApi.createProject(request)`
**Fichier** : `src/api/http.ts`
**Rôle** : demande au backend de créer un projet, ce qui lance son déploiement.
**Entrée** : `request`, de type `CreateProjectRequest`.
**Sortie** : une promesse de `Project`.
**Erreurs** : `ApiError` si la réponse HTTP n'est pas un succès (par exemple 400, 422, 500 ou 502) ; `TypeError` si le réseau échoue ; `SyntaxError` si une réponse réussie n'est pas du JSON.
**Utilisée par** : `api` quand `VITE_USE_MOCK` n'est pas `true` ; aucun composant pour l'instant.
**Appelle** : `requestProject`, `POST /projects`.

### `httpApi.getProject(id)`
**Fichier** : `src/api/http.ts`
**Rôle** : récupère l'état courant d'un projet, pour suivre son déploiement.
**Entrée** : `id` (`string`), encodé avant d'être placé dans l'URL.
**Sortie** : une promesse de `Project`.
**Erreurs** : `ApiError` si la réponse HTTP n'est pas un succès (404 si le projet n'existe pas, 500) ; `TypeError` si le réseau échoue ; `SyntaxError` si une réponse réussie n'est pas du JSON.
**Utilisée par** : `api` quand `VITE_USE_MOCK` n'est pas `true` ; aucun composant pour l'instant.
**Appelle** : `requestProject`, `GET /projects/{id}`.

### `mockApi.createProject(request)`
**Fichier** : `src/api/mock.ts`
**Rôle** : simule la création d’un projet, pour développer sans backend.
**Entrée** : `request`, de type `CreateProjectRequest`.
**Sortie** : une promesse de `Project` au statut `QUEUED`.
**Erreurs** : aucune ; les données ne sont pas validées.
**Utilisée par** : `api` quand `VITE_USE_MOCK` vaut `true` ; aucun composant pour l'instant.
**Appelle** : `toProject`, mémoire du navigateur.

### `mockApi.getProject(id)`
**Fichier** : `src/api/mock.ts`
**Rôle** : renvoie l'état simulé d'un projet à l'instant de l'appel.
**Entrée** : `id` (`string`).
**Sortie** : une promesse de `Project`.
**Erreurs** : `ApiError` 404 si l’identifiant est inconnu.
**Utilisée par** : `api` quand `VITE_USE_MOCK` vaut `true` ; aucun composant pour l'instant.
**Appelle** : `toProject`, mémoire du navigateur.

### `new ApiError(status, message)`
**Fichier** : `src/api/errors.ts`
**Rôle** : représente une réponse en échec de l’API, en conservant son code HTTP.
**Entrée** : `status` (`number`) et `message` (`string`).
**Sortie** : une instance d'`Error` nommée `ApiError`.
**Erreurs** : aucune.
**Utilisée par** : `request`, `mockApi.getProject` ; réexportée par `src/api/client.ts`.
**Appelle** : le constructeur d'`Error`.

## Internal helpers

- `requestProject(path, init)` (`http.ts`) : appelle `request` et met `error` à `null` quand le backend ne l'envoie pas.
- `request(path, init)` (`http.ts`) : appelle `/api` suivi de `path` en JSON et lève une `ApiError`, avec le corps brut de la réponse ou à défaut le texte du statut, si la réponse n'est pas un succès.
- `currentStatus(stored)` (`mock.ts`) : calcule le statut atteint d'après le temps écoulé depuis la création.
- `toProject(id, stored)` (`mock.ts`) : construit le `Project` renvoyé par le mock.
