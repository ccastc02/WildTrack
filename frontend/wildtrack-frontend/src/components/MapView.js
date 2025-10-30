import React, { useCallback, useRef, useState } from "react";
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
  // ✅ useLoadScript dentro del componente, no fuera
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY, // usa la .env
    libraries,
  });

  const [directions, setDirections] = useState(null);
  const [map, setMap] = useState(null);
  const originRef = useRef();
  const destinationRef = useRef();

  const [accidents] = useState([
    { id: 1, lat: 42.6, lng: -5.57, description: "Ciervo atropellado" },
    { id: 2, lat: 42.65, lng: -5.55, description: "Zorro en la vía" },
    { id: 3, lat: 42.63, lng: -5.58, description: "Corzo en carretera" },
  ]);

  const calculateRoute = useCallback(async () => {
    if (!originRef.current.value || !destinationRef.current.value) return;

    const directionsService = new window.google.maps.DirectionsService();
    try {
      const result = await directionsService.route({
        origin: originRef.current.value,
        destination: destinationRef.current.value,
        travelMode: window.google.maps.TravelMode.DRIVING,
      });
      setDirections(result);
    } catch (error) {
      alert("No se pudo calcular la ruta. Revisa los nombres introducidos.");
      console.error(error);
    }
  }, []);

  const clearRoute = () => {
    setDirections(null);
    originRef.current.value = "";
    destinationRef.current.value = "";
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

        <button onClick={calculateRoute}>Calcular ruta</button>
        <button onClick={clearRoute} className="clear-btn">
          Limpiar
        </button>
      </div>

      <GoogleMap
        zoom={12}
        center={center}
        mapContainerStyle={{ height: "85vh", width: "100%" }}
        onLoad={(map) => setMap(map)}
      >
        {accidents.map((a) => (
          <Marker key={a.id} position={{ lat: a.lat, lng: a.lng }} />
        ))}

        {directions && <DirectionsRenderer directions={directions} />}
      </GoogleMap>
    </div>
  );
}

export default MapView;
