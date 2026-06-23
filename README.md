# Démo MVVM avec Next.js

Petit projet d'exemple : une architecture en couches (**MVVM**) sur l'App Router,
avec Server Component pour le chargement initial, Client Component pour
l'interactivité, et une fake API en mémoire.

L'app est volontairement minuscule : le vrai sujet, c'est **comment le code est
organisé**. Elle pourrait lister des produits ou des factures, ça ne changerait
rien à la démonstration.

## Ce que fait l'app

Une page qui liste 6 utilisateurs (données bidon, en mémoire), avec 3 interactions :

- **voir** la liste (nom, email, rôle, badge Actif/Inactif) ;
- **rechercher** par nom (filtrage en direct) ;
- **activer / désactiver** un utilisateur.

Au clic sur « Désactiver », le badge bascule **immédiatement** (optimistic
update), puis l'appel à la fake API part en arrière-plan (~300 ms de latence
simulée). S'il échoue, l'UI **revient en arrière** et affiche une erreur. Les
données vivent en mémoire : un redémarrage du serveur remet tout à zéro.

## Stack

- Next.js 16 (App Router), React 19 + React Compiler, TypeScript strict
- Tailwind CSS v4 + shadcn/ui, police Inter
- Zod (validation des données à la frontière réseau)
- Vitest + Testing Library (tests du ViewModel)
- Pas de state manager externe : l'état vit dans un hook ViewModel.

## Démarrer

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # lance la suite Vitest
npm run build      # build de prod
```

## Organisation

```
src/
├── app/
│   ├── page.tsx                   # Server Component (fetch initial)
│   ├── loading.tsx                # Skeleton pendant le chargement
│   ├── error.tsx                  # garde-fou si le rendu échoue
│   └── api/users/
│       ├── route.ts               # GET /api/users
│       └── [id]/route.ts          # PATCH /api/users/[id] (toggle)
├── server/usersData.ts            # fake "DB" en mémoire (store serveur)
├── lib/delay.ts                   # latence réseau simulée (infra générique)
├── models/
│   ├── user.ts                    # schéma Zod + type User
│   └── userRepository.ts          # accès données (fetch + validation)
├── viewModels/
│   ├── useUsersViewModel.ts       # état + commandes (recherche, toggle, reload)
│   └── useUsersViewModel.test.ts  # 10 tests (filtrage, optimistic, rollback…)
└── views/
    ├── UsersScreen.tsx            # Client Component, branche le ViewModel
    ├── UserSearchBar.tsx
    ├── UserList.tsx
    └── UserListItem.tsx
```

## Découpage des responsabilités

- **Model** (`models/`) : le schéma/type `User` et le repository qui parle à
  l'API (et **valide** les réponses avec Zod). Aucune dépendance React.
- **ViewModel** (`viewModels/`) : un hook qui expose l'état de présentation
  (liste filtrée, loading, error) et les commandes. Pas de JSX, donc testable
  isolément (cf. les 10 tests).
- **View** (`views/`) : composants présentationnels qui affichent et remontent
  des événements, sans fetch ni filtrage.

La fake API (`server/usersData.ts` + route handlers) garde son tableau en mémoire
partagé entre GET et PATCH, pour que le toggle persiste d'une requête à l'autre.
Le repository ne touche jamais ce fichier directement : il passe par HTTP.

## Server vs Client

`page.tsx` n'a pas de `"use client"` : c'est un Server Component, il peut être
`async` et faire le fetch initial avant d'envoyer le HTML. Il passe la liste à
`UsersScreen` (`"use client"`), qui gère ensuite la recherche et le toggle côté
navigateur. Le serveur amorce, le client réagit.

À noter : côté serveur, `fetch` a besoin d'une URL absolue. Le repository la
reconstruit depuis les en-têtes de la requête (`resolveBaseUrl`), et reste en
relatif côté client.

## Changer la source de données

Pour brancher une vraie API (REST, GraphQL, Prisma…), il suffit de modifier
`models/userRepository.ts`. Le ViewModel, les vues et la page restent inchangés.
C'est tout l'intérêt du découpage : la connaissance de « d'où viennent les
données » est confinée à un seul fichier.

## Notes techniques

- **Mémoïsation** : pas de `useMemo`/`useCallback` manuels, le React Compiler
  (`reactCompiler: true`) s'en charge automatiquement.
- **Latence** : `simulateNetworkLatency` n'est là que pour rendre les états de
  chargement visibles ; dans une vraie app, ce délai n'existerait pas.
