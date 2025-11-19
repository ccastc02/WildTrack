from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import accidents

app = FastAPI(
    title="WildTrack API",
    description="API para detección y registro de accidentes con animales",
    version="1.0.0"
)

# 🌍 Permitir CORS desde el frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Puedes restringirlo luego a tu dominio
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 🧹 Limpieza automática en el arranque del servidor
@app.on_event("startup")
def startup_event():
    try:
        from app.routes.accidents import cleanup_old_accidents
        print("🔄 Ejecutando limpieza automática de accidentes (últimas 24h)...")
        cleanup_old_accidents()
        print("✅ Limpieza completada correctamente.")
    except Exception as e:
        print(f"⚠️ Error durante la limpieza en el arranque: {e}")

# 🚦 Registrar las rutas
app.include_router(accidents.router, prefix="/api", tags=["Accidentes"])

# 📡 Endpoint raíz
@app.get("/")
def root():
    return {"message": "Backend activo ✅", "status": "ok"}
