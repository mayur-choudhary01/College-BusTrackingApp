
import { useEffect, useRef, useState } from "react";
import { Marker, Popup } from "react-leaflet";

function SmoothMarker({ position }) {
  const [markerPosition, setMarkerPosition] = useState(position);

  const currentPosition = useRef(position);
  const animationRef = useRef(null);

  useEffect(() => {
    if (
      !position ||
      !Number.isFinite(position[0]) ||
      !Number.isFinite(position[1])
    ) {
      return;
    }

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    const start = [...currentPosition.current];
    const end = [...position];

    let startTime = null;
    const duration = 1000;

    function animate(time) {
      if (startTime === null) {
        startTime = time;
      }

      const progress = Math.min(
        (time - startTime) / duration,
        1
      );

      const newPosition = [
        start[0] + (end[0] - start[0]) * progress,
        start[1] + (end[1] - start[1]) * progress,
      ];

      currentPosition.current = newPosition;
      setMarkerPosition(newPosition);

      if (progress < 1) {
        animationRef.current =
          requestAnimationFrame(animate);
      } else {
        currentPosition.current = end;
        animationRef.current = null;
      }
    }

    animationRef.current =
      requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [position]);

  if (!markerPosition) return null;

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
