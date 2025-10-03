import requests
from fastapi import HTTPException
from utils import encode_rtsp_credentials
GOTORTC_API_URL = "http://go2rtc:1984/go2rtc/api"

def add_stream(id: str, lien_rtsp: str, flux: str = "primary", auth: bool = True) -> None:
    """
    Ajouter un flux à go2rtc.

    :param name: Nom du flux
    :param url: URL du flux
    :param flux: Type de flux (par défaut "primary")
    :raises HTTPException: Si l'ajout échoue
    """
    encoded_rtsp_url = encode_rtsp_credentials(lien_rtsp)
    print(encoded_rtsp_url)
    if not encoded_rtsp_url:
        raise HTTPException(status_code=400, detail="URL RTSP invalide ou encodage échoué")

    params = {
        "src": encoded_rtsp_url,
        "name": f"{id}_{flux}"
    }
    try:
        response = requests.put(f"{GOTORTC_API_URL}/streams", params=params)
        response.raise_for_status()
    except requests.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de l'ajout du flux : {str(e)}") from e

def delete_stream(id: str, flux: str = "primary") -> None:
    """
    Supprimer un flux de go2rtc.

    :param id: ID du flux
    :param flux: Type de flux (par défaut "primary")
    :raises HTTPException: Si la suppression échoue
    """
    params = {
        "src": f"{id}_{flux}"
    }
    try:
        response = requests.delete(f"{GOTORTC_API_URL}/streams", params=params)
        response.raise_for_status()
    except requests.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la suppression du flux : {str(e)}") from e

def get_stream_status(id: str, flux: str = "primary") -> dict:
    """
    Vérifier si un flux est actif dans go2rtc.

    :param id: ID du flux
    :param flux: Type de flux (par défaut "primary")
    :return: True si le flux est actif, False sinon
    :raises HTTPException: Si la requête échoue
    """
    params = {
        "src": f"{id}_{flux}",
        "video": "all"
    }
    try:
        response = requests.get(f"{GOTORTC_API_URL}/streams", params=params)
        if response.status_code == 404:
            # Si le flux n'existe pas, on le considère comme inactif
            return {
                "status": False,
                "description": "Flux non trouvé dans go2rtc",
                "url": None
            }
        elif response.status_code == 500:
            return {
                "status": False,
                "description": "Le flux n'est pas actif",
                "url": None
            }
        response.raise_for_status()
        data = response.json()
        url = data.get("producers", [{}])[0].get("url")
        if not url:
            return {
                "status": False,
                "description": "Flux inactif",
                "url": None
            }
        codec = (data.get("producers", [{}])[0].get("receivers", [{}])[0].get("codec", {}).get("codec_name", "").lower())

        if "265" in codec or "h265" in codec or "hevc" in codec:
            # Si le codec est H265, on retourne un message spécifique
            return {
                "status": False,
                "description": "Flux actif mais l'encodage H265 n'est pas supporté par tous les navigateurs. Risque d'erreur d'affichage.",
                "url": url
            }
        return {
            "status": True,
            "description": "Flux actif",
            "url": url
        }
    except requests.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la vérification du flux : {str(e)}") from e

def restart_deamon() -> None:
    """
    Redémarrer le démon go2rtc.
    
    :raises HTTPException: Si le redémarrage échoue
    """
    try:
        response = requests.post(f"{GOTORTC_API_URL}/restart")
        response.raise_for_status()
    except requests.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors du redémarrage du démon : {str(e)}") from e

def get_snapshot(id: str, flux: str = "secondary", width: str = "380", height: str = "192") -> bytes:
    """
    Récupérer un snapshot d'un flux dans go2rtc.

    :param id: ID du flux
    :param flux: Type de flux (par défaut "primary")
    :param width: Largeur du snapshot (par défaut "380")
    :param height: Hauteur du snapshot (par défaut "192")
    :param timestamp: Timestamp du snapshot (par défaut "now")
    :return: Les données du snapshot
    :raises HTTPException: Si la récupération échoue
    """
    params = {
        "src": f"{id}_{flux}",
        "width": width,
        "height": height
    }
    try:
        response = requests.get(f"{GOTORTC_API_URL}/frame.jpeg", params=params)
        response.raise_for_status()
        return response.content
    except requests.HTTPError as e:
        raise HTTPException(status_code=response.status_code, detail=f"{str(e)}")
    except requests.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Erreur de connexion à Go2RTC : {str(e)}")
