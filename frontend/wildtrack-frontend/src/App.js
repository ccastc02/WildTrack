import React from "react";
import "./App.css";
import MapView from "./components/MapView";

function App() {
  return (
    <div className="app-container">
      <header>
        <h1>🐾 WildTrack — Mapa de accidentes</h1>
        <div className="header-separator"></div>
         <p className="subtitle">
          Visualiza incidencias y accidentes en carretera en tiempo real 🚗🦌🚧
         </p>
      </header>
      <MapView /> {/* 👈 aquí se carga el mapa con buscador y rutas */}
    </div>
  );
}

export default App;
