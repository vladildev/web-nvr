import logging

logging.basicConfig()
logging.getLogger('sqlalchemy.engine.Engine').disabled = True

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from sqlmodel import SQLModel

from db import engine
from routes import users, sites, cameras, auth

from services.go2rtc import add_stream, delete_stream, get_stream_status

# --- CORS ---
app = FastAPI(root_path="/api", title="NVR Backend API", version="1.0.0")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # À restreindre en prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- DB Initialisation ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Création des tables
    try:
        SQLModel.metadata.create_all(engine)
        logging.info("Tables created successfully.")
    except Exception as e:
        logging.error(f"Error creating tables: {e}")
        raise
    # Création de l'admin par défaut
    from utils import create_default_admin
    create_default_admin()
    yield

app.router.lifespan_context = lifespan

# --- ROUTES ---
app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(users.router, prefix="/users", tags=["Users"])
app.include_router(sites.router, prefix="/sites", tags=["Sites"])
app.include_router(cameras.router, prefix="/cameras", tags=["Cameras"])

# --- Root ---
@app.get("/")
def root():
    return {"message": "Backend NVR OK"}

# --- UVICORN EXECUTION ---
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="192.168.88.100", port=8000, reload=True)
