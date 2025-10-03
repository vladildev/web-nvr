# 📸 DEOP Cameras - Outil de supervision vidéo distribué

**DEOP Cameras** est une plateforme de gestion et de visualisation de flux vidéo IP déployés sur plusieurs sites de production. L’outil permet de centraliser l’accès aux caméras, d’organiser les sites, de visualiser les flux en temps réel via WebRTC, et de sécuriser l’ensemble via une API, une authentification et un proxy HTTPS.

---

## 🧩 Architecture des composants

```
                         +----------------+
                         |     Utilisateur |
                         +--------+-------+
                                  |
                              HTTPS (443)
                                  |
                            +-----v------+
                            |   NGINX    |  ← Reverse proxy
                            +--+-----+---+
                               |     |
          +--------------------+     +--------------------+
          |                                         |
    +-----v-----+                            +------v-----+
    |  Frontend |                            |  Backend   |
    |  React    |                            |  FastAPI   |
    +-----------+                            +--+------+--+
                                                |      |
                                                |      |
                                    +-----------+      +-----------+
                                    |  go2rtc   |      |   MySQL   |
                                    |(1984/8555)|      |   (3306)  |
                                    +-----------+      +-----------+
```

---

## 🖥️ Fonctionnalités principales

* Visualisation des flux vidéos (via go2rtc)
* Organisation des caméras par site de production
* Interface utilisateur web responsive et moderne
* Authentification avec gestion de rôles (admin, operateur, visiteur)
* API REST pour gérer caméras, sites et utilisateurs
* Reverse proxy sécurisé via HTTPS avec NGINX

---

## 🚀 Lancement rapide

```bash
git clone <repo>
cd deop-cameras
cp .env.example .env

# Lancer tous les services
docker-compose up --build -d
```

Accès :

* UI : [https://localhost](https://localhost) (port 443)
* API : [https://localhost/api](https://localhost/api)
* go2rtc : [https://localhost/go2rtc/stream.html](https://localhost/go2rtc/stream.html)

---

## 📁 Documentation par module

| Composant                            | Rôle                              | Documentation détaillée  |
| ------------------------------------ | --------------------------------- | ------------------------ |
| 🔧 [NGINX](./nginx)        | Reverse proxy HTTPS, WebRTC       | Config SSL, redirections |
| 🎛️ [Frontend](./frontend) | Interface utilisateur React       | Auth, pages, routes      |
| 🧠 [Backend](./backend)    | API FastAPI sécurisée             | Endpoints, DB, JWT       |
| 🗄️ [MySQL](./mysql)       | Stockage des données              | Docker, .env, backup     |
| 📹 [go2rtc](./go2rtc)      | Diffusion de flux vidéo en WebRTC | Ports, stream.html       |

---

## 📌 Notes complémentaires

* Tous les services sont interconnectés via un réseau Docker interne
* Les mots de passe et secrets doivent être placés dans un fichier `.env`
* Pour les tests SSL, un certificat auto-signé peut être utilisé (voir README NGINX)
* L’ensemble du projet est conçu pour une **utilisation LAN sécurisée ou sur VPN**
