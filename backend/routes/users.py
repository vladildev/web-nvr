from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List
from routes.auth import get_current_user, require_role
from db import get_session
from models import User, RoleEnum
from schemas import NewUser, UserRead, UpdateUser
from utils import hash_password
from config import DEFAULT_ADMIN_LOGIN

router = APIRouter()

# Liste des utilisateurs (admin only)
@router.get("", response_model=List[UserRead])
def list_users(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("admin"))
):
    """
    Récupère la liste de tous les utilisateurs.
    Seuls les administrateurs peuvent accéder à cette route.
    """

    return session.exec(select(User)).all()

# Ajouter un utilisateur (admin only)
@router.post("", response_model=UserRead)
def create_user(
    user_data: NewUser,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("admin"))
):
    """
    Crée un nouvel utilisateur.
    L'utilisateur doit être un administrateur pour ajouter d'autres utilisateurs.
    """

    if session.exec(select(User).where(User.login == user_data.login)).first():
        raise HTTPException(status_code=400, detail="Login déjà utilisé")
    if user_data.role and user_data.role not in RoleEnum:
        raise HTTPException(status_code=400, detail="Rôle invalide")

    user = User(
        login=user_data.login,
        hashed_password=hash_password(user_data.password),
        role=user_data.role
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return user

# Modifier un utilisateur (admin only)
@router.put("/{user_id}", response_model=UserRead)
def update_user(
    user_id: int,
    user_data: UpdateUser,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("admin"))
):
    """
    Met à jour les informations d'un utilisateur.
    Seuls les administrateurs peuvent modifier les utilisateurs.
    """

    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    if user_data.role and user_data.role not in RoleEnum:
        raise HTTPException(status_code=400, detail="Rôle invalide")
    if user_id == current_user.id:
        if user_data.role and user_data.role != RoleEnum.admin:
            raise HTTPException(status_code=403, detail="Vous ne pouvez pas changer le rôle du 'admin'")


    if user_data.login:
        existing_user = session.exec(select(User).where(User.login == user_data.login)).first()
        if existing_user and existing_user.id != user_id:
            raise HTTPException(status_code=400, detail="Login déjà utilisé")

        user.login = user_data.login

    if user_data.password:
        user.hashed_password = hash_password(user_data.password)

    if user_data.role:
        user.role = user_data.role

    session.add(user)
    session.commit()
    session.refresh(user)
    return user

# Supprimer un utilisateur (admin only)
@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("admin"))
):
    """
    Supprime un utilisateur.
    Seuls les administrateurs peuvent supprimer des utilisateurs.
    """

    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    if user.login == current_user.login:
        raise HTTPException(status_code=403, detail="Vous ne pouvez pas supprimer votre propre compte")
    if user.login == DEFAULT_ADMIN_LOGIN:
        raise HTTPException(status_code=403, detail="Vous ne pouvez pas supprimer l'administrateur principal")

    session.delete(user)
    session.commit()
    return {"status": "Utilisateur supprimé", "user_id": user_id}


# Moi (utilisateur connecté)
@router.get("/me", response_model=UserRead)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user
