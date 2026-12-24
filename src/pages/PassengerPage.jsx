import { useState, useEffect } from "react";
import GpsPractise from "../component/GpsPractise";
import socket from "../socket";
import "./passengerPage.css";

function PassengerPage() {
  const [busLocation, setBusLocation] = useState(null);
  const [position, setPosition] = useState(null);
  const [screen, setScreen] = useState("welcome"); // "welcome" | "map" | "journey"
  const [searchId, setSearchId] = useState("");
  const [lastUpdated, setLastUpdated] = useState("Waiting...");

  useEffect(() => {
    const handleBusLocation = (data) => {
      console.log("Passenger received:", data);
      setPosition([data.latitude, data.longitude]);
      setBusLocation(data);
      setLastUpdated(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };

    socket.on("connect", () => {
      console.log("Passenger connected:", socket.id);
    });

    socket.on("bus-location", handleBusLocation);

    return () => {
      socket.off("bus-location", handleBusLocation);
    };
  }, []);

  // ==========================================
  // SCREEN 1: Welcome / Start Tracking Screen
  // ==========================================
  if (screen === "welcome") {
    return (
      <div className="app-shell">
        <div className="welcome-screen">
          <div className="welcome-content">
            <span className="welcome-pill">● LIVE COLLEGE TRANSPORT</span>
            <h1>College Bus Tracker</h1>
            <p>Track your college bus in real time</p>
          </div>

          {/* Bus Illustration Area */}
          <div className="welcome-illustration">
            <div className="sky-cloud cloud-1"></div>
            <div className="sky-cloud cloud-2"></div>
            <div className="campus-building">🏫</div>
            <div className="hero-bus-icon">🚌</div>
          </div>

          {/* Bottom Start Tracking Button */}
          <div className="welcome-footer">
            <button
              className="start-tracking-btn"
              onClick={() => setScreen("map")}
            >
              Start Tracking
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // SCREEN 3: Student Journey Status & Alerts
  // ==========================================
  if (screen === "journey") {
    return (
      <div className="app-shell">
        <div className="journey-screen">
          <header className="journey-header">
            <button className="back-btn" onClick={() => setScreen("map")}>
              ‹
            </button>
            <h3>Student Journey Status</h3>
            <div style={{ width: 34 }} />
          </header>

          {/* Journey Timeline Card */}
          <div className="ui-card timeline-card">
            <div className="timeline-item done">
              <div className="timeline-dot">✓</div>
              <div className="timeline-text">
                <strong>Bus Started</strong>
                <span>Depot • On Schedule</span>
              </div>
            </div>

            <div className="timeline-item done">
              <div className="timeline-dot">✓</div>
              <div className="timeline-text">
                <strong>Student Picked Up</strong>
                <span>Stop: Vijay Nagar Square</span>
              </div>
            </div>

            <div className="timeline-item active">
              <div className="timeline-dot ring"></div>
              <div className="timeline-text">
                <strong>Bus is on the way to campus</strong>
                <span>
                  {busLocation ? "Live GPS Active" : "Waiting for GPS"}
                </span>
              </div>
            </div>

            <div className="timeline-item pending">
              <div className="timeline-dot small"></div>
              <div className="timeline-text">
                <strong>Campus Gate</strong>
                <span>ETA: 8 min</span>
              </div>
            </div>
          </div>

          {/* Notifications Card */}
          <div className="ui-card notifications-card">
            <h4>Notifications</h4>

            <div className="notif-row">
              <div className="notif-check">✓</div>
              <div>
                <strong>Student boarded</strong>
                <span>2 mins ago</span>
              </div>
            </div>

            <div className="notif-row">
              <div className="notif-check">✓</div>
              <div>
                <strong>Bus is arriving in 5 min</strong>
                <span>5 mins ago</span>
              </div>
            </div>

            <div className="notif-row">
              <div className="notif-check">✓</div>
              <div>
                <strong>
                  GPS connected ({busLocation ? "Active" : "Waiting"})
                </strong>
                <span>Last update: {lastUpdated}</span>
              </div>
            </div>

            <a href="tel:112" className="emergency-btn">
              📞 Emergency Contact
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // SCREEN 2: Live Map Tracking Screen
  // ==========================================
  return (
    <div className="app-shell">
      <div className="map-screen">
        {/* Map container (untouched) */}
        <div className="fullscreen-map">
          <GpsPractise position={position || [22.7196, 75.8577]} />
        </div>

        {/* Floating Top Bar */}
        <div className="floating-topbar">
          <button
            className="home-back-btn"
            onClick={() => setScreen("welcome")}
            title="Back to Home"
          >
            ‹
          </button>

          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Enter Bus / Route ID"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
            />
          </div>

          <button
            className="bell-btn"
            onClick={() => setScreen("journey")}
            title="Journey Status & Notifications"
          >
            🔔
            <span className="bell-badge"></span>
          </button>
        </div>

        {/* Floating Bottom Sheet Card */}
        <div className="bottom-sheet">
          <div className="driver-row">
            <div className="driver-avatar">🚌</div>
            <div className="driver-meta">
              <p>
                Bus Number : <strong>Route 12B (ID: 101)</strong>
              </p>
              <p>
                Driver Name : <strong>Rahul Kumar</strong>
              </p>
            </div>
            <span className={`live-pill ${busLocation ? "online" : "waiting"}`}>
              {busLocation ? "● Active" : "● Waiting"}
            </span>
          </div>

          <div className="trip-stats">
            <div>
              <span>⏱ ETA</span>
              <strong>8 min</strong>
            </div>
            <div>
              <span>📍 Distance</span>
              <strong>1.2 km</strong>
            </div>
            <div>
              <span>📡 Accuracy</span>
              <strong>
                {busLocation ? `${busLocation.accuracy.toFixed(1)} m` : "--"}
              </strong>
            </div>
          </div>

          <div className="gps-strip">
            <span>
              LAT:{" "}
              <b>{busLocation ? busLocation.latitude.toFixed(5) : "--"}</b>
            </span>
            <span>
              LNG:{" "}
              <b>{busLocation ? busLocation.longitude.toFixed(5) : "--"}</b>
            </span>
          </div>

          <div className="action-row">
            <a href="tel:+919876543210" className="call-driver-btn">
              📞 Call Driver
            </a>
            <button
              className="journey-toggle-btn"
              onClick={() => setScreen("journey")}
            >
              Journey Status
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PassengerPage;
