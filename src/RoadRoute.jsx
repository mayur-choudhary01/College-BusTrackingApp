import { useEffect, useState } from 'react';
import { Polyline } from 'react-leaflet';
import SmoothMovePrac from './component/SmoothMovePrac';


const RoadRoute = ({customIcon}) => {

const [roadCoordinates,setRoadCoordinates] = useState([]);

    useEffect(()=>{

        async function fetchRoute(){

            const url="https://router.project-osrm.org/route/v1/driving/75.8577,22.7196;75.86855,22.75728?overview=full&geometries=geojson";

            const response = await fetch(url);
            const data  = await response.json();

            const coordinates = data.routes[0].geometry.coordinates;

            const formattedCoordinate = coordinates.map(
                ([lng,lat])=>[lat,lng]
            )
            
              setRoadCoordinates(formattedCoordinate);
              
        }
                
        fetchRoute();   

    },[])
  return (
    <div>
         <SmoothMovePrac customIcon={customIcon} roadCoordinates={roadCoordinates} />
        <Polyline 
            positions={roadCoordinates}
                pathOptions={{
                  color: 'blue',
                  weight: 5
            }}
        />
        
    </div>
  )
}

export default RoadRoute
