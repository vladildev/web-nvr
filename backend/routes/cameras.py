from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlmodel import Session, select
from models import Camera, Site
from schemas import NewCamera, CameraRead, SiteRead
from db import get_session
from routes.auth import get_current_user, require_role
from services.go2rtc import add_stream, delete_stream, get_stream_status, get_snapshot
from fastapi import Body
from cachetools import TTLCache
from io import BytesIO
from config import MAX_TIME_CACHE_MULTIVUE

# TTLCache: max 100 items, TTL = 10 seconds
snapshot_cache = TTLCache(maxsize=100, ttl=MAX_TIME_CACHE_MULTIVUE)

router = APIRouter()

@router.get("", response_model=list[CameraRead])
def get_cameras(session: Session = Depends(get_session), current_user = Depends(get_current_user)):
    """
    Récupérer la liste de toutes les caméras.
    """
    return session.exec(select(Camera).order_by(Camera.site_id)).all()

@router.get("/{camera_id}", response_model=CameraRead)
def get_camera(camera_id: str, session: Session = Depends(get_session), current_user = Depends(get_current_user)):
    """
    Récupérer une caméra par son ID.
    """
    camera = session.get(Camera, camera_id)
    if not camera:
        raise HTTPException(status_code=404, detail=f"Caméra avec l'ID {camera_id} n'existe pas.")
    return camera

@router.get("/{camera_id}/site", response_model=SiteRead)
def get_site_by_camera_id(camera_id: str, session: Session = Depends(get_session), current_user = Depends(get_current_user)):
    """
    Récupérer le site associé à une caméra par son ID.
    """
    camera = session.get(Camera, camera_id)
    if not camera:
        raise HTTPException(status_code=404, detail=f"Caméra avec l'ID {camera_id} n'existe pas.")
    
    site = session.get(Site, camera.site_id)
    if not site:
        raise HTTPException(status_code=404, detail=f"Site avec l'ID {camera.site_id} n'existe pas.")
    
    return site

@router.post("", response_model=CameraRead)
def add_camera(newCamera: NewCamera, session: Session = Depends(get_session), current_user = Depends(require_role("operateur"))):
    """
    Ajouter une nouvelle caméra.
    """
    # Validate newCamera data if necessary
    if not newCamera.ip or not newCamera.rtsp_url_primary:
        raise HTTPException(status_code=400, detail="Les champs IP et URL RTSP sont obligatoires.")
    if newCamera.site_id is None:
        raise HTTPException(status_code=400, detail="L'ID du site est obligatoire.")
    
    # Check if the site ID exists
    site_exists = session.exec(select(Site).where(Site.id == newCamera.site_id)).first()
    if not site_exists:
        raise HTTPException(status_code=404, detail=f"Site avec l'ID {newCamera.site_id} n'existe pas.")
    
    # Create the camera
    camera = Camera.from_orm(newCamera)

    # Add the camera to the session and commit
    session.add(camera)
    session.commit()
    session.refresh(camera)

     # Ajout à Go2RTC
    try:
        add_stream(camera.id, camera.rtsp_url_primary, "primary", camera.auth)
        if camera.rtsp_url_secondary:
            add_stream(camera.id, camera.rtsp_url_secondary, "secondary", camera.auth)
    except Exception as e:
        # rollback optionnel selon ta stratégie
        session.delete(camera)
        session.commit()
        delete_stream(camera.id, "primary")
        delete_stream(camera.id, "secondary")
        raise HTTPException(status_code=500, detail=f"Caméra créée mais erreur avec Go2RTC : {e}")

    return camera

@router.delete("/{camera_id}")
def delete_camera(camera_id: str, session: Session = Depends(get_session), current_user = Depends(require_role("operateur"))):
    """
    Supprimer une caméra par son ID (base de données + Go2RTC).
    Si la suppression Go2RTC échoue, rollback complet.
    """
    old_camera = session.get(Camera, camera_id)
    if not old_camera:
        raise HTTPException(status_code=404, detail=f"Caméra avec l'ID {camera_id} n'existe pas.")

    # Stockage des anciennes infos pour rollback si besoin
    backup_primary = old_camera.rtsp_url_primary
    backup_secondary = old_camera.rtsp_url_secondary

    try:
        # Suppression de la caméra en BDD
        session.delete(old_camera)
        session.commit()

        # Suppression du flux dans Go2RTC
        delete_stream(camera_id, "primary")
        if backup_secondary:
            delete_stream(camera_id, "secondary")

        return {"status": "ok", "camera_id": camera_id}

    except Exception as e:
        # Rollback BDD
        session.add(old_camera)
        session.commit()

        # Rollback Go2RTC
        add_stream(camera_id, backup_primary, "primary")
        if backup_secondary:
            add_stream(camera_id, backup_secondary, "secondary")

        raise HTTPException(status_code=500, detail=f"Erreur lors de la suppression de la caméra : {str(e)}")


