
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { bus205Stops } from "../data/bus205Stops";
import "./SetupPage.css";
localStorage.setItem("studentSetup", JSON.stringify(studentSetup));

navigate("/passenger?tracking=true");
function SetupPage() {
  const navigate = useNavigate();

  const [selectedRoute, setSelectedRoute] = useState("205");
  const [selectedStop, setSelectedStop] = useState("");

  const handleSave = () => {
    if (!selectedRoute || !selectedStop) {
      alert("Please select your route and boarding stop.");
      return;
    }

    const studentSetup = {
      routeId: selectedRoute,
      routeName: "Route 12B",
      busId: 101,
      boardingStop: selectedStop,
    };

    localStorage.setItem(
      "studentSetup",
      JSON.stringify(studentSetup)
    );

    navigate("/passenger?tracking=true");
  };

  return (
    <div className="setup-page">
      <div className="setup-card">
        <div className="setup-brand">RouteMitra</div>

        <h1>Setup Your Bus</h1>
        <p className="setup-subtitle">Quick 2-step setup</p>

        <div className="setup-field">
          <label>Select Bus / Route</label>

          <select
            value={selectedRoute}
            onChange={(e) => {
              setSelectedRoute(e.target.value);
              setSelectedStop("");
            }}
          >
            <option value="205">Route 12B</option>
          </select>
        </div>

        <div className="setup-field">
          <label>Select Stop</label>

          <select
            value={selectedStop}
            onChange={(e) => setSelectedStop(e.target.value)}
          >
            <option value="">Choose your boarding stop</option>

            {bus205Stops.map((stop) => (
              <option key={stop.name} value={stop.name}>
                {stop.name}
              </option>
            ))}
          </select>
        </div>

        <button
          className="setup-save-btn"
          onClick={handleSave}
        >
          SAVE & TRACK
        </button>
      </div>
    </div>
  );
}

export default SetupPage;
