import {useRef, useEffect,useState} from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Map } from 'leaflet';
 import { useMap } from 'react-leaflet';    
const GpsPractise = () => {
    const watchGps = useRef(null);
        const intervalRef = useRef(null);
 
    const [position, setBusPosition] = useState(null)

    function handleStartGps(){

        if(watchGps.current!==null) return
        watchGps.current = navigator.geolocation.watchPosition(

             (position)=>{
                 let  lat = position.coords.latitude;
                let lng = position.coords.longitude;      
        
                setBusPosition([lat,lng])
                    let accuracy = position.coords.accuracy;

                  console.log({
        latitude: lat,
        longitude: lng,
        accuracy: accuracy,
        time: new Date().toLocaleTimeString()
    });
                
               
            },

        
               
            (error)=>{
                 console.log(error.message);
            },
            {
            enableHighAccuracy:true,
            maximumAge:0,
            timeout:10000
            },
        

    )
    
  
    
}
useEffect(()=>{
    return ()=>{
        if(watchGps.current!==null){
            navigator.geolocation.clearWatch(watchGps.current);
            watchGps.current = null;
                            
        }
        if(intervalRef.current !==null){
            clearInterval(intervalRef.current)
            intervalRef.current =null;
        }
    }
    },[])
    function handleStopGPS(){
        if (watchGps.current !== null) {
            navigator.geolocation.clearWatch(watchGps.current);
            watchGps.current = null;
             console.log("stop gps")
        }
        if(intervalRef.current!==null){
             clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        }
   

function UpdateMap({ position }) {
    const map = useMap();

    useEffect(() => {
        if (!position) return;

        map.flyTo(position, 16, {
            duration: 1
        });

    }, [position, map]);

    return null;
}
      
    return (
    <div>

        <h3>My GPS Location</h3>

        <button onClick={handleStartGps}>Start</button>
        <button onClick={handleStopGPS}>Stop</button>

        <MapContainer
            center={[22.7196, 75.8577]}
            zoom={13}
            style={{ height: '500px', width: '100%' }}
        >

            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <UpdateMap position={position} />

            {position && (
                <Marker position={position}>
                    <Popup>
                        My Current GPS Location
                    </Popup>
                </Marker>
            )}

        </MapContainer>

    </div>
  )
}

export default GpsPractise
