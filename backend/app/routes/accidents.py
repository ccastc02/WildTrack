from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import psycopg2
import os
from datetime import datetime
from fastapi import FastAPI

router = APIRouter()

class Accident(BaseModel):
    id: int
    lat: float
    lng: float
    description: str
    date: datetime | None = None


def get_db_connection():
    """Crea la conexión con la base de datos PostgreSQL."""
    conn = psycopg2.connect(
        host=os.getenv("POSTGRES_HOST", "db"),
        dbname=os.getenv("POSTGRES_DB", "wildtrack"),
        user=os.getenv("POSTGRES_USER", "wildtrack"),
        password=os.getenv("POSTGRES_PASSWORD", "wildtrack")
    )
    return conn


def cleanup_old_accidents():
    """Elimina accidentes con más de 24h de antigüedad."""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("""
            DELETE FROM accidents
            WHERE date < NOW() - INTERVAL '24 hours';
        """)
        deleted = cur.rowcount
        conn.commit()
        cur.close()
        conn.close()
        print(f"🧹 Limpieza completada: {deleted} accidentes antiguos eliminados.")
    except Exception as e:
        print(f"⚠️ Error limpiando accidentes antiguos: {e}")


@router.get("/accidents", response_model=list[Accident])
def get_recent_accidents():
    """Devuelve los accidentes de las últimas 24 horas (tras limpiar los viejos)."""
    try:
        cleanup_old_accidents()  # Limpieza antes de devolver resultados

        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT id, latitude, longitude, description, date
            FROM accidents
            WHERE date >= NOW() - INTERVAL '24 hours'
            ORDER BY date DESC;
        """)
        rows = cur.fetchall()
        cur.close()
        conn.close()

        return [
            {
                "id": r[0],
                "lat": r[1],
                "lng": r[2],
                "description": r[3],
                "date": r[4]
            }
            for r in rows
        ]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
