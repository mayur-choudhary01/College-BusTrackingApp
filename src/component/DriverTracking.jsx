
import { useState, useRef, useEffect } from "react";
import socket from "../socket";
import "./DriverTracking.css";

function DriverTracking() {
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

                socket.emit("bus-location", {
                    busId: 101,
                    latitude: lat,
                    longitude: lng,
                    accuracy: accuracy,
                });

                console.log({ latitude: lat, longitude: lng, accuracy });
            },

            (error) => {
                  console.log("GPS ERROR:", error.code, error.message);

                setError(error.message);
            },
            (location) => {
    console.log("GPS SUCCESS:", location.coords);
            },

            {
                enableHighAccuracy: true,
                maximumAge: 0,
                timeout: 15000,
            }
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
