# 🧠 Backend - API FastAPI de l'application

Ce dossier contient le code du **backend** de l'application, construit avec **FastAPI**. Il fournit une API REST sécurisée permettant de gérer les caméras, les sites, les utilisateurs, et d’interfacer la base de données MySQL.

---

## ⚙️ Stack technique

* **FastAPI** : framework web rapide (async)
* **SQLModel** : ORM basé sur Pydantic + SQLAlchemy
* **MySQL** : base de données relationnelle
* **JWT** : authentification par token
* **bcrypt / passlib** : gestion des mots de passe
* **CORS** activé : pour communication avec le frontend

---

## 📁 Structure type du projet

```
backend/
├── main.py                  # Entrée principale de l'app FastAPI
├── config.py                # Paramètres d’environnement et DB
├── models/                  # Définition des tables SQLModel
├── routes/                  # Endpoints organisés par domaine
├── schemas/                 # Schémas Pydantic pour validation
├── services/                # Communication avec go2rtc pour ajouter les flux
├── utils.py                 # Fonctions utilitaires du backend
└── db.py                    # Connexion MySQL via SQLModel
```

---

## 🚀 Lancement local

### 1. Installer les dépendances

```bash
cd backend
pip install -r requirements.txt
```

### 2. Lancer le serveur

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

La documentation FastAPI est accessible sur : [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🔐 Authentification JWT

* `POST /auth/login` : génère un token JWT à partir de login/mot de passe
* Le token est requis dans le header `Authorization: Bearer <token>`
* Stockage du token côté frontend (`localStorage`)

---

## 📡 Principaux endpoints API

* `GET /cameras/` : liste des caméras
* `POST /cameras/` : ajout d’une caméra
* `GET /sites/` : liste des sites
* `POST /sites/` : ajout d’un site
* `GET /users/me` : infos utilisateur connecté

---

## 🧱 Base de données

* Utilise **SQLModel** pour mapper les modèles vers MySQL
* Les modèles sont versionnés dans `models/`

---

## 🛡️ Sécurité

* Hashage des mots de passe avec `bcrypt`
* Vérification du rôle utilisateur possible via des dépendances FastAPI

---

## 📌 Notes complémentaires

* La documentation Swagger est disponible sur `/docs`
* Le système est conçu pour fonctionner avec les composants Frontend, MySQL, NGINX, et go2rtc
* Possibilité d’ajouter des rôles, permissions, ou audit de requêtes
