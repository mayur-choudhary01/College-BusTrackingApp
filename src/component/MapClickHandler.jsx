import  { useState } from 'react'
import { useMapEvents } from 'react-leaflet'


const MapClickHandler = ({onlocationSelect ,zoomlevel,setzoomlevel}) => {
    useMapEvents({
        click(e){
       
           
            onlocationSelect([
             e.latlng.lat,
             e.latlng.lng])
        },
        zoomend(e){

             console.log(e.target.getZoom())

             setzoomlevel(e.target.getZoom());
             console.log(zoomlevel)
             
        },
//         moveend(e){
//             const bounds = e.target.getBounds();
//             console.log("north east",bounds.getNorthEast());
//             console.log("south west",bounds.getSouthWest())


//             const center = e.target.getCenter();

// console.log("Center Latitude:", center.lat);
// console.log("Center Longitude:", center.lng);
//         },

        // dragend(e){
        //     const center = e.target.getCenter();
        //     console.log("map Dragged")
        //     console.log("latitude",center.lat);
        //     console.log(" longitude",center.lng)
        // }

      });
  return null
}

export default MapClickHandler
