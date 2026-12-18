import React from 'react'
import { useMap, Marker, Popup,Circle} from 'react-leaflet'

function LocationMarker({ locations }) {
  const map = useMap();

  return locations.map((position, index) => (
         <React.Fragment key={index}>
    <Marker
      key={index}
      position={position}
      eventHandlers={{
        click: () => {
          map.flyTo(position, 13, {
            duration: 3
          })
        }
      }}
    >
      <Popup>
        Latitude: {position[0].toFixed(6)}
        <br />
        Longitude: {position[1].toFixed(6)}
      </Popup>
    </Marker>
     {/* circle onlocation */}
         <Circle
         center={position}
         radius={50}
         pathOptions={{color:"green",fillColor:"lightgreen",fillOpacity:0.3}}/>
         </React.Fragment>
  ))
}

export default LocationMarker
