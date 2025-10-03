from sqlmodel import SQLModel, Field
from sqlalchemy import Column, ForeignKey, Integer
from typing import Optional
from enum import Enum

class Camera(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    ip: str
    cam_url: str
    custom_rtsp: bool = False
    rtsp_url_primary: str
    rtsp_url_secondary: Optional[str] = None
    site_id: Optional[int] = Field(
        default=None,
        sa_column=Column(
            "site_id",
            Integer,
            ForeignKey("site.id", ondelete="SET NULL"),
            nullable=True
        )
    )
    auth: bool = False
    username: Optional[str] = None
    password: Optional[str] = None
    port: Optional[int] = None
    brand: Optional[str] = None
    model: Optional[str] = None

class Site(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    type: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class RoleEnum(str, Enum):
    admin = "admin"
    operateur = "operateur"
    visiteur = "visiteur"
    

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    login: str = Field(index=True, unique=True)
    hashed_password: str
    role: RoleEnum