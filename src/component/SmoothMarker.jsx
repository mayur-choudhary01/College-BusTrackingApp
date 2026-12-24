
import { useEffect, useRef, useState } from "react";
import { Marker, Popup } from "react-leaflet";

function SmoothMarker({ position }) {
  const [markerPosition, setMarkerPosition] = useState(position);

  const currentPosition = useRef(position);

  useEffect(() => {
    if (
      !position ||
      !Number.isFinite(position[0]) ||
      !Number.isFinite(position[1])
    ) {
      return;
    }

    const start = currentPosition.current;
    const end = position;

    const steps = 50;
    const duration = 1000;
    const intervalTime = duration / steps;

    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;

      const progress = Math.min(currentStep / steps, 1);

      const latitude =
        start[0] + (end[0] - start[0]) * progress;

      const longitude =
        start[1] + (end[1] - start[1]) * progress;

      const newPosition = [latitude, longitude];

      currentPosition.current = newPosition;
      setMarkerPosition(newPosition);

      if (currentStep >= steps) {
        clearInterval(interval);
      }
    }, intervalTime);

    return () => clearInterval(interval);
  }, [position]);

  return (
    <Marker position={markerPosition}>
      <Popup>
        <strong>RouteMitra Bus</strong>
        <br />
        Live Bus Location
      </Popup>
    </Marker>
  );
}

export default SmoothMarker;
