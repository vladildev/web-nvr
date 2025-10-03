from pydantic import BaseModel
from typing import Optional, Literal
from models import RoleEnum

# ======================
# 🔐 UTILISATEURS
# ======================
class NewUser(BaseModel):
    login: str
    password: str
    role: RoleEnum

class UpdateUser(BaseModel):
    login: Optional[str] = None
    password: Optional[str] = None  
    role: RoleEnum

class UserLogin(BaseModel):
    login: str
    password: str

class UserRead(BaseModel):
    id: int
    login: str
    role: str

    model_config = {
        "from_attributes": True
    }

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    login: str
    role: str
    id: int

# ======================
# 🗺 SITES
# ======================

class NewSite(BaseModel):
    name: str
    type: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class SiteRead(NewSite):
    id: int

    model_config = {
        "from_attributes": True
    }

# ======================
# 📷 CAMERAS
# ======================

class NewCamera(BaseModel):
    name: str
    ip: str
    cam_url: str
    custom_rtsp: bool
    rtsp_url_primary: str
    rtsp_url_secondary: Optional[str] = None
    site_id: Optional[int] = None
    auth: bool
    username: Optional[str] = None
    password: Optional[str] = None
    port: Optional[int] = None
    brand: Optional[str] = None
    model: Optional[str] = None

class CameraRead(NewCamera):
    id: int

    model_config = {
        "from_attributes": True
    }
