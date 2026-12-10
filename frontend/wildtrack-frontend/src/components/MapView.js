
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  GoogleMap,
  Marker,
  InfoWindow,
  DirectionsRenderer,
  Autocomplete,
  useLoadScript,
} from "@react-google-maps/api";
import "./MapView.css";

const libraries = ["places"];
const center = { lat: 42.6, lng: -5.57 };

// Clasificación de incidencias DATEX2
const getAccidentType = (description = "") => {
  const desc = (description || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (/animal|jabal[ií]|ciervo/.test(desc)) {
    return {
      title: "Presencia de animales",
      icon: "/icons/animal.png",
    };
  }

  if (/accidente|accident|colision/.test(desc)) {
    return {
      title: "Accidente de tráfico",
      icon: "/icons/vehicle.png",
    };
  }

  if (/obras|constructionworks|roadworks|roadmaintenance/.test(desc)) {
    return {
      title: "Obras en carretera",
      icon: "/icons/construction.png",
    };
  }

  if (/meteorolog|clima|nieve|hielo|niebla|lluvia|viento|granizo|weather|poorenvironmentconditions/.test(desc)) {
    return {
      title: "Condiciones meteorológicas adversas",
      icon: "/icons/weather.png",
    };
  }

  if (/vehiculo|vehicleobstruction|vehicle/.test(desc)) {
    return {
      title: "Vehículo obstaculizando la vía",
      icon: "/icons/vehicle.png",
    };
  }

  if (/obstaculo|obstruccion|obstruction|desprendimiento|rockfalls/.test(desc)) {
    return {
      title: "Obstáculo en carretera",
      icon: "/icons/obstacle.png",
    };
  }

  if (/retencion|congestion|trafico|abnormaltraffic|networkmanagement/.test(desc)) {
    return {
      title: "Retenciones o incidencias de tráfico",
      icon: "/icons/traffic.png",
    };
  }

  return {
    title: "Incidencia en carretera",
    icon: "/icons/default.png",
  };
};

function MapView() {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
    libraries,
  });

  const [allAccidents, setAllAccidents] = useState([]);
  const [visibleAccidents, setVisibleAccidents] = useState([]);
  const [directions, setDirections] = useState(null);
  const [travelInfo, setTravelInfo] = useState(null);
  const [showNoAccidentsMsg, setShowNoAccidentsMsg] = useState(false);
  const [selectedAccident, setSelectedAccident] = useState(null);

  const originRef = useRef();
  const destinationRef = useRef();

  // Obtener las incidencias desde el backend
  useEffect(() => {
    fetch("http://localhost:8000/api/accidents")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setAllAccidents(data);
          setVisibleAccidents(data);
        }
      })
      .catch((err) =>
        console.error("Error cargando accidentes:", err)
      );
  }, []);

  // Calcular distancia entre dos coordenadas (Haversine)
  const getDistanceKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  // Filtrar incidencias cercanas a los puntos de la ruta
  const filterAccidentsInRoute = useCallback((route) => {
    if (!route || !route.overview_path) return;

    const path = route.overview_path;

    const filtered = allAccidents.filter((acc) =>
      path.some(
        (point) =>
          getDistanceKm(
            acc.lat,
            acc.lng,
            point.lat(),
            point.lng()
          ) < 1
      )
    );

    setVisibleAccidents(filtered);
    setShowNoAccidentsMsg(filtered.length === 0);
  }, [allAccidents]);

  // Calcular ruta mediante Google Maps
  const calculateRoute = useCallback(async () => {
    if (!originRef.current.value || !destinationRef.current.value) {
      alert("Introduce origen y destino");
      return;
    }

    const directionsService =
      new window.google.maps.DirectionsService();

    try {
      const result = await directionsService.route({
        origin: originRef.current.value,
        destination: destinationRef.current.value,
        travelMode: window.google.maps.TravelMode.DRIVING,
      });

      setDirections(result);
      setSelectedAccident(null);

      const route = result.routes[0].legs[0];

      setTravelInfo({
        distance: route.distance.text,
        duration: route.duration.text,
      });

      filterAccidentsInRoute(result.routes[0]);

    } catch (error) {
      alert("No se pudo calcular la ruta.");
      console.error(error);
    }
  }, [filterAccidentsInRoute]);

  // Limpiar ruta y recuperar todas las incidencias
  const clearRoute = () => {
    setDirections(null);
    setTravelInfo(null);

    originRef.current.value = "";
    destinationRef.current.value = "";

    setVisibleAccidents(allAccidents);
    setShowNoAccidentsMsg(false);
    setSelectedAccident(null);
  };

  if (loadError) return <div>Error cargando el mapa 😢</div>;
  if (!isLoaded) return <div>Cargando mapa...</div>;

  return (
    <div className="map-container">
      <div className="search-panel">
        <Autocomplete>
          <input type="text" placeholder="Origen..." ref={originRef} />
        </Autocomplete>

        <Autocomplete>
          <input type="text" placeholder="Destino..." ref={destinationRef} />
        </Autocomplete>

        <button onClick={calculateRoute}>
          Calcular ruta
        </button>

        <button onClick={clearRoute} className="clear-btn">
          Limpiar
        </button>
      </div>

      {travelInfo && (
        <div className="travel-info">
          <p>
            🕒 <strong>{travelInfo.duration}</strong> — 📏{" "}
            <strong>{travelInfo.distance}</strong>
          </p>
        </div>
      )}

      <GoogleMap
        zoom={7}
        center={center}
        mapContainerStyle={{ height: "85vh", width: "100%" }}
      >
        {/* Marcadores con iconos personalizados */}
        {visibleAccidents.map((a) => (
          <Marker
            key={a.id}
            position={{ lat: a.lat, lng: a.lng }}
            icon={{
              url: getAccidentType(a.description).icon,
              scaledSize: new window.google.maps.Size(35, 35),
            }}
            onClick={() => setSelectedAccident(a)}
          />
        ))}

        {/* Ventana de información de cada incidencia */}
        {selectedAccident && (
          <InfoWindow
            position={{
              lat: selectedAccident.lat,
              lng: selectedAccident.lng,
            }}
            onCloseClick={() => setSelectedAccident(null)}
          >
            <div style={{ color: "#222", maxWidth: "280px" }}>

              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}>
                <img
                  src={getAccidentType(selectedAccident.description).icon}
                  alt="Tipo de incidencia"
                  width="35"
                  height="35"
                />

                <h4 style={{ margin: 0 }}>
                  {getAccidentType(selectedAccident.description).title}
                </h4>
              </div>

              <hr />

              <p style={{ fontSize: "14px", lineHeight: "1.5" }}>
                {selectedAccident.description || "Sin descripción disponible"}
              </p>

              <small style={{ color: "#555" }}>
                <strong>Última actualización:</strong>
                <br />
                {selectedAccident.date
                  ? new Date(selectedAccident.date).toLocaleString("es-ES")
                  : "No disponible"}
              </small>

              <p style={{ fontSize: "11px", color: "#777" }}>
                Fuente: Dirección General de Tráfico (DGT)
              </p>

            </div>
          </InfoWindow>
        )}

        {directions && (
          <DirectionsRenderer directions={directions} />
        )}

        {showNoAccidentsMsg && (
          <div className="no-accidents-msg">
            ❌ No se han encontrado incidencias en esta ruta.
          </div>
        )}
      </GoogleMap>
    </div>
  );
}

export default MapView;
