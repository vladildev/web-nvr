from datetime import datetime, timedelta
from typing import Optional
from jose import jwt, JWTError
from fastapi import Depends, HTTPException, APIRouter
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlmodel import Session, select

from db import get_session
from models import User, RoleEnum
from schemas import TokenResponse
from utils import verify_password

from config import DEFAULT_ADMIN_LOGIN, JWT_SECRET_KEY, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter()

# -----------------------
# CONFIGURATION JWT
# -----------------------

# mets-le dans .env en production
ALGORITHM = "HS256"

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/token")


# -----------------------
# Générer un token JWT
# -----------------------

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET_KEY, algorithm=ALGORITHM)


# -----------------------
# Récupérer l'utilisateur connecté
# -----------------------

def get_current_user(
    token: str = Depends(oauth2_scheme),
    session: Session = Depends(get_session)
) -> User:
    credentials_exception = HTTPException(status_code=401, detail="Token invalide")
    try:
        payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=[ALGORITHM])
        login = payload.get("sub")
        if login is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = session.exec(select(User).where(User.login == login)).first()
    if not user:
        raise credentials_exception
    return user


# -----------------------
# Vérifier le rôle
# -----------------------
ROLE_HIERARCHY = {
    RoleEnum.admin: 3,
    RoleEnum.operateur: 2,
    RoleEnum.visiteur: 1,
}

def require_role(minimum: RoleEnum):
    def _checker(user=Depends(get_current_user)):
        if ROLE_HIERARCHY[user.role] < ROLE_HIERARCHY[minimum]:
            raise HTTPException(
                status_code=403,
                detail="Permissions insuffisantes"
            )
        return user
    return _checker

# -----------------------
# Authentification de l'utilisateur
# -----------------------
@router.post("/token", response_model=TokenResponse)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    session: Session = Depends(get_session)
):
    user = session.exec(select(User).where(User.login == form_data.username)).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=401,
            detail="Identifiants invalides"
        )

    token = create_access_token({"sub": user.login})
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        login=user.login,
        role=user.role,
        id=user.id
    )