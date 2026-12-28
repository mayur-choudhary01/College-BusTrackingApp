
  import { useEffect, useRef, useState } from "react";
  import L from "leaflet";
  import { Marker, Popup } from "react-leaflet";

  // Calculate distance between two GPS points (metres)
  function getDistance(start, end) {
    const R = 6371000;
    const toRad = (value) => (value * Math.PI) / 180;

    const lat1 = toRad(start[0]);
    const lat2 = toRad(end[0]);
    const dLat = toRad(end[0] - start[0]);
    const dLng = toRad(end[1] - start[1]);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1) *
        Math.cos(lat2) *
        Math.sin(dLng / 2) ** 2;

    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  // Calculate GPS bearing (0° = North)
  function getBearing(start, end) {
    const toRad = (value) => (value * Math.PI) / 180;
    const toDeg = (value) => (value * 180) / Math.PI;

    const lat1 = toRad(start[0]);
    const lat2 = toRad(end[0]);
    const dLng = toRad(end[1] - start[1]);

    const y = Math.sin(dLng) * Math.cos(lat2);

    const x =
      Math.cos(lat1) * Math.sin(lat2) -
      Math.sin(lat1) *
        Math.cos(lat2) *
        Math.cos(dLng);

    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  }

  // Direction arrow icon
  function createBusIcon(bearing) {
    return L.divIcon({
      className: "bus-direction-icon",
      html: `
        <div style="
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            style="transform: rotate(${bearing}deg);"
          >
            <path
              d="M18 2 L31 32 L18 25 L5 32 Z"
              fill="#2563eb"
              stroke="white"
              stroke-width="2.5"
              stroke-linejoin="round"
            />
          </svg>
        </div>
      `,
      iconSize: [42, 42],
      iconAnchor: [21, 21],
    });
  }

  function SmoothMarker({ position }) {
    const [markerPosition, setMarkerPosition] = useState(position);
    const [bearing, setBearing] = useState(0);

    const currentPosition = useRef(position);
    const lastGpsPosition = useRef(position);
    const animationRef = useRef(null);

    useEffect(() => {
      if (
        !position ||
        !Number.isFinite(position[0]) ||
        !Number.isFinite(position[1])
      ) {
        return;
      }

      // Calculate direction only after meaningful movement
      const previousGps = lastGpsPosition.current;

      if (previousGps) {
        const distance = getDistance(previousGps, position);

        // Ignore small GPS movements and stationary drift
        if (distance >= 5) {
          const newBearing = getBearing(previousGps, position);

          setBearing(newBearing);
          lastGpsPosition.current = [...position];
        }
      } else {
        lastGpsPosition.current = [...position];
      }

      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }

      const start = [...(currentPosition.current || position)];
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
      <Marker
        position={markerPosition}
        icon={createBusIcon(bearing)}
      >
        <Popup>
          <strong>RouteMitra Bus</strong>
          <br />
          Live Bus Location
          <br />
          Direction: {Math.round(bearing)}°
        </Popup>
      </Marker>
    );
  }

  export default SmoothMarker;
