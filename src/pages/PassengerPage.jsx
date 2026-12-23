
import { useState, useEffect } from 'react';
import GpsPractise from '../component/GpsPractise';
import socket from '../socket';
import './PassengerPage.css';

function PassengerPage() {
    const [busLocation, setBusLocation] = useState(null);
    const [position, setPosition] = useState(null);

    useEffect(() => {
        const handleBusLocation = (data) => {
            console.log("Passenger received:", data);
            setPosition([data.latitude, data.longitude]);
            setBusLocation(data);
        };

        socket.on("connect", () => {
            console.log("Passenger connected:", socket.id);
        });

        socket.on("bus-location", handleBusLocation);

        return () => {
            socket.off("bus-location", handleBusLocation);
        };
    }, []);

    return (
        <div className="passenger-page">

            {/* Header */}
            <header className="passenger-header">
                <div className="brand">
                    <div className="brand-icon">🚌</div>
                    <div>
                        <h2>BusTrack</h2>
                        <span>College Transportation</span>
                    </div>
                </div>

                <div className="header-status">
                    <span className="status-dot"></span>
                    Live Tracking
                </div>
            </header>

            <main className="passenger-container">

                {/* Welcome Section */}
                <section className="welcome-section">
                    <div>
                        <p className="welcome-label">STUDENT DASHBOARD</p>
                        <h1>Track Your Bus</h1>
                        <p className="welcome-description">
                            Know where your college bus is right now.
                        </p>
                    </div>
                </section>

                {/* Bus Information */}
                <section className="bus-info-card">
                    <div className="bus-info-left">
                        <div className="bus-icon">🚌</div>
                        <div>
                            <span className="route-label">YOUR BUS</span>
                            <h2>Route 12B</h2>
                            <p>Bus ID: 101</p>
                        </div>
                    </div>

                    <div className="bus-live-status">
                        <span className="status-dot"></span>
                        {busLocation ? "Bus Active" : "Waiting"}
                    </div>
                </section>

                {/* Map Section */}
                <section className="map-section">
                    <div className="section-heading">
                        <div>
                            <h2>Live Bus Location</h2>
                            <p>Real-time location on map</p>
                        </div>

                        <span className="live-badge">
                            <span className="status-dot"></span>
                            LIVE
                        </span>
                    </div>

                    <div className="map-wrapper">
                        <GpsPractise
                            position={position || [22.7196, 75.8577]}
                        />
                    </div>
                </section>

                {/* Location Details */}
                <section className="location-card">
                    <div className="location-heading">
                        <div>
                            <h2>Location Details</h2>
                            <p>Latest GPS information</p>
                        </div>
                        <span className="location-icon">📍</span>
                    </div>

                    <div className="coordinates-grid">
                        <div className="coordinate-box">
                            <span>LATITUDE</span>
                            <strong>
                                {busLocation
                                    ? busLocation.latitude.toFixed(6)
                                    : "--"}
                            </strong>
                        </div>

                        <div className="coordinate-box">
                            <span>LONGITUDE</span>
                            <strong>
                                {busLocation
                                    ? busLocation.longitude.toFixed(6)
                                    : "--"}
                            </strong>
                        </div>
                    </div>

                    <div className="location-footer">
                        <span>GPS Accuracy</span>
                        <strong>
                            {busLocation
                                ? `${busLocation.accuracy.toFixed(1)} m`
                                : "Waiting for GPS"}
                        </strong>
                    </div>
                </section>

                <footer className="passenger-footer">
                    <p>College Bus Tracking System</p>
                    <span>Safe Journey • Smart Tracking</span>
                </footer>

            </main>
        </div>
    );
}

export default PassengerPage;
