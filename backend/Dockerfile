# Étape 1 : base image avec Python
FROM python:3.11-slim

ARG http_proxy
ARG https_proxy
ARG no_proxy

ENV http_proxy=${http_proxy}
ENV https_proxy=${https_proxy}
ENV no_proxy=${no_proxy}

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers de dépendances
COPY requirements.txt .

# Installer les dépendances
RUN pip install --no-cache-dir -r requirements.txt

# Copier le code de l'application
COPY . .

# Port exposé (pour uvicorn)
EXPOSE 8000

# Rends le script exécutable (par sécurité)
RUN chmod +x wait-for-it.sh

# Utilise wait-for-it pour attendre MySQL avant de démarrer l'app
CMD ["./wait-for-it.sh", "mysql:3306", "--timeout=20", "--strict", "--", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
