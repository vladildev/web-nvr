# 🔧 NGINX - Proxy et Configuration SSL

Ce dossier contient la configuration du proxy **NGINX** utilisé dans l'infrastructure du projet. Il sert d'interface sécurisée entre l'extérieur (navigateur, outils clients) et les services internes (frontend, backend, WebRTC).

NGINX est configuré pour :

* Servir l'application en HTTPS
* Assurer le reverse proxy vers les services applicatifs
* Gérer les flux WebRTC via `go2rtc` ou équivalent
* Appliquer des politiques de sécurité (headers, redirections, etc.)

---

## 📁 Structure du dossier

```
nginx/
├── nginx.conf       # Fichier de configuration principal
├── certs/           # Dossier contenant les certificats SSL
│   ├── cert.pem     # Certificat public
│   └── privkey.pem  # Clé privée
```

---

## 🌐 Reverse Proxy

NGINX est utilisé comme reverse proxy pour router les requêtes vers les différents services.

En production, on force la redirection vers HTTPS et on active le bloc `listen 443 ssl`.

---

## 🔐 Certificats SSL

### 🏢 Utilisation avec un certificat SSL

1. Place les fichiers fournis dans le dossier `nginx/certs/` :

   * `cert.pem` : certificat (ou fullchain)
   * `privkey.pem` : clé privée

2. Vérifie dans `nginx.conf` :

```nginx
ssl_certificate /etc/nginx/certs/cert.pem;
ssl_certificate_key /etc/nginx/certs/privkey.pem;
```

3. Assure-toi que les volumes suivants sont définis dans `docker-compose.yml` :

```yaml
proxy:
    volumes:
    - ./nginx/nginx.conf:/etc/nginx/nginx.conf
    - ./nginx/certs:/etc/nginx/certs
```

4. Redémarre NGINX :

```bash
docker-compose restart nginx
```

---

## 📌 Notes supplémentaires

* Le domaine déclaré dans le certificat doit correspondre à `server_name` dans NGINX.
* Le port `443` doit être exposé dans `docker-compose.yml` :

```yaml
proxy:
    ports:
    - "443:443"
```
