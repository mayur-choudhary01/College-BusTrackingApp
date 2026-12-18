import React from 'react'
import { useMap } from 'react-leaflet';
import L from 'leaflet';

const FitAllCities = ({ cities }) => {
  const map = useMap();

  function showallCities() {
    const bounds = L.latLngBounds(
      cities.map((city) => city.position)
    );

    map.fitBounds(bounds, {
      padding: [30, 30]
    });
  }

  return (
    <button
      onClick={showallCities}
      style={{
        position: "fixed",
        top: "70px",
        right: "260px",
        zIndex: 1000
      }}
    >
      Show All Cities
    </button>
  );
};

export default FitAllCities