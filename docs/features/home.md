# Écran d'accueil

## Vue d'ensemble

L'utilisateur voit le nom de la plateforme, son accroche et un texte d'attente à la place du futur formulaire de création.

**Fichiers** : `src/main.tsx`, `src/App.tsx`, `src/App.css`, `index.html`

**Déroulement** : `index.html` charge `src/main.tsx`, qui affiche `App` dans l'élément `#root`. Aucun appel à l'API n'est fait pour l'instant.

## Fonctions

### `App()`
**Fichier** : `src/App.tsx`
**Rôle** : composant racine de l'application, il affiche l'écran d'accueil.
**Entrée** : aucune.
**Sortie** : l'en-tête « Orbit » et le texte d'attente.
**Erreurs** : aucune.
**Utilisée par** : `src/main.tsx`.
**Appelle** : rien.
