
import { useState, useRef, useEffect } from "react";
import socket from "../socket";
import { Geolocation } from "@capacitor/geolocation";
import "./DriverTracking.css";

function DriverTracking() {
    const watchGps = useRef(null);

    const [tracking, setTracking] = useState(false);
    const [error, setError] = useState("");

   async function handleStart() {
    if (watchGps.current !== null) return;

    try {
        setError("");

        // Step 1: Check location permission
        let permission = await Geolocation.checkPermissions();

        // Step 2: Request permission if needed
        if (
            permission.location !== "granted" &&
            permission.coarseLocation !== "granted"
        ) {
            permission = await Geolocation.requestPermissions();
        }

        // Step 3: Check permission result
        if (
            permission.location !== "granted" &&
            permission.coarseLocation !== "granted"
        ) {
            setError("Location permission denied");
            return;
        }

        // Step 4: Start GPS tracking
        watchGps.current = await Geolocation.watchPosition(
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            },
            (location, error) => {
                if (error) {
                    console.log("GPS ERROR:", error);
                    setError(error.message);
                    return;
                }

                if (location) {
                    const lat = location.coords.latitude;
                    const lng = location.coords.longitude;
                    const accuracy = location.coords.accuracy;

                    console.log("GPS SUCCESS:", lat, lng, accuracy);
console.log("SOCKET CONNECTED:", socket.connected);

                    console.log("SENDING LOCATION:", {
    latitude: lat,
    longitude: lng
});

                    socket.emit("bus-location", {
                        busId: 101,
                        latitude: lat,
                        longitude: lng,
                        accuracy: accuracy
                    });
                }
            }
        );

        setTracking(true);

    } catch (error) {
        console.log("LOCATION ERROR:", error);
        setError(error.message);
    }
}

    async function handleStop() {
    if (watchGps.current !== null) {
        await Geolocation.clearWatch({
            id: watchGps.current
        });

        watchGps.current = null;
    }

    setTracking(false);
}

   useEffect(() => {
    return () => {
        if (watchGps.current !== null) {
            Geolocation.clearWatch({
                id: watchGps.current
            });
        }
    };
}, []);

    return (
        <div className="driver-dashboard">

            <header className="driver-header">
                <div>
                    <h2>DRIVER PORTAL</h2>
                    <p>College Bus Tracking</p>
                </div>

                <span className="route-badge">
                    ROUTE 12B ACTIVE
                </span>
            </header>

            <main className="driver-content">

                <section className="driver-title">
                    <h1>Route 12B Driver</h1>
                    <p>Welcome, Driver</p>
                </section>

                <section className="status-card">
                    <div>
                        <p>TRIP STATUS</p>

                        <h2 className={tracking ? "live" : "stopped"}>
                            {tracking ? "ON TRIP" : "STOP"}
                        </h2>
                    </div>

                    <span className={tracking ? "live-dot" : "stop-dot"} />
                </section>

                <section className="location-card">
                    <p>CURRENT ROUTE UPDATE</p>
                    <h3>Crossed Vijay Nagar</h3>
                </section>

                <section className="trip-control">
                    <button
                        className={tracking ? "stop-button" : "start-button"}
                        onClick={tracking ? handleStop : handleStart}
                    >
                        {tracking ? "STOP TRIP" : "START TRIP"}
                    </button>

                    <p>
                        {tracking
                            ? "GPS tracking is active"
                            : "Start your trip to share live location"}
                    </p>
                </section>

                <section className="updates-section">
                    <h3>Trip Updates</h3>

                    <div className="update-buttons">
                        <button disabled>Heavy Traffic</button>
                        <button disabled>Bus Breakdown</button>
                        <button disabled>Bus Changed</button>
                    </div>

                    <p>Additional trip updates coming soon.</p>
                </section>

                <section className="map-preview">
                    <h3>Map Preview</h3>
                    <p>Live map will be available in a future update.</p>
                </section>

                {error && (
                    <p className="error-message">{error}</p>
                )}

            </main>
        </div>
    );
}

export default DriverTracking;
