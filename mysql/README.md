# 🗄️ MySQL - Base de données du projet

Ce dossier contient la configuration de la base de données **MySQL** utilisée dans l'infrastructure du projet. Elle stocke les données principales (caméras, sites et users) accessibles par le backend.

> 📁 Les données persistantes sont stockées dans le dossier `./mysql/data`

---

## 🧪 Connexion locale

Pour tester la connexion à la base MySQL en local :

```bash
docker exec -it <container_mysql> mysql -u <user> -p <database>
```

Ou avec un client MySQL classique :

```bash
mysql -h 127.0.0.1 -P 3306 -u <user> -p <database>
```

---

## 📄 Schéma de base de données

* La création des tables est généralement assurée par l'application backend (ex: via SQLModel ou Alembic)

---

## 🛡️ Sécurité

* Le mot de passe root ne doit pas être exposé en clair en production.
* Utilise des variables d’environnement avec un `.env` pour masquer les identifiants.

Exemple `.env` :

```env
MYSQL_ROOT_PASSWORD=change_me
MYSQL_DATABASE=appdb
MYSQL_USER=appuser
MYSQL_PASSWORD=change_me_too
```

Et dans `docker-compose.yml` :

```yaml
environment:
  MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
  MYSQL_DATABASE: ${MYSQL_DATABASE}
  MYSQL_USER: ${MYSQL_USER}
  MYSQL_PASSWORD: ${MYSQL_PASSWORD}
```

---

## 🔁 Sauvegarde manuelle

```bash
docker exec <container_mysql> mysqldump -u <user> -p <database> > backup.sql
```

Et pour restaurer :

```bash
docker exec -i <container_mysql> mysql -u <user> -p <database> < backup.sql
```

---

## 📌 Notes complémentaires

* Le port 3306 ne doit pas être exposé publiquement en production mais depuis expose

```yaml
mysql:
    expose:
        - 3306
```
