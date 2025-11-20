import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  GoogleMap,
  Marker,
  DirectionsRenderer,
  Autocomplete,
  useLoadScript,
} from "@react-google-maps/api";
import "./MapView.css";

const libraries = ["places"];
const center = { lat: 42.6, lng: -5.57 }; // León por defecto

function MapView() {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
    libraries,
  });

  const [allAccidents, setAllAccidents] = useState([]); // ✅ accidentes del backend
  const [visibleAccidents, setVisibleAccidents] = useState([]);
  const [directions, setDirections] = useState(null);
  const [travelInfo, setTravelInfo] = useState(null);
  const [showNoAccidentsMsg, setShowNoAccidentsMsg] = useState(false);

  const originRef = useRef();
  const destinationRef = useRef();

  // ✅ Cargar accidentes reales desde el backend
  useEffect(() => {
    fetch("http://localhost:8000/api/accidents")
      .then((res) => res.json())
      .then((data) => {
        setAllAccidents(data);
        setVisibleAccidents(data); // mostrar todos al inicio
      })
      .catch((err) => console.error("Error cargando accidentes:", err));
  }, []);

  // 🌍 Calcula la distancia entre dos coordenadas (Haversine)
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

  // 🎯 Filtra accidentes cercanos a la ruta (a menos de 1 km)
  const filterAccidentsInRoute = (route) => {
    const path = route.overview_path;
    const filtered = allAccidents.filter((acc) =>
      path.some(
        (point) =>
          getDistanceKm(acc.lat, acc.lng, point.lat(), point.lng()) < 1
      )
    );

    if (filtered.length === 0) {
      setShowNoAccidentsMsg(true);
    } else {
      setShowNoAccidentsMsg(false);
    }

    setVisibleAccidents(filtered);
  };

  // 🚗 Calcula la ruta y filtra accidentes
  const calculateRoute = useCallback(async () => {
    if (!originRef.current.value || !destinationRef.current.value) {
      alert("Introduce origen y destino");
      return;
    }

    const directionsService = new window.google.maps.DirectionsService();

    try {
      const result = await directionsService.route({
        origin: originRef.current.value,
        destination: destinationRef.current.value,
        travelMode: window.google.maps.TravelMode.DRIVING,
      });

      setDirections(result);

      const route = result.routes[0].legs[0];
      setTravelInfo({
        distance: route.distance.text,
        duration: route.duration.text,
      });

      // Filtrar accidentes dentro de la ruta
      filterAccidentsInRoute(result.routes[0]);
    } catch (error) {
      alert("No se pudo calcular la ruta. Revisa los nombres introducidos.");
      console.error(error);
    }
  }, [allAccidents]);

  // 🧹 Limpia todo
  const clearRoute = () => {
    setDirections(null);
    setTravelInfo(null);
    originRef.current.value = "";
    destinationRef.current.value = "";
    setVisibleAccidents(allAccidents); // volver a mostrar todos
    setShowNoAccidentsMsg(false);
  };

  if (loadError) return <div>Error cargando el mapa 😢</div>;
  if (!isLoaded) return <div>Cargando mapa...</div>;

  return (
    <div className="map-container">
      {/* Panel superior */}
      <div className="search-panel">
        <Autocomplete>
          <input type="text" placeholder="Origen..." ref={originRef} />
        </Autocomplete>

        <Autocomplete>
          <input type="text" placeholder="Destino..." ref={destinationRef} />
        </Autocomplete>

        <button onClick={calculateRoute}>Calcular ruta</button>
        <button onClick={clearRoute} className="clear-btn">
          Limpiar
        </button>
      </div>

      {/* Info de tiempo/distancia */}
      {travelInfo && (
        <div className="travel-info">
          <p>
            🕒 <strong>{travelInfo.duration}</strong> — 📏{" "}
            <strong>{travelInfo.distance}</strong>
          </p>
        </div>
      )}

      {/* Mapa principal */}
      <GoogleMap
        zoom={7}
        center={center}
        mapContainerStyle={{ height: "85vh", width: "100%" }}
      >
        {visibleAccidents.map((a) => (
          <Marker
            key={a.id}
            position={{ lat: a.lat, lng: a.lng }}
            title={a.description}
          />
        ))}

        {directions && <DirectionsRenderer directions={directions} />}

        {showNoAccidentsMsg && (
          <div className="no-accidents-msg">
            ❌ No se han encontrado accidentes en esta ruta.
          </div>
        )}
      </GoogleMap>
    </div>
  );
}

export default MapView;
