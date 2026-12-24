import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import SmoothMarker from './SmoothMarker';
import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});
import {
    MapContainer,
    TileLayer,
} from 'react-leaflet';

import 'leaflet/dist/leaflet.css';

// Map ko received GPS position ke according move karna


const GpsPractise = ({ position }) => {

    
         // change map view
      function ChangeMApview() {
        const map = useMap();
        useEffect(() => {
          map.setView(position, 13, {
            duration: 3,
          });
        }, [position, map]);
        return null;
      }
    return (
        <div>

            <h3>Driver Current Location</h3>

            <MapContainer
                center={[22.7196, 75.8577]}
                zoom={13}
                style={{ height: '500px',
                         width: '100%',
                         borderRadius:'30px',
                        border:'2px solid white'}}
            >

                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                

                {position && (
                   <SmoothMarker position={position}/>
                )}
<ChangeMApview/>
            </MapContainer>

        </div>
    );
};

export default GpsPractise;
