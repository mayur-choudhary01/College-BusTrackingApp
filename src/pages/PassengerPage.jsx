import { useState, useEffect } from "react";
import GpsPractise from "../component/GpsPractise";
import socket from "../socket";
import "./passengerPage.css";

// Sample data: baad mein backend se laana
const BUS = { route: "Route 12B", id: "101", driver: "Rahul Kumar", phone: "+919876543210" };
const STOPS = ["Depot", "Vijay Nagar Square", "Campus Gate"];

function PassengerPage() {
  const [bus, setBus] = useState(null);
  const [screen, setScreen] = useState("welcome"); // welcome | map | journey
  const [searchId, setSearchId] = useState("");
  const [seenAt, setSeenAt] = useState(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const onLocation = (data) => {
      setBus(data);
      setSeenAt(Date.now());
    };
    socket.on("bus-location", onLocation);
    const timer = setInterval(() => setNow(Date.now()), 5000);
    return () => {
      socket.off("bus-location", onLocation);
      clearInterval(timer);
    };
  }, []);

  const age = seenAt ? Math.max(0, Math.round((now - seenAt) / 1000)) : null;
  const status = age === null ? "waiting" : age > 30 ? "stale" : "live";
  const statusText = { waiting: "Waiting for bus", stale: "Signal lost", live: "Live" }[status];
  const updated =
    age === null ? "No location yet" : age < 10 ? "Updated just now" :
    age < 60 ? `Updated ${age} sec ago` : `Updated ${Math.floor(age / 60)} min ago`;
  const eta = bus?.eta != null ? `${bus.eta} min` : "--";
  const pill = <span className={`pill ${status}`}>{statusText}</span>;

  if (screen === "welcome") {
    return (
      <div className="app-shell welcome">
        <div>
          <h1>College Bus Tracker</h1>
          <p>Ghar se tabhi niklo jab bus paas ho.</p>
        </div>
        <div className="road" aria-hidden="true">
          <span className="road-bus">🚌</span>
        </div>
        <button className="btn primary" onClick={() => setScreen("map")}>
          Track my bus
        </button>
      </div>
    );
  }

  if (screen === "journey") {
    return (
      <div className="app-shell journey">
        <header>
          <button className="icon-btn" onClick={() => setScreen("map")} aria-label="Back to map">‹</button>
          <h2>{BUS.route} journey</h2>
        </header>
        <div className="status-line">{pill}<span>{updated}</span></div>
        <ol className="route">
          {STOPS.map((stop) => (
            <li key={stop}>{stop}</li>
          ))}
        </ol>
        <a href="tel:112" className="btn danger">Emergency call (112)</a>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="fullscreen-map">
        <GpsPractise position={bus ? [bus.latitude, bus.longitude] : [22.7196, 75.8577]} />
      </div>

      <div className="topbar">
        <button className="icon-btn" onClick={() => setScreen("welcome")} aria-label="Back to home">‹</button>
        <input
          aria-label="Bus or route ID"
          placeholder="Search bus or route ID"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
        />
      </div>

      <section className="sheet">
        <div className="status-line">{pill}<span>{updated}</span></div>
        <div className="eta-row">
          <div>
            <strong className="eta">{eta}</strong>
            <span>to your stop</span>
          </div>
          <div className="plate">
            <b>{BUS.route}</b>
            <span>Bus {BUS.id}</span>
          </div>
        </div>
        <p className="driver">
          Driver {BUS.driver}
          {bus?.accuracy != null && <span>GPS within {Math.round(bus.accuracy)} m</span>}
        </p>
        <div className="actions">
          <a href={`tel:${BUS.phone}`} className="btn ghost">Call driver</a>
          <button className="btn primary" onClick={() => setScreen("journey")}>View journey</button>
        </div>
      </section>
    </div>
  );
}

export default PassengerPage;