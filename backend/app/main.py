from fastapi import FastAPI

app = FastAPI(title="WildTrack API", version="0.1.0")

@app.get("/")
def root():
    return {"message": "API de WildTrack operativa 🚗🦌"}