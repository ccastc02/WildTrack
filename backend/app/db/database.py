from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os

# Datos de conexión (deben coincidir con los del docker-compose.yml)
DB_USER = os.getenv("POSTGRES_USER", "wildtrack")
DB_PASSWORD = os.getenv("POSTGRES_PASSWORD", "wildtrack")
DB_HOST = os.getenv("POSTGRES_HOST", "db")  # nombre del servicio docker
DB_NAME = os.getenv("POSTGRES_DB", "wildtrack")

SQLALCHEMY_DATABASE_URL = f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}/{DB_NAME}"

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()
