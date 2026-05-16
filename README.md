# IZY Work

PWA pour artisans BTP : devis vocaux, factures, clients.

## Déploiement Netlify (recommandé)

1. Va sur [netlify.com](https://netlify.com) → Sign in (GitHub ou email)
2. **Add new site → Import an existing project → Deploy with GitHub**
3. Sélectionne ce repo
4. Laisse les paramètres par défaut (Netlify détecte tout grâce à `netlify.toml`)
5. **Deploy site**

C'est fini. Tu auras une URL `https://xxx.netlify.app` en 2 minutes.

## Dev local

```bash
npm install
npm run dev
```

L'app tourne sur `http://localhost:5173`.
