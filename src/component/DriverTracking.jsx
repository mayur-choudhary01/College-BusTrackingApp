
import { useState, useRef, useEffect } from "react";
import socket from "../socket";
import { Geolocation } from "@capacitor/geolocation";
import "./DriverTracking.css";

function DriverTracking() {
    const watchGps = useRef(null);
    const lastGpsTime = useRef(null);

    const [tracking, setTracking] = useState(false);
    const [error, setError] = useState("");

    async function handleStart() {
        if (watchGps.current !== null) return;

        try {
            setError("");
            lastGpsTime.current = null;

            // Step 1: Check location permission
            let permission = await Geolocation.checkPermissions();

            // Step 2: Request permission if required
            if (
                permission.location !== "granted" &&
                permission.coarseLocation !== "granted"
            ) {
                permission = await Geolocation.requestPermissions();
            }

            // Step 3: Verify permission
            if (
                permission.location !== "granted" &&
                permission.coarseLocation !== "granted"
            ) {
                setError("Location permission denied");
                return;
            }

            // Step 4: Connect socket if disconnected
            if (!socket.connected) {
                socket.connect();
            }

            // Step 5: Start GPS tracking
            watchGps.current = await Geolocation.watchPosition(
                {
                    enableHighAccuracy: true,
                    timeout: 20000,
                    maximumAge: 0,
                    minimumUpdateInterval: 1000
                },
                (location, gpsError) => {

                    if (gpsError) {
                        console.log("GPS ERROR:", gpsError);
                        setError(gpsError.message);
                        return;
                    }

                    if (!location) return;

                    const now = Date.now();

                    // Calculate GPS update interval
                    const timeGap = lastGpsTime.current
                        ? now - lastGpsTime.current
                        : 0;

                    lastGpsTime.current = now;

                    const lat = location.coords.latitude;
                    const lng = location.coords.longitude;
                    const accuracy = location.coords.accuracy;

                    const busData = {
                        busId: 101,
                        latitude: lat,
                        longitude: lng,
                        accuracy: accuracy,
                        timestamp: location.timestamp
                    };

                    console.log("GPS UPDATE:", {
                        latitude: lat,
                        longitude: lng,
                        accuracy: accuracy,
                        timeGap: `${timeGap} ms`,
                        gpsTimestamp: new Date(
                            location.timestamp
                        ).toLocaleTimeString()
                    });

                    // Send location to backend
                    if (socket.connected) {
                        socket.emit("bus-location", busData);
                        console.log("LOCATION SENT:", busData);
                    } else {
                        console.warn(
                            "Socket disconnected. Location not sent."
                        );
                    }
                }
            );

            setTracking(true);

            console.log("GPS TRACKING STARTED");

        } catch (error) {
            console.log("LOCATION ERROR:", error);
            setError(error.message || "Unable to start GPS tracking");
        }
    }

    // Stop GPS tracking
    async function handleStop() {
        if (watchGps.current !== null) {
            await Geolocation.clearWatch({
                id: watchGps.current
            });

            watchGps.current = null;
        }

        lastGpsTime.current = null;
        setTracking(false);

        console.log("GPS TRACKING STOPPED");
    }

    // Cleanup on component unmount
    useEffect(() => {
        return () => {
            if (watchGps.current !== null) {
                Geolocation.clearWatch({
                    id: watchGps.current
                });

                watchGps.current = null;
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
