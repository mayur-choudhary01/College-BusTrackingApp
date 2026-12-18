import { useState } from "react";
function LiveApp() {
  const [position,setposition] = useState(null);
  return (
    <div>
      <h1>College Bus Tracking System</h1>

      {/* <GpsPractise /> */}
      <DriverTracking setposition={setposition}/>
      <GpsPractise position={position}/>
    </div>
  );
}

export default LiveApp;
