from sqlmodel import Session, select
from passlib.context import CryptContext
from models import User, RoleEnum
from db import engine
from urllib.parse import urlparse, urlunparse, quote
from config import DEFAULT_ADMIN_LOGIN, DEFAULT_ADMIN_PASSWORD

# -----------------------
# Hachage mot de passe
# -----------------------

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    """
    Renvoie un mot de passe haché avec bcrypt
    """
    return pwd_context.hash(password)

def verify_password(password: str, hashed: str) -> bool:
    """
    Vérifie qu’un mot de passe correspond au hash stocké
    """
    return pwd_context.verify(password, hashed)

# -----------------------
# Création utilisateur admin par défaut
# -----------------------

def create_default_admin():
    """
    Vérifie si un utilisateur admin par défaut existe, sinon le crée
    """
    login = DEFAULT_ADMIN_LOGIN
    password = DEFAULT_ADMIN_PASSWORD
    if not login or not password:
        raise ValueError("Variables DEFAULT_ADMIN_LOGIN et DEFAULT_ADMIN_PASSWORD manquantes")

    with Session(engine) as session:
        existing_admin = session.exec(select(User).where(User.login == login)).first()
        if not existing_admin:
            print("Création de l'utilisateur admin par défaut...")
            admin = User(
                login=login,
                hashed_password=hash_password(password),
                role=RoleEnum.admin
            )
            session.add(admin)
            session.commit()
            print("Utilisateur admin créé")
        else:
            print("L'utilisateur admin existe déjà")

def create_viewer_user():
    """
    Crée un utilisateur de type 'viewer' si aucun n'existe
    """
    login = "visiteur"  # Changez le login par défaut si nécessaire
    password = "visiteur"  # Changez le mot de passe par défaut si nécessaire

    with Session(engine) as session:
        existing_viewer = session.exec(select(User).where(User.login == login)).first()
        if not existing_viewer:
            print("Création de l'utilisateur visiteur par défaut...")
            viewer = User(
                login=login,
                hashed_password=hash_password(password),
                role=RoleEnum.visiteur
            )
            session.add(viewer)
            session.commit()
            print(f'Utilisateur visiteur créé avec le login: {login}')
        else:
            print(f'L\'utilisateur visiteur avec le login {login} existe déjà')

def encode_rtsp_credentials(rtsp_url: str, auth: bool = True) -> str :
    parsed = urlparse(rtsp_url)
    if auth and parsed.username and parsed.password:
        encoded_username = quote(parsed.username, safe="")
        encoded_password = quote(parsed.password, safe= "")
        netloc = f"{encoded_username}:{encoded_password}@{parsed.hostname}"
        if parsed.port:
            netloc += f":{parsed.port}"
    else:
        netloc = parsed.netloc
    
    encoded_url = urlunparse((
        parsed.scheme,
        netloc,
        parsed.path or "",
        parsed.params or "",
        parsed.query or "",
        parsed.fragment or ""
    ))
    return encoded_url