
import { useEffect, useRef, useState } from "react";
import { Marker, Popup } from "react-leaflet";

// Approximate distance between two GPS points (meters)
function getDistance(a, b) {
  const R = 6371000;
  const toRad = (value) => (value * Math.PI) / 180;

  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function SmoothMarker({ position, routePath = [] }) {
  const [markerPosition, setMarkerPosition] = useState(position);
  const currentPosition = useRef(position);

  useEffect(() => {
    if (!routePath || routePath.length < 2) return;

    const current = currentPosition.current || position;

    // Matched route par current marker ke nearest point ko find karo
    let nearestIndex = 0;
    let nearestDistance = Infinity;

    routePath.forEach((point, index) => {
      const distance = getDistance(current, point);

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    const path = routePath.slice(nearestIndex);

    if (path.length < 2) return;

    // Route ke har segment ki distance
    const distances = [];
    let totalDistance = 0;

    for (let i = 1; i < path.length; i++) {
      const distance = getDistance(path[i - 1], path[i]);
      distances.push(distance);
      totalDistance += distance;
    }

    if (totalDistance === 0) return;

    let animationFrame;
    let startTime;

    const duration = 1500;

    function animate(time) {
      if (!startTime) startTime = time;

      const progress = Math.min(
        (time - startTime) / duration,
        1
      );

      let targetDistance = totalDistance * progress;
      let segmentIndex = 0;

      while (
        segmentIndex < distances.length - 1 &&
        targetDistance > distances[segmentIndex]
      ) {
        targetDistance -= distances[segmentIndex];
        segmentIndex++;
      }

      const segmentDistance = distances[segmentIndex];
      const segmentProgress =
        segmentDistance > 0
          ? Math.min(targetDistance / segmentDistance, 1)
          : 1;

      const start = path[segmentIndex];
      const end = path[segmentIndex + 1];

      const newPosition = [
        start[0] + (end[0] - start[0]) * segmentProgress,
        start[1] + (end[1] - start[1]) * segmentProgress,
      ];

      currentPosition.current = newPosition;
      setMarkerPosition(newPosition);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    }

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [routePath]);

  // Initial location fallback
  useEffect(() => {
    if (
      routePath.length < 2 &&
      position &&
      Number.isFinite(position[0]) &&
      Number.isFinite(position[1])
    ) {
      currentPosition.current = position;
      setMarkerPosition(position);
    }
  }, [position, routePath.length]);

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
