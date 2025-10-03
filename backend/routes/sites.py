from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from models import Site, Camera
from schemas import NewSite, SiteRead
from db import get_session
from routes.auth import get_current_user, require_role

router = APIRouter()

@router.get("", response_model=list[SiteRead])
def get_sites(session: Session = Depends(get_session), current_user = Depends(get_current_user)):
    """
    Récupérer la liste de tous les sites.
    """
    return session.exec(select(Site).order_by(Site.name)).all()

@router.get("/{site_id}", response_model=SiteRead)
def get_site(site_id: str, session: Session = Depends(get_session), current_user = Depends(get_current_user)):
    """
    Récupérer un site par son ID.
    """
    site = session.get(Site, site_id)
    if not site:
        raise HTTPException(status_code=404, detail=f"Le site avec l'ID {site_id} n'existe pas.")
    return site

@router.get("/type/{type}", response_model=list[SiteRead])
def get_sites_by_type(type: str, session: Session = Depends(get_session), current_user = Depends(get_current_user)):
    """
    Récupérer la liste des sites par type.
    """
    sites = session.exec(select(Site).where(Site.type == type)).all()
    if not sites:
        raise HTTPException(status_code=404, detail=f"Aucun site trouvé avec le type {type}.")
    return sites

@router.post("", response_model=SiteRead)
def add_site(newSite: NewSite, session: Session = Depends(get_session), current_user = Depends(require_role("operateur"))):
    """
    Ajouter un nouveau site.
    """
    # Valider les données du site si nécessaire
    if not newSite.name or not newSite.type:
        raise HTTPException(status_code=400, detail="Les champs 'nom' et 'type' sont obligatoires.")
    if newSite.latitude and not (-90 <= newSite.latitude <= 90):
        raise HTTPException(status_code=400, detail="Valeur de latitude invalide.")
    if newSite.longitude and not (-180 <= newSite.longitude <= 180):
        raise HTTPException(status_code=400, detail="Valeur de longitude invalide.")

    # Vérifier si un site avec le même nom existe déjà
    existing_site = session.exec(select(Site).where(Site.name == newSite.name)).first()
    if existing_site:
        raise HTTPException(status_code=400, detail="Un site avec ce nom existe déjà.")
    # Créer le site
    site = Site.from_orm(newSite)
        
    # Ajouter le site à la session et valider
    session.add(site)
    session.commit()
    session.refresh(site)
    return site

@router.delete("/{site_id}")
def delete_site(site_id: str, session: Session = Depends(get_session), current_user = Depends(require_role("operateur"))):
    oldSite = session.get(Site, site_id)
    if not oldSite:
        raise HTTPException(status_code=404, detail=f"Le site avec l'ID {site_id} n'existe pas.")
    
    session.delete(oldSite)
    session.commit()
    return {"status": "site supprimé", "site_id": site_id}

@router.put("/{site_id}", response_model=SiteRead)
def update_site(site_id: str, updateSite: NewSite, session: Session = Depends(get_session), current_user = Depends(require_role("operateur"))):
    """
    Mettre à jour un site existant.
    """
    existing_site = session.get(Site, site_id)
    if not existing_site:
        raise HTTPException(status_code=404, detail=f"Le site avec l'ID {site_id} n'existe pas.")
    
    # Valider les données du site si nécessaire
    if not updateSite.name and not updateSite.type:
        raise HTTPException(status_code=400, detail="Au moins un champ 'nom' ou 'type' doit être fourni.")
    if updateSite.latitude and not (-90 <= updateSite.latitude <= 90):
        raise HTTPException(status_code=400, detail="Valeur de latitude invalide.")
    if updateSite.longitude and not (-180 <= updateSite.longitude <= 180):
        raise HTTPException(status_code=400, detail="Valeur de longitude invalide.")
    # Vérifier si le nouveau nom existe déjà pour un autre site
    if updateSite.name != existing_site.name:
        existing_site_with_name = session.exec(select(Site).where(Site.name == updateSite.name)).first()
        if existing_site_with_name:
            raise HTTPException(status_code=400, detail="Un site avec ce nom existe déjà.")
    
    # Mettre à jour les champs du site
    for key, value in updateSite.dict().items():
        setattr(existing_site, key, value)
    
    session.commit()
    session.refresh(existing_site)
    return existing_site