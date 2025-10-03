# 📹 go2rtc - Gestion des flux WebRTC

Ce dossier contient la configuration de **go2rtc**, un serveur léger de conversion et de diffusion de flux vidéo, utilisé ici pour :

* Lire des flux RTSP ou autres depuis les caméras
* Les exposer au navigateur en WebRTC (latence ultra faible)
* Fournir une API de contrôle et de visualisation

---

## ⚙️ Configuration réseau (extrait de `go2rtc.yaml`)

```yaml
webrtc:
  listen: ":8555"
  candidates:
    - ":8555"

api:
  listen: ":1984"
```

| Service | Port | Description                                      |
| ------- | ---- | ------------------------------------------------ |
| WebRTC  | 8555 | Diffusion vers le navigateur (ex: `stream.html`) |
| API     | 1984 | Accès REST/HTTP, fichiers HTML/JS intégrés       |

---

## 🛠️ Intégration dans NGINX

Dans `nginx.conf`, tu peux ajouter :

```nginx
location /go2rtc/ {
  rewrite ^/go2rtc(/.*)$ $1 break;
  proxy_pass http://go2rtc:1984;
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Real-IP $remote_addr;
  proxy_set_header X-Forwarded-Proto $scheme;
}
```

Accès via HTTPS ensuite :

```
https://<domaine>/go2rtc/
```

---

## 📁 Structure minimale

```
go2rtc/
├── go2rtc.yaml         # Fichier de configuration principal
```

---

## 🧪 Exemple de test rapide

Dans le navigateur :

```
http://localhost:1984/stream.html?src=rtsp://admin:password@192.168.1.100:554/stream
```

> Cette URL dépend du flux de la caméra (RTSP, HTTP ou autre).

---

## 📌 Notes

* Utiliser `candidates: [":8555"]` permet d’éviter les fuites IP locales en WebRTC.
* Le WebRTC fonctionne uniquement via HTTPS dans les navigateurs modernes (ou en localhost).
* Pour tester dans un LAN sécurisé, ajouter des certificats SSL sur le proxy NGINX.
