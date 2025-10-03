# Étape 1 : Build (utilise une image Node pour compiler)
FROM node:20-alpine AS builder

ARG http_proxy
ARG https_proxy
ARG no_proxy

ENV http_proxy=${http_proxy}
ENV https_proxy=${https_proxy}
ENV no_proxy=${no_proxy}

WORKDIR /app

# Copie et installation des dépendances
COPY package.json package-lock.json ./
RUN npm install

# Copie du code source
COPY . .

# Build de l'application (production)
RUN npm run build

# Étape 2 : Serveur statique (Nginx)
FROM nginx:alpine AS production

ARG http_proxy
ARG https_proxy

ENV http_proxy=${http_proxy}
ENV https_proxy=${https_proxy}

# Copie de la config Nginx (tu peux créer nginx.conf à côté si tu veux)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copie des fichiers générés par Vite dans le répertoire Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Exposer le port utilisé par Nginx
EXPOSE 3000

# Lancement de Nginx
CMD ["nginx", "-g", "daemon off;"]