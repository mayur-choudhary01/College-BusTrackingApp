
import { useEffect, useRef, useState } from "react";
import { Marker, Popup } from "react-leaflet";

function SmoothMarker({ position, routePath = [] }) {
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

    const start = currentPosition.current || position;
    const end = position;

    // Previous animation cancel karo
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    let startTime = null;

    const duration = 1500;

    function animate(time) {
      if (startTime === null) {
        startTime = time;
      }

      const progress = Math.min(
        (time - startTime) / duration,
        1
      );

      // Smooth ease-in-out movement
      const easedProgress =
        progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      const newPosition = [
        start[0] + (end[0] - start[0]) * easedProgress,
        start[1] + (end[1] - start[1]) * easedProgress,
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
