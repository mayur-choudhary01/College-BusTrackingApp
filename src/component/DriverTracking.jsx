import { useState, useRef, useEffect } from "react";
import socket from "../socket";
function DriverTracking({ setPosition }) {
  const watchGps = useRef(null);

  const [tracking, setTracking] = useState(false);
  const [error, setError] = useState("");

  function handleStart() {
    if (watchGps.current !== null) return;

    if (!navigator.geolocation) {
      setError("GPS is not supported");
      return;
    }

    setError("");

    watchGps.current = navigator.geolocation.watchPosition(
      (location) => {
        const lat = location.coords.latitude;
        const lng = location.coords.longitude;
        const accuracy = location.coords.accuracy;

        // Coordinates parent component ko bhejna
    
        // backend ko deta bhejna GPS Callback Using fetch
        // fetch("http://localhost:5000/location", {
        //   method: "POST",

        //   headers: {
        //     "Content-Type": "application/json",
        //   },

        //   body: JSON.stringify({
        //     busId: 101,
        //     longitude: lng,
        //     accuracy: accuracy,
        //   }),
        // })
        socket.emit("bus-location", {
            busId: 101,
            latitude: lat,
            longitude: lng,
            accuracy: accuracy,
          })
         

        console.log({
          latitude: lat,
          longitude: lng,
          accuracy: accuracy,
        });
      },

      (error) => {
        setError(error.message);
      },

      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 15000,
      },
    );

    setTracking(true);
  }

  function handleStop() {
    if (watchGps.current !== null) {
      navigator.geolocation.clearWatch(watchGps.current);
      watchGps.current = null;
    }

    setTracking(false);
  }

  useEffect(() => {
    return () => {
      if (watchGps.current !== null) {
        navigator.geolocation.clearWatch(watchGps.current);
      }
    };
  }, []);

  return (
    <div>
      <h2>Driver Tracking</h2>

      <p>Status: {tracking ? "Tracking Active" : "Stopped"}</p>

      <button onClick={handleStart}>Start Tracking</button>

      <button onClick={handleStop}>Stop Tracking</button>

      {error && <p>{error}</p>}
    </div>
  );
}

export default DriverTracking;
