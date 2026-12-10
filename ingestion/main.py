
import requests
import psycopg2
import os
import xml.etree.ElementTree as ET
from datetime import datetime

DGT_XML_URL = "https://nap.dgt.es/datex2/v3/dgt/SituationPublication/datex2_v37.xml"

DB_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://wildtrack:wildtrack@db:5432/wildtrack"
)

NS = {
    "sit": "http://levelC/schema/3/situation",
    "loc": "http://levelC/schema/3/locationReferencing",
    "com": "http://levelC/schema/3/common",
    "lse": "http://levelC/schema/3/locationReferencingSpanishExtension"
}

TIPOS = {
    "roadMaintenance": "Obras en carretera",
    "accident": "Accidente de tráfico",
    "environmentalObstruction": "Obstáculo en carretera",
    "infrastructureDamageObstruction": "Daños en la carretera",
    "poorEnvironmentConditions": "Condiciones meteorológicas adversas",
    "animalPresenceObstruction": "Presencia de animales",
    "vehicleObstruction": "Vehículo obstaculizando la vía",
    "trafficConditions": "Incidencia de tráfico"
}


def save_to_db(accidents):
    """Actualiza las incidencias activas de la DGT."""

    conn = psycopg2.connect(DB_URL)

    try:
        with conn:
            with conn.cursor() as cur:

                cur.execute("DELETE FROM accidents;")

                cur.executemany(
                    """
                    INSERT INTO accidents
                    (latitude, longitude, description, date)
                    VALUES (%s, %s, %s, %s)
                    """,
                    [
                        (a["lat"], a["lon"], a["desc"], a["date"])
                        for a in accidents
                    ]
                )
    finally:
        conn.close()


def run_ingestion():

    print("🚀 Iniciando ingesta DATEX2 v3.7 DGT...")

    try:
        print("📡 Descargando XML de la DGT...")

        response = requests.get(DGT_XML_URL, timeout=60)
        response.raise_for_status()

        root = ET.fromstring(response.content)

        print("✅ XML descargado correctamente.")

    except Exception as e:
        print(f"❌ Error descargando o procesando XML: {e}")
        return

    accidents = []

    print("🧩 Procesando XML...")

    for record in root.findall(".//sit:situationRecord", NS):

        status = record.findtext(
            ".//com:validityStatus", "", NS
        )

        if status != "active":
            continue

        coordinates = record.find(".//loc:pointCoordinates", NS)

        if coordinates is None:
            continue

        lat = coordinates.findtext("loc:latitude", None, NS)
        lon = coordinates.findtext("loc:longitude", None, NS)

        cause = record.findtext(".//sit:causeType", "", NS)
        road = record.findtext(".//loc:roadName", "", NS)
        municipality = record.findtext(".//lse:municipality", "", NS)
        province = record.findtext(".//lse:province", "", NS)

        description = TIPOS.get(
            cause, cause or "Incidencia de tráfico"
        )

        parts = [
            description,
            road,
            municipality,
            province
        ]

        description = " - ".join(p for p in parts if p)

        if lat and lon:
            try:
                accidents.append({
                    "lat": float(lat),
                    "lon": float(lon),
                    "desc": description,
                    "date": datetime.utcnow()
                })
            except ValueError:
                continue

    print(f"🦺 Encontradas {len(accidents)} incidencias activas.")

    if not accidents:
        print("⚠️ No se encontraron incidencias. Se conservan los datos anteriores.")
        return

    try:
        save_to_db(accidents)
        print(f"✅ Guardadas {len(accidents)} incidencias en PostgreSQL.")

    except Exception as e:
        print(f"❌ Error guardando en base de datos: {e}")
        return

    print(f"⏰ Ingesta completada a las {datetime.now().strftime('%H:%M:%S')}.")


if __name__ == "__main__":
    run_ingestion()
