import { useState, useEffect } from "react";
import GpsPractise from "../component/GpsPractise";
import socket from "../socket";
import "./passengerPage.css";

function PassengerPage() {
  const [busLocation, setBusLocation] = useState(null);
  const [position, setPosition] = useState(null);
  const [screen, setScreen] = useState("welcome"); // "welcome" | "map"
  const [searchRoute, setSearchRoute] = useState("Route 12B");
  const [alertOn, setAlertOn] = useState(true);
  const [showStops, setShowStops] = useState(false);
  const [skipToday, setSkipToday] = useState(false);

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

  const stopsList = [
    { name: "Depot (MR-10)", time: "07:30 AM", status: "done" },
    { name: "Vijay Nagar Square", time: "07:45 AM", status: "done" },
    { name: "LIG Square (Agla Stop)", time: "07:53 AM", status: "active" },
    { name: "Aapka Stop", time: "08:01 AM", status: "pending" },
    { name: "College Campus", time: "08:20 AM", status: "pending" },
  ];

  const handleShare = () => {
    const text = busLocation
      ? `Bus ${searchRoute} live location: https://www.google.com/maps?q=${busLocation.latitude},${busLocation.longitude}`
      : `Track ${searchRoute} live on RouteMitra!`;
    if (navigator.share) {
      navigator.share({ title: "RouteMitra Live Bus", text });
    } else {
      navigator.clipboard.writeText(text);
      alert("Location link copy ho gaya!");
    }
  };

  // ==========================================
  // SCREEN 1: RouteMitra Splash / Welcome
  // ==========================================
  if (screen === "welcome") {
    return (
      <div className="rm-app-shell">
        <div className="rm-welcome">
          <div className="rm-logo-area">
            {/* Dotted S-Curve Route Logo SVG */}
            <svg
              width="170"
              height="140"
              viewBox="0 0 170 140"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="rm-route-svg"
            >
              <path
                d="M36 98 C36 40, 80 40, 88 72 C96 104, 134 98, 134 38"
                stroke="#dfb034"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray="1 16"
              />
              {/* Start Gold Circle */}
              <circle cx="36" cy="98" r="18" fill="#dfb034" />
              {/* End Cream Circle */}
              <circle cx="134" cy="36" r="18" fill="#fdf6e7" />
            </svg>

            <h1 className="rm-brand-title">
              Route<span>Mitra</span>
            </h1>
            <p className="rm-brand-tagline">Raaste ka saathi</p>
          </div>

          <button
            className="rm-start-btn"
            onClick={() => setScreen("map")}
          >
            Chalo, shuru karein
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // SCREEN 2: RouteMitra Live Map Screen
  // ==========================================
  return (
    <div className="rm-app-shell">
      <div className="rm-map-screen">
        {/* Untouched GpsPractise Map Component */}
        <div className="rm-map-container">
          <GpsPractise position={position || [22.7196, 75.8577]} />
        </div>

        {/* Floating Top Search Pill */}
        <div className="rm-topbar">
          <span className="rm-search-icon">🔍</span>
          <input
            type="text"
            value={searchRoute}
            onChange={(e) => setSearchRoute(e.target.value)}
            placeholder="Route search karein"
          />
          <span className={`rm-live-badge ${busLocation ? "live" : ""}`}>
            ● {busLocation ? "Live" : "Waiting"}
          </span>
        </div>

        {/* Right Side Floating Action Buttons */}
        <div className="rm-side-actions">
          <button
            className="rm-side-btn"
            title="Recenter on Bus"
            onClick={() => setPosition((p) => (p ? [...p] : [22.7196, 75.8577]))}
          >
            ⌖
          </button>
          <button
            className="rm-side-btn"
            title="Share Live Location"
            onClick={handleShare}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
          </button>
          <a href="tel:112" className="rm-side-btn rm-sos-btn" title="Emergency SOS">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 18v-6a5 5 0 1 1 10 0v6" />
              <path d="M5 21h14" />
              <path d="M12 2v2" />
              <path d="m4.93 4.93 1.41 1.41" />
              <path d="m19.07 4.93-1.41 1.41" />
            </svg>
          </a>
        </div>

        {/* Bottom Cream Sheet */}
        <div className="rm-bottom-sheet">
          <div className="rm-eta-row">
            <div className="rm-eta-left">
              <h2>8 min</h2>
              <p>aapke stop tak</p>
            </div>
            <div className="rm-eta-right">
              <strong>2 stop door</strong>
              <p>Agla: LIG Square</p>
            </div>
          </div>

          {/* Gold Progress Bar */}
          <div className="rm-progress-track">
            <div className="rm-progress-fill" style={{ width: "65%" }}></div>
          </div>
          <div className="rm-progress-labels">
            <span>Depot</span>
            <span>Aapka stop</span>
            <span>Campus</span>
          </div>

          {/* Alert Toggle Row */}
          <div
            className="rm-alert-box"
            onClick={() => setAlertOn(!alertOn)}
          >
            <span className="rm-alert-text">🔔 5 min pehle batao</span>
            <div className={`rm-toggle ${alertOn ? "on" : ""}`}>
              <div className="rm-toggle-knob"></div>
            </div>
          </div>

          {/* 3 Dark Green Action Buttons */}
          <div className="rm-actions-grid">
            <a href="tel:+919876543210" className="rm-action-btn">
              Call
            </a>
            <button
              className="rm-action-btn"
              onClick={() => setShowStops(true)}
            >
              Sabhi stops
            </button>
            <button
              className={`rm-action-btn ${skipToday ? "active-skip" : ""}`}
              onClick={() => setSkipToday(!skipToday)}
            >
              {skipToday ? "Marked ✓" : "Aaj nahi aaunga"}
            </button>
          </div>
        </div>

        {/* All Stops Drawer Overlay */}
        {showStops && (
          <div className="rm-modal-backdrop" onClick={() => setShowStops(false)}>
            <div className="rm-stops-drawer" onClick={(e) => e.stopPropagation()}>
              <div className="rm-drawer-header">
                <h3>{searchRoute} — Sabhi Stops</h3>
                <button onClick={() => setShowStops(false)}>✕</button>
              </div>
              <div className="rm-stops-list">
                {stopsList.map((stop, idx) => (
                  <div key={idx} className={`rm-stop-item ${stop.status}`}>
                    <div className="rm-stop-dot"></div>
                    <div className="rm-stop-info">
                      <strong>{stop.name}</strong>
                      <span>{stop.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PassengerPage;
