from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import accidents

app = FastAPI()

# Permitir CORS desde el frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 🧹 Limpieza automática en el arranque del servidor
@app.on_event("startup")
def startup_event():
    try:
        from app.routes.accidents import cleanup_old_accidents
        print("🔄 Ejecutando limpieza automática al iniciar el backend...")
        cleanup_old_accidents()
    except Exception as e:
        print(f"⚠️ Error al ejecutar la limpieza en el arranque: {e}")

# Registrar las rutas
app.include_router(accidents.router, prefix="/api", tags=["Accidents"])

@app.get("/")
def root():
    return {"message": "Backend activo ✅"}