@router.put("/{camera_id}", response_model=CameraRead)
def update_camera(
    camera_id: str,
    updateCamera: NewCamera,
    session: Session = Depends(get_session),
    current_user = Depends(require_role("operateur")),
):
    existing_camera = session.get(Camera, camera_id)
    if not existing_camera:
        raise HTTPException(status_code=404, detail=f"Caméra avec l'ID {camera_id} n'existe pas.")

    if not updateCamera.ip or not updateCamera.rtsp_url_primary:
        raise HTTPException(status_code=400, detail="Les champs IP et URL RTSP sont obligatoires.")
    if updateCamera.site_id is None:
        raise HTTPException(status_code=400, detail="L'ID du site est obligatoire.")

    if not session.get(Site, updateCamera.site_id):
        raise HTTPException(status_code=404, detail=f"Site avec l'ID {updateCamera.site_id} n'existe pas.")

    # 🟡 Étape 1 : Sauvegarde de l'ancien état
    previous_rtsp_primary = existing_camera.rtsp_url_primary
    previous_rtsp_secondary = existing_camera.rtsp_url_secondary
    previous_data = existing_camera.dict()

    # 🟡 Étape 2 : Modifie les champs localement
    for key, value in updateCamera.dict().items():
        setattr(existing_camera, key, value)

    try:
        # 🟡 Étape 3 : Essai d'ajout des flux dans Go2RTC
        delete_stream(camera_id, "primary")
        add_stream(camera_id, existing_camera.rtsp_url_primary, "primary")

        if previous_rtsp_secondary or existing_camera.rtsp_url_secondary:
            delete_stream(camera_id, "secondary")
            if existing_camera.rtsp_url_secondary:
                add_stream(camera_id, existing_camera.rtsp_url_secondary, "secondary")

        # 🟢 Étape 4 : Si tout OK, on valide en BDD
        session.commit()
        session.refresh(existing_camera)

    except Exception as stream_error:
        # 🔴 Rollback complet
        session.rollback()

        try:
            # Restauration ancienne config dans Go2RTC
            if previous_rtsp_primary:
                add_stream(camera_id, previous_rtsp_primary, "primary")
            if previous_rtsp_secondary:
                add_stream(camera_id, previous_rtsp_secondary, "secondary")
        except Exception as restore_error:
            # Double erreur (à logger)
            raise HTTPException(status_code=500, detail=f"Échec Go2RTC & rollback partiel : {restore_error}")

        raise HTTPException(status_code=500, detail=f"Erreur Go2RTC : {stream_error}")

    return existing_camera


@router.post("/test", response_model=dict)
def test_stream(flux_rtsp: str = Body(..., embed=True), session: Session = Depends(get_session), current_user = Depends(require_role("visiteur"))):
    """
    Tester si un flux RTSP est actif.
    Le flux RTSP doit être envoyé dans le corps de la requête JSON sous la clé 'flux_rtsp'.
    """
    # Vérifier si le flux RTSP est fourni
    if not flux_rtsp:
        raise HTTPException(status_code=400, detail="Le champ 'flux_rtsp' est requis dans le corps de la requête.")
    add_stream(flux_rtsp, flux_rtsp, "temp")  # Add the stream to go2rtc
    try:
        status = get_stream_status(flux_rtsp, "temp")
        return status
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la vérification du flux : {str(e)}")
    finally:
        delete_stream(flux_rtsp, "temp")

@router.get("/{camera_id}/snapshot")
def get_camera_snapshot(camera_id: str, session: Session = Depends(get_session), current_user = Depends(require_role("visiteur"))):
    """
    Récupérer un snapshot d'une caméra.
    """
    camera = session.get(Camera, camera_id)

    if not camera:
        raise HTTPException(status_code=404, detail=f"Caméra avec l'ID {camera_id} n'existe pas.")

    cache_key = f"{camera_id}_cache"

    # Vérifier le cache pour le snapshot
    if cache_key in snapshot_cache:
        return StreamingResponse(BytesIO(snapshot_cache[cache_key]), media_type="image/jpeg")

    flux = "secondary" if camera.rtsp_url_secondary else "primary"

    try:
        snapshot = get_snapshot(str(camera.id), flux, width="380", height="192")
        if not snapshot:
            snapshot = snapshot = get_snapshot(str(camera.id), "primary", width="380", height="192")
        if not snapshot:
            raise HTTPException(status_code=404, detail="Snapshot non trouvé ou flux inactif.")
        
        snapshot_cache[cache_key] = snapshot
        return StreamingResponse(BytesIO(snapshot), media_type="image/jpeg")
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Snapshot non trouvé ou flux inactif : {str(e)}")