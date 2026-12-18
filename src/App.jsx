import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer,Marker, Popup,useMap,Polyline,Circle, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import { useState,useEffect } from 'react';
import './App.css'
import GetCurrentLocation from './component/GetCurrentLocation'
import WatchLocation from './component/WatchLocation'
import FitAllCities from './component/FitAllCities';
import MapClickHandler from './component/MapClickHandler';
import LocationMarker from './component/LocationMarker';
import InvalidateMapSize from './component/InvalidateMapSize';
import MovingBus from './component/MovingBus';
import FollowBus from './component/FollowBus';
import SmoothMovingBus from './component/SmoothMovingBus';
import SmoothMovePrac from './component/SmoothMovePrac';
import RoadRoute from './RoadRoute';
import GpsPractise from './component/GpsPractise';


 

// change map view 
function ChangeMApview({position}){
  const map  = useMap();
  useEffect(()=>{
    map.setView(position,13, {
      duration: 3
    })
    
  },[position,map])
  return null;
}

// route Position array
const routePosition =[
   [22.7196, 75.8577], // Indore
  [23.1765, 75.7885], // Ujjain
  [23.2599, 77.4126],  // Bhopal
  [22.75728,75.86855]  // Home
]

// cities array
const cities = [
  { id: 1, name: "Indore", position: [22.7196, 75.8577], radius:10,color:"red"},
  { id: 2, name: "Bhopal", position: [23.2599, 77.4126], radius:15 ,color:"green"},
  { id: 3, name: "Ujjain", position: [23.1765, 75.7885], radius:20 , color:"blue"},
  //  {
  //   position: [22.7482,75.9129]
  // },
  // {
  //   position:[22.751092,75.895489]
  // }
];

//  function  
function App() {

  // useState position
const [position,setposition] = useState([
  22.7196,
  75.8577
]);
  // useState circle
// 
const [circleposition ,setCirclePosition] = useState(
   [22.7196, 75.8577] // Indore
)

//  Normal Map aur Satellite Map
const [maptype,setMap] = useState('normal');

//  useState Radius
const [radius,setradius] = useState(500)

// zoomend state counter
const [zoomlevel ,setzoomlevel] = useState(7);


//  Show / Hide Map useState
const [showMap,setShowMap]=useState(true);
// custom icon
  const customIcon = L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
    iconSize:[35,35],
    iconAnchor: [17, 35],
    popupAnchor: [0, -35]
  })

  // onLocation
  const [onLocation,setlocation] = useState([]);

  //  handle on location function
  function handleOnLocation(newposition){

    setlocation((prev)=>
     [ ...prev,
      newposition
     ]
    )
  }
  
  // moving bus
  const [isTracking, setIsTracking] = useState(false);

  return (
    // <GetCurrentLocation/>
    // <WatchLocation/>
 <div>
  <button  onClick={()=>setShowMap(!showMap)}
    style={{
        position: "absolute",
        
      }}>toggle map</button>
   
  {/* main map container */}

  {showMap && (
  <MapContainer 
   center={[22.7196, 75.8577]}
   zoom={7}
   style={{height:"500px",width:"100%",marginTop:"40px",borderRadius:"40px",border:"4px solid gray"}}>


    {/* tile layer */}
    <TileLayer 
      attribution={  maptype === 'normal' ?'&copy; OpenStreetMap contributors':'Tiles &copy; Esri'

      }
      url={maptype === "normal"
      ? "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      :  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
    }  
    />
  <RoadRoute  customIcon={customIcon}/>
  <FitAllCities cities={cities} />
  <MapClickHandler onlocationSelect={handleOnLocation} zoomlevel={zoomlevel} setzoomlevel={setzoomlevel}/>
    <LocationMarker locations={onLocation}/>
    <InvalidateMapSize showMap={showMap} setShowMap={setShowMap} />
    {/* <SmoothMovingBus customIcon={customIcon}/> */}
   
    

    {/* marker using  .map property  */}
      {cities.map((city)=>(
        <Marker position={city.position}
              icon={customIcon}
              key={city.id}
        >
                {/* popup */}
                <Popup>{city.name}</Popup>
              </Marker>
      ))}

      

     {/* polyline */}

     {/* <Polyline
     positions={routePosition}
     pathOptions={{color:"red",weight:4}} /> */}

     {/* circle */}
     <Circle 
     center={circleposition}
     radius={radius}
     pathOptions={{color:"blue",fillColor:"skyblue",fillOpacity:0.3}}/>

     {/* Circle marker */}

    {cities.map((city)=>(
       <CircleMarker 
       key={city.id}
     center={city.position}
     radius={city.radius}
     pathOptions={{color:city.color,fillColor:"orange",fillOpacity:0.7}}>
      <Popup>{city.name}</Popup>
     </CircleMarker>
     
    ))}
     
              {/* 
              <Marker position={[22.75728,75.86855]}>
              <Popup>Mayur Home!</Popup>
              </Marker> */}

  <ChangeMApview position={position}/>
  {/* <MovingBus customIcon={customIcon} isTracking={isTracking} setIsTracking={setIsTracking}/> */}
  {/* <FollowBus
                position={position}
                isTracking={is}
            /> */}
   </MapContainer>
  )}
   <br/>
   <button onClick={()=>setposition([22.7196, 75.8577])}>indore</button>
  
   <button onClick={()=>setposition([23.2599, 77.4126])}>bhopal</button>
      <button onClick={()=>setposition([22.75728,75.86855])}>Home</button>


      <button onClick={()=>setCirclePosition([22.75728,75.86855])}
        style={{
        position: "absolute",
        top: "80px",
        right: "20px",
        zIndex: 1000
      }}
      > Home Circle</button>

      <button onClick={() => setCirclePosition([22.7196, 75.8577])}
        style={{
        position: "absolute",
        top: "80px",
        right: "120px",
        zIndex: 1000
      }}
      >Indore Circle</button>

      <button onClick={() => setCirclePosition([23.2599, 77.4126])}
        style={{
        position: "absolute",
        top: "70px",
        right: "160px",
        zIndex: 1000
      }}
      >Bhopal Circle </button>

<button onClick={() =>setradius(1000) }
  style={{
        // position: "absolute",
        top: "80px",
        right: "20px",
        zIndex: 1000
      }}
      >Large circle</button>

<button onClick={() =>setradius(500) }
  style={{
        // position: "absolute",
        top: "80px",
        right: "20px",
        zIndex: 1000
      }}
      >Medium circle</button>

<button onClick={() => setradius(200)}>Small circle</button>

      <button onClick={() =>setMap("normal") }>Normal map </button>
<button onClick={() => setMap("satellite")}>satalilte map</button>
<GpsPractise/>


      

 </div>
   
 
    
    
  )
}

export default App
                // satelite mode map      // url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
