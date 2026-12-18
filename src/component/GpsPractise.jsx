import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    useMap
} from 'react-leaflet';

import 'leaflet/dist/leaflet.css';

// Map ko received GPS position ke according move karna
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

const GpsPractise = ({ position }) => {

    return (
        <div>

            <h3>Driver Current Location</h3>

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
                            Driver Current Location
                        </Popup>
                    </Marker>
                )}

            </MapContainer>

        </div>
    );
};

export default GpsPractise;
