import {useState,useEffect} from 'react';
import GpsPractise from '../component/GpsPractise';
import socket from '../socket';

function PassengerPage() {
const [busLocation, setBusLocation] = useState(null);
    const [position,setPosition] = useState(null);
   useEffect(() => {
    socket.on("connect", () => {
        console.log("Passenger connected:", socket.id);
    });

    socket.on("connect_error", (error) => {
        console.log("Socket error:", error.message);
    });
socket.on("bus-location", (data) => {
    console.log("Passenger received:", data);
    setPosition([data.latitude, data.longitude]);
    setBusLocation(data);
});
    socket.on("bus-location", (data) => {
        console.log("Passenger received:", data);

        setPosition([
            data.latitude,
            data.longitude
        ]);

        setBusLocation(data);
    });

    return () => {
        socket.off("connect");
        socket.off("connect_error");
        socket.off("bus-location");
    };
}, []);
    return (
        <div>
             <h1>Passenger Live Bus Tracking</h1>
            {position ? (
                <>
                    <GpsPractise position={position} />

                    <p>Latitude: {busLocation.latitude}</p>
                    <p>Longitude: {busLocation.longitude}</p>
                </>
            ) : (
                <p>Waiting for GPS Location</p>
            )}

        </div>
    );
}

export default PassengerPage
