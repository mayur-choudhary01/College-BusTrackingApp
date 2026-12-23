
import { useState, useEffect } from 'react';
import GpsPractise from '../component/GpsPractise';
import socket from '../socket';

function PassengerPage() {
    const [busLocation, setBusLocation] = useState(null);
    const [position, setPosition] = useState(null);

    useEffect(() => {
        const handleConnect = () => {
            console.log("Passenger connected:", socket.id);
        };

        const handleConnectError = (error) => {
            console.log("Socket error:", error.message);
        };

        const handleBusLocation = (data) => {
            console.log("Passenger received:", data);

            setPosition([
                data.latitude,
                data.longitude
            ]);

            setBusLocation(data);
        };

        socket.on("connect", handleConnect);
        socket.on("connect_error", handleConnectError);
        socket.on("bus-location", handleBusLocation);

        return () => {
            socket.off("connect", handleConnect);
            socket.off("connect_error", handleConnectError);
            socket.off("bus-location", handleBusLocation);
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

export default PassengerPage;
