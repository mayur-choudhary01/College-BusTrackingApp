import React, { useState,useEffect } from 'react'
import { Marker, Popup,useMap,Polyline,Circle, CircleMarker } from 'react-leaflet';


const busRoute = [
  [22.7196, 75.8577],
  [22.7200, 75.8580],
  [22.7205, 75.8585],
  [22.7210, 75.8590],
  [22.7215, 75.8595]
];

// - L.latLng(start) — starting coordinate ko Leaflet LatLng object banata hai.
// - L.latLng(end) — destination coordinate ko LatLng object banata hai.
// - distanceTo() — dono coordinates ke beech straight-line distance metres mein deta hai.
function handleDistanceTime(){
const start = [22.7196, 75.8577];
const end = [22.7200, 75.8580];

const distance = L.latLng(start).distanceTo(L.latLng(end));
console.log("Distance:", distance, "meters");

const time = 10 //merter per second
const travelTime = distance / time;

// consver time to milliseconds
const duration = travelTime * 1000; // milliseconds

console.log("Duration:", duration); 

}


// interpolation marker movement formula
function getIntermediatePosition(start,end,progress) {
    const lat = start[0] + (end[0] - start[0]) * progress;
    const lng = start[1] + (end[1] - start[1]) * progress;
    console.log([lat,lng])
    return [
    Number(lat.toFixed(6)),
    Number(lng.toFixed(6))
];
}

const MovingBus = ({customIcon ,isTracking,setIsTracking}) => {
    // const [position,setposition] = useState(busRoute[0]);
    const[index,setIndex] = useState(0);


      const handleMove=()=>{

        // . Last coordinate ke baad bus wapas first coordinate par aa jayegi
        // setIndex((prev)=>(prev+1)%busRoute.length)
        
        // Ye circular movement karega.
        //  Hamare current task mein bus ko last coordinate par rukna hai.
        setIndex((prev)=>{
            return Math.min(prev + 1, busRoute.length - 1);
        })
    }
    useEffect(()=>{
       const  timer = setInterval(()=>{

        // auto Tracking startstop
        if (!isTracking) return;

        if (index >= busRoute.length - 1) {
            setIsTracking(false);
            return;
        }

    // auto Tracking movement
        setIndex((prev)=>{
             if(prev>=busRoute.length-1){
            clearInterval(timer);
            return 
         }   
         return prev+1
        
        })
        },1000)

        // clear intervel
         return () => {
        clearInterval(timer);
    };
    },[index, isTracking, setIsTracking])

//         console.log("Index:", index);
// console.log("Current Position:", busRoute[index]);
// console.log("Route Length:", busRoute.length);
  return (
    <div>
        

        <Polyline positions={busRoute}
        pathOptions={{color:"red",weight:4}}/>

       { <Marker position={busRoute[index]}
              icon={customIcon}
         >
                {/* popup */}
                <Popup>
                    BusStop {index +1}    
                    <br/> 
                         {/* Lat: {busRoute[index][0]}
                         <br/>
                        Lng: {busRoute[index][1]} */}
                </Popup>
              </Marker>}

       <div style={{ position: 'absolute', top: 40, right: 40, zIndex: 1000 ,gap:30,margin:4}}>
        
        <button onClick={handleMove} disabled={index ===busRoute.length-1}style={{ padding: '8px 14px',
        cursor: index ===busRoute.length-1?'not Allowed':'pointer'}}
    >{index === busRoute.length - 1 ? "Bus Reached" : "Move Bus"}</button>


        <button onClick={()=>setIsTracking(true)}>Start</button>
        <button onClick={()=>setIsTracking(false)}>Stop</button>
  
      </div>      
    </div>
  )
}

export default MovingBus
