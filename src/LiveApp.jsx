import { useState, useEffect } from "react";
import DriverTracking from "./component/DriverTracking";
import GpsPractise from "./component/GpsPractise";
import socket from "./socket";

function LiveApp() {
  const [position, setPosition] = useState(null);
  useEffect(() => {
    socket.on("connect", () => {
      console.log("connected to backend", socket.id);

    
    });
    socket.on("disconnect", () => {
      console.log("Disconnected from backend");
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
    };
  }, []);

  return (
    <div>
      <h1>College Bus Tracking System</h1>

      {/* <GpsPractise /> */}
      <DriverTracking setPosition={setPosition} />
      <GpsPractise position={position} />
    </div>
  );
}

export default LiveApp;
