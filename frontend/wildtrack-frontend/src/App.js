import React from "react";
import "./App.css";
import MapView from "./components/MapView";

function App() {
  return (
    <div className="app-container">
      <header>
        <h1>🐾 WildTrack — Mapa de accidentes</h1>
      </header>
      <MapView /> {/* 👈 aquí se carga el mapa con buscador y rutas */}
    </div>
  );
}

export default App;
