import { useState } from "react";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";
import socket from "../socket";
import "./DriverTracking.css";
const LocationService = registerPlugin("LocationService");

function DriverTracking() {
    const [tripDirection, setTripDirection] = useState("morning");
    const [tracking, setTracking] = useState(false);
    const [error, setError] = useState("");
    const [starting, setStarting] = useState(false);

    async function handleStart() {
        if (tracking || starting) return;

        try {
            setStarting(true);
            setError("");

            // Native Android app check
            if (!Capacitor.isNativePlatform()) {
                setError("Native Android app is required.");
                return;
            }

            // Step 1: Check location permission
            let permission = await Geolocation.checkPermissions();

            // Step 2: Request location permission
            if (
                permission.location !== "granted" &&
                permission.coarseLocation !== "granted"
            ) {
                permission = await Geolocation.requestPermissions();
            }

            // Step 3: Verify location permission
            if (
                permission.location !== "granted" &&
                permission.coarseLocation !== "granted"
            ) {
                setError("Location permission denied.");
                return;
            }

            // Step 4: Request notification permission
            const notificationResult =
                await LocationService.requestNotificationPermission();

            if (!notificationResult.granted) {
                console.warn(
                    "Notification permission denied. Tracking will still be attempted."
                );
            }

            // Step 5: Start native Android foreground service
            const result = await LocationService.start();

            console.log("NATIVE SERVICE:", result);
socket.emit("trip-start", {
    busId: 101,
    tripDirection,
});
            setTracking(true);

            console.log("NATIVE GPS TRACKING STARTED");

        } catch (err) {
            console.error("TRACKING START ERROR:", err);
            setError(err.message || "Unable to start tracking.");
        } finally {
            setStarting(false);
        }
    }

    // Stop native Android service
    async function handleStop() {
        try {
            setError("");

            const result = await LocationService.stop();

            console.log("NATIVE SERVICE STOPPED:", result);
socket.emit("trip-stop", {
    busId: 101,
});
            setTracking(false);

        } catch (err) {
            console.error("TRACKING STOP ERROR:", err);
            setError(err.message || "Unable to stop tracking.");
        }
    }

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
<section className="direction-section">
    <h3>Select Trip Direction</h3>

    <div className="direction-options">
        <button
            className={tripDirection === "morning" ? "direction-active" : ""}
            onClick={() => setTripDirection("morning")}
            disabled={tracking || starting}
        >
            ☀️ Morning
        </button>

        <button
            className={tripDirection === "evening" ? "direction-active" : ""}
            onClick={() => setTripDirection("evening")}
            disabled={tracking || starting}
        >
            🌙 Evening
        </button>
    </div>

    <p>
        Selected: {tripDirection === "morning" ? "Morning Route" : "Evening Route"}
    </p>
</section>
                <section className="trip-control">
                    <button
                        className={tracking ? "stop-button" : "start-button"}
                        onClick={tracking ? handleStop : handleStart}
                        disabled={starting}
                    >
                        {starting
                            ? "STARTING..."
                            : tracking
                                ? "STOP TRIP"
                                : "START TRIP"}
                    </button>

                    <p>
                        {tracking
                            ? "Background GPS tracking is active"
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
