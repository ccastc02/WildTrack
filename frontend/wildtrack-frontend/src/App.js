import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "./App.css";

// Icono personalizado para los accidentes
const accidentIcon = new L.Icon({
  iconUrl:
    "https://cdn-icons-png.flaticon.com/512/854/854878.png",
  iconSize: [35, 35],
  iconAnchor: [17, 34],
  popupAnchor: [0, -30],
});

function App() {
  const [accidents, setAccidents] = useState([]);

  useEffect(() => {
    const dummyData = [
      { id: 1, lat: 42.6, lon: -5.57, description: "Ciervo atropellado" },
      { id: 2, lat: 42.65, lon: -5.55, description: "Zorro en la vía" },
      { id: 3, lat: 42.63, lon: -5.58, description: "Corzo en carretera" },
    ];
    setAccidents(dummyData);
  }, []);

  return (
    <div className="app-container">
      <header>
        <h1>🐾 WildTrack — Mapa de accidentes</h1>
      </header>

      <div className="map-container">
        <MapContainer
          center={[42.6, -5.57]}
          zoom={12}
          scrollWheelZoom={true}
          style={{ height: "75vh", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {accidents.map((a) => (
            <Marker
              key={a.id}
              position={[a.lat, a.lon]}
              icon={accidentIcon}
            >
              <Popup>
                <strong>{a.description}</strong>
                <br />
                ({a.lat.toFixed(3)}, {a.lon.toFixed(3)})
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}

export default App;
