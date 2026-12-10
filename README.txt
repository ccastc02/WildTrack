wildtrack/
│
├── backend/
│   ├── app/
│   │   ├── main.py          # API principal (FastAPI)
│   │   ├── routes/          # Endpoints (rutas, accidentes, etc.)
│   │   ├── services/        # Lógica de negocio / análisis
│   │   ├── models/          # Esquemas Pydantic / ORM
│   │   └── db/              # Configuración de base de datos
│   └── tests/               # Tests de API
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Mapa, formulario, barra lateral, etc.
│   │   ├── pages/           # Vistas principales
│   │   ├── services/        # Llamadas al backend
│   │   └── assets/          # Imágenes, iconos
│   └── public/
│
├── data/
│   ├── raw/                 # Datos originales o simulados
│   └── processed/           # Datos limpios o transformados
│
├── docker/
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── docker-compose.yml
│
├── docs/
│   └── presentation.pdf     # Presentación del proyecto
│
├── .env.example
├── requirements.txt
├── package.json
└── README.md


# Arrancar todos los contenedores
docker compose -f docker/docker-compose.yml up -d

# Ejecutar la ingesta manual y actualizar las incidencias de la DGT
docker exec -it wildtrack-ingestion python3 /app/main.py

# Detener todos los contenedores sin perder los datos
docker compose -f docker/docker-compose.yml stop