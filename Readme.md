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

