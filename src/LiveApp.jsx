import { useState } from 'react';
import DriverTracking from './component/DriverTracking';
import GpsPractise from './component/GpsPractise';

function LiveApp() {
  const [position,setPosition] = useState(null);
  return (
    <div>
      <h1>College Bus Tracking System</h1>

      {/* <GpsPractise /> */}
      <DriverTracking setposition={setPosition}/>
      <GpsPractise position={position}/>
    </div>
  );
}

export default LiveApp;
