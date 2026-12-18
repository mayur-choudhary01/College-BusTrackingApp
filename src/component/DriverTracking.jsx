
import { useState, useRef, useEffect } from 'react';

function DriverTracking({setPosition}) {

    const watchGps = useRef(null);

    const [position, setPosition] = useState(null);
    const [tracking, setTracking] = useState(false);
    const [error, setError] = useState('');

    function handleStart() {

        if (watchGps.current !== null) return;

        if (!navigator.geolocation) {
            setError('GPS is not supported');
            return;
        }

        setError('');

        watchGps.current = navigator.geolocation.watchPosition(

            (location) => {

                const lat = location.coords.latitude;
                const lng = location.coords.longitude;
                const accuracy = location.coords.accuracy;

                // Coordinates parent component ko bhejna
                setPosition([lat, lng]);
               console.log({
                    latitude: lat,
                    longitude: lng,
                    accuracy: accuracy
                });

            },

            (error) => {
                setError(error.message);
            },

            {
                enableHighAccuracy: true,
                maximumAge: 0,
                timeout: 15000
            }
        );

        setTracking(true);
    }

    function handleStop() {

        if (watchGps.current !== null) {
            navigator.geolocation.clearWatch(watchGps.current);
            watchGps.current = null;
        }

        setTracking(false);
    }

    useEffect(() => {
        return () => {
            if (watchGps.current !== null) {
                navigator.geolocation.clearWatch(watchGps.current);
            }
        };
    }, []);

    return (
        <div>
            <h2>Driver Tracking</h2>

            <p>
                Status: {tracking ? 'Tracking Active' : 'Stopped'}
            </p>

            <button onClick={handleStart}>
                Start Tracking
            </button>

            <button onClick={handleStop}>
                Stop Tracking
            </button>

            {position && (
                <div>
                    <h3>Current Location</h3>

                    <p>Latitude: {position.latitude}</p>
                    <p>Longitude: {position.longitude}</p>
                    <p>Accuracy: {position.accuracy} meters</p>
                    <p>Updated: {position.timestamp}</p>
                </div>
            )}

            {error && <p>{error}</p>}
        </div>
    );
}

export default DriverTracking;
