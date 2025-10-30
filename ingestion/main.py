import time
import os
import psycopg2

def connect_to_db():
    """Conecta a la base de datos PostgreSQL usando la variable de entorno DATABASE_URL."""
    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        print("❌ No se ha encontrado la variable DATABASE_URL.")
        return None

    try:
        conn = psycopg2.connect(db_url)
        print("✅ Conexión a la base de datos establecida correctamente.")
        return conn
    except Exception as e:
        print(f"⚠️ Error al conectar con la base de datos: {e}")
        return None


def simulate_ingestion():
    """Simula un proceso de ingesta de datos."""
    print("🚀 Iniciando proceso de ingesta de datos (simulado)...")
    time.sleep(2)
    print("📥 Descargando datos...")
    time.sleep(2)
    print("🧹 Procesando información...")
    time.sleep(2)
    print("💾 Guardando datos en la base de datos (simulado)...")
    time.sleep(2)
    print("✅ Ingesta completada con éxito.")


if __name__ == "__main__":
    print("🐍 Iniciando contenedor de ingesta WildTrack...")
    conn = connect_to_db()

    if conn:
        simulate_ingestion()
        conn.close()
        print("🔒 Conexión cerrada.")
    else:
        print("❗ No se pudo conectar a la base de datos. Finalizando proceso.")

    print("🛑 Contenedor de ingesta finalizado.")
