import requests
import psycopg2
import os
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta

DGT_XML_URL = "http://infocar.dgt.es/datex2/dgt/SituationPublication/all/content.xml"
DB_URL = os.getenv("DATABASE_URL", "postgresql://wildtrack:wildtrack@db:5432/wildtrack")

# Palabras clave ampliadas (🐗🦌🐄🐕)
KEYWORDS = [
    "animal", "animales", "fauna", "ganado", "vaca", "oveja", "ovejas", "caballo", "caballos",
    "burro", "burros", "ciervo", "ciervos", "jabalí", "jabalies", "zorro", "zorros",
    "perro", "perros", "gato", "gatos", "corzo", "corzos", "fauna salvaje", "fauna silvestre",
    "fauna en calzada", "animales sueltos", "animales en la vía", "ganado suelto",
    "bestia", "rebaño", "atropello", "animal suelto", "atropello de animal", "obstáculo animal",
]

def clean_old_records():
    """Elimina accidentes de más de 24h"""
    conn = psycopg2.connect(DB_URL)
    cur = conn.cursor()
    cur.execute("DELETE FROM accidents WHERE date < NOW() - INTERVAL '24 hours';")
    deleted = cur.rowcount
    conn.commit()
    cur.close()
    conn.close()
    print(f"🧹 Eliminadas {deleted} incidencias antiguas (>24h).")


def save_to_db(accidents):
    """Guarda los accidentes nuevos"""
    conn = psycopg2.connect(DB_URL)
    cur = conn.cursor()
    for a in accidents:
        cur.execute(
            """
            INSERT INTO accidents (latitude, longitude, description, date)
            VALUES (%s, %s, %s, %s)
            """,
            (a["lat"], a["lon"], a["desc"], a["date"]),
        )
    conn.commit()
    cur.close()
    conn.close()


def run_ingestion():
    print("🚀 Iniciando ingesta DATEX2 DGT (solo accidentes con animales)...")

    try:
        print("📡 Descargando XML de la DGT...")
        response = requests.get(DGT_XML_URL, timeout=60)
        response.raise_for_status()
    except Exception as e:
        print(f"❌ Error descargando XML: {e}")
        return

    print("✅ XML descargado correctamente.")
    root = ET.fromstring(response.content)
    ns = {"d": "http://datex2.eu/schema/2/2_0"}

    accidents = []

    print("🧩 Procesando XML...")

    for record in root.findall(".//d:situationRecord", ns):
        # Tipo de incidencia (p.ej. AnimalPresenceObstruction)
        record_type = record.attrib.get("{http://www.w3.org/2001/XMLSchema-instance}type", "").lower()

        # Texto de descripción o comentario
        text = (
            (record.findtext(".//d:generalPublicComment/d:value", "", ns) + " " +
             record.findtext(".//d:locationDescriptor", "", ns))
            .strip().lower()
        )

        # Combinamos tipo + texto para buscar palabras clave
        combined = f"{record_type} {text}"

        # Solo aceptamos si contiene una palabra clave
        if not any(k in combined for k in KEYWORDS):
            continue

        lat = record.findtext(".//d:latitude", None, ns)
        lon = record.findtext(".//d:longitude", None, ns)

        if lat and lon:
            desc = text or record_type or "Incidencia animal"
            accidents.append({
                "lat": float(lat),
                "lon": float(lon),
                "desc": desc.capitalize(),
                "date": datetime.utcnow(),
            })

    print(f"🦺 Encontradas {len(accidents)} incidencias con animales.")

    if not accidents:
        print("ℹ️ No hay incidencias de animales para guardar.")
        return

    # Limpiar registros antiguos antes de guardar
    clean_old_records()

    try:
        save_to_db(accidents)
        print(f"✅ Guardadas {len(accidents)} incidencias nuevas en la base de datos.")
    except Exception as e:
        print(f"⚠️ Error guardando en base de datos: {e}")

    print(f"⏰ Ingesta completada a las {datetime.now().strftime('%H:%M:%S')}.")


if __name__ == "__main__":
    run_ingestion()
