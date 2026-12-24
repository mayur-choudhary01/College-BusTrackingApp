import { useState, useEffect, useMemo } from "react";
import GpsPractise from "../component/GpsPractise";
import socket from "../socket";
import "./passengerPage.css";

// Sample data: baad mein backend se laana
const BUS = { route: "Route 12B", driver: "Rahul Kumar", phone: "+919876543210" };
const STOPS = ["Depot", "Vijay Nagar Square", "Campus Gate"];

function PassengerPage() {
  const [bus, setBus] = useState(null);
  const [position, setPosition] = useState([22.7196, 75.8577]);
  const [screen, setScreen] = useState("welcome"); // welcome | map | journey
  const [seenAt, setSeenAt] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [note, setNote] = useState("");

  useEffect(() => {
    const onLocation = (data) => {
      setBus(data);
      setPosition([data.latitude, data.longitude]);
      setSeenAt(Date.now());
    };
    socket.on("bus-location", onLocation);
    const timer = setInterval(() => setNow(Date.now()), 5000);
    return () => {
      socket.off("bus-location", onLocation);
      clearInterval(timer);
    };
  }, []);

  // Map sirf location badalne par re-render hoga (baar baar zoom reset nahi)
  const map = useMemo(() => <GpsPractise position={position} />, [position]);

  const live = seenAt && now - seenAt < 30000;
  const status = !seenAt ? "Waiting" : live ? "Live" : "Signal lost";
  const soon = () => setNote("Ye feature jald aa raha hai");

  const share = async () => {
    if (!bus) return setNote("Bus ki location abhi nahi mili");
    const url = `https://maps.google.com/?q=${bus.latitude},${bus.longitude}`;
    try {
      if (navigator.share) await navigator.share({ title: "RouteMitra", url });
      else {
        await navigator.clipboard.writeText(url);
        setNote("Location link copy ho gaya");
      }
    } catch {
      /* share cancel kiya */
    }
  };

  if (screen === "welcome") {
    return (
      <div className="rm welcome">
        <div>
          <svg width="160" height="130" viewBox="0 0 150 120" aria-hidden="true">
            <path d="M25 90C25 20 75 20 75 60S125 100 125 30" fill="none" stroke="#d9a62e" strokeWidth="7" strokeLinecap="round" strokeDasharray="2 14" />
            <circle cx="25" cy="90" r="16" fill="#d9a62e" />
            <circle cx="125" cy="30" r="16" fill="#fbf4e3" />
          </svg>
          <h1>Route<span>Mitra</span></h1>
          <p>Raaste ka saathi</p>
        </div>
        <button className="btn gold" onClick={() => setScreen("map")}>Chalo, shuru karein</button>
      </div>
    );
  }

  if (screen === "journey") {
    return (
      <div className="rm journey">
        <header>
          <button className="round" onClick={() => setScreen("map")} aria-label="Map par wapas">‹</button>
          <h2>{BUS.route} ke stops</h2>
        </header>
        <ol>{STOPS.map((s) => <li key={s}>{s}</li>)}</ol>
        <a className="btn sos" href="tel:112">Emergency call (112)</a>
      </div>
    );
  }

  return (
    <div className="rm">
      <div className="fullscreen-map">{map}</div>

      <div className="topbar">
        <button className="round" onClick={() => setScreen("welcome")} aria-label="Home">‹</button>
        <div className="route-chip">
          <b>{BUS.route}</b>
          <span className={live ? "on" : ""}>● {status}</span>
        </div>
      </div>

      <div className="side">
        <button className="round" onClick={() => setPosition((p) => [...p])} aria-label="Bus par wapas">◎</button>
        <button className="round" onClick={share} aria-label="Location share karein">↗</button>
        <a className="round red" href="tel:112" aria-label="SOS 112">SOS</a>
      </div>

      <section className="sheet">
        <div className="eta">
          <div>
            <strong>{live && bus.eta != null ? `${bus.eta} min` : "--"}</strong>
            <span>aapke stop tak</span>
          </div>
          <div className="right">
            {live && bus.stopsAway != null && <b>{bus.stopsAway} stop door</b>}
            <span>Driver {BUS.driver}</span>
          </div>
        </div>
        <button className="remind" onClick={soon}>🔔 5 min pehle batao</button>
        <div className="actions">
          <a className="btn" href={`tel:${BUS.phone}`}>Call</a>
          <button className="btn" onClick={() => setScreen("journey")}>Sabhi stops</button>
          <button className="btn" onClick={soon}>Aaj nahi aaunga</button>
        </div>
        <p className="note" aria-live="polite">{note}</p>
      </section>
    </div>
  );
}

export default PassengerPage;