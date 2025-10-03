# 🎛️ Frontend - Interface utilisateur de l'application

Ce dossier contient le code source de l'interface utilisateur (UI) du projet, développée avec **React**, **TypeScript**, **Tailwind CSS** et les composants **shadcn/ui**. Le frontend permet de visualiser, gérer et interagir avec les caméras, les sites, et les flux WebRTC.

---

## 🧱 Stack technique

* **React**
* **TypeScript**
* **Tailwind CSS** pour le style
* **shadcn/ui** pour les composants UI accessibles et modernes
* **Axios** pour les appels API vers le backend FastAPI
* **React Router** pour la navigation
* **Context API** pour la gestion d’état globale (authentification, caméras, sites)

---

## 📁 Structure type du projet

```
frontend/
├── public/               # Fichiers statiques (index.html, icônes, etc.)
├── src/
│   ├── api/              # Fonctions de requêtes vers l'API (ex: axios)
│   ├── components/       # Composants UI réutilisables
│   ├── contexts/         # Contexts globaux (auth, caméra, site, etc.)
│   ├── pages/            # Pages principales (Dashboard, Login...)
│   ├── types/            # Types TypeScript partagés
│   └── App.tsx          # Entrée principale et routes
├── tailwind.config.js   # Config Tailwind
├── shadcn.config.ts     # Config des composants shadcn
└── vite.config.ts       # Config Vite
```

---

## 🚀 Démarrage local

### 1. Installer les dépendances :

```bash
cd frontend
npm install
```

### 2. Démarrer l’application :

```bash
npm run dev
```

Accessible ensuite sur : [http://localhost:3000](http://localhost:3000)

---

## 🔐 Authentification

* Utilisation d’un `AuthContext` pour stocker le token JWT
* Le token est stocké dans `localStorage`
* Les routes protégées sont automatiquement redirigées vers `/login` si non connecté

---

## 📡 Appels API

Les appels vers le backend FastAPI sont centralisés dans des fichiers `*.ts` dans `src/api/` :

* Authentification : `api/auth.ts`
* Caméras : `api/cameras.ts`
* Sites : `api/sites.ts`

> Tous les appels utilisent une instance `axios` avec token JWT dans les headers.

---

## 🌍 Déploiement via NGINX

Le frontend est compilé en HTML/CSS/JS via :

```bash
npm run build
```

Les fichiers générés sont dans `frontend/dist/` et servis via NGINX :

```nginx
location / {
  root /usr/share/nginx/html;
  index index.html;
  try_files $uri /index.html;
}
```

> `frontend/dist` est généralement copié dans une image Docker NGINX ou dans un volume monté.

---

## 📌 Notes

* La configuration du proxy dev (`vite.config.ts`) permet de rediriger les appels `/api` en local vers le backend :

```ts
server: {
  proxy: {
    '/api': 'http://localhost:8000'
  }
}
```

* Le design est responsive et compatible mobile
* Les composants sont facilement personnalisables via `shadcn/ui`

---

Tu peux maintenant lancer le frontend indépendamment ou via Docker, connecté au backend et au proxy NGINX.
