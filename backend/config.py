from dotenv import load_dotenv
import os

load_dotenv()

DEFAULT_ADMIN_LOGIN = os.getenv("DEFAULT_ADMIN_LOGIN")
DEFAULT_ADMIN_PASSWORD = os.getenv("DEFAULT_ADMIN_PASSWORD")
DATABASE_URL = os.getenv("DATABASE_URL", "mysql+mysqlconnector://geg:gegpass38@localhost:3306/gegnvr")
MAX_TIME_CACHE_MULTIVUE = int(os.getenv("MAX_TIME_CACHE_MULTIVUE", 300))
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "uljhTLiA8crR3vwTZl7IZNfRchZv2HjDkjsdgkG6S6D5SD8FKGHSGDF6uljhTLiA8crR3vwTZl7IZNfRchZv2HjDuljhTLiA8crR3vwTZl7IZNfRchZv2HjD")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 480))



# Vérification des variables d'environnement
if not DEFAULT_ADMIN_LOGIN or not DEFAULT_ADMIN_PASSWORD:
    raise ValueError("Les variables d'environnement DEFAULT_ADMIN_LOGIN et DEFAULT_ADMIN_PASSWORD doivent être définies.")
if not DATABASE_URL:
    raise ValueError("La variable d'environnement DATABASE_URL doit être définie.")