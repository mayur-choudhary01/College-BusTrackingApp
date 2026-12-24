import { useEffect, useState } from 'react';
import { Marker, Popup, } from 'react-leaflet';


function SmoothMarker({position}){
    const [markerPosition,setMarkerPosition] = useState(position);


        useEffect(()=>{
            if(!position) return;

            const start = markerPosition;
            const end = position;
            const steps = 50;
            let currentStep = 0;

            const interval = setInterval(()=>{
                currentStep++;
                    const progress = currentStep / steps;
                    const latitude =
                        start[0] + (end[0] - start[0]) * progress;

                    const longitude =
                    start[1] + (end[1] - start[1]) * progress;

                    setMarkerPosition([latitude, longitude]);
                    if (currentStep >= steps) {
                        clearInterval(interval);
                    }
         },20);
        return ()=> clearInterval(interval);
        },[position])




    return (
        <div>
   <Marker position={markerPosition}>
            <Popup>
                Bus Current Location
            </Popup>
        </Marker>


        </div>
    );
}
export default SmoothMarker