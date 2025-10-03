from sqlmodel import SQLModel, create_engine, Session
import os
from config import DATABASE_URL

engine = create_engine(DATABASE_URL, echo=False)

# Création de la session SQLAlchemy
def get_session():
    with Session(engine) as session:
        yield session
