import os
import subprocess
from app.routes.accidents import cleanup_old_accidents

print("🔄 Iniciando backend WildTrack...")
print("🧹 Ejecutando limpieza de accidentes antiguos (más de 24h)...")

try:
    cleanup_old_accidents()
    print("✅ Limpieza completada correctamente.")
except Exception as e:
    print(f"⚠️ Error durante la limpieza: {e}")

# Lanzar FastAPI con Uvicorn
print("🚀 Iniciando servidor FastAPI...")
subprocess.run([
    "uvicorn", "app.main:app",
    "--host", "0.0.0.0",
    "--port", "8000"
])
