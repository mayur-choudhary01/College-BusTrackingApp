
import React, { useState, useEffect } from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

function getIntermediatePosition(start, end, progress) {
    const lat = start[0] + (end[0] - start[0]) * progress;
    const lng = start[1] + (end[1] - start[1]) * progress;

    return [lat, lng];
}

const SmoothMovingBus = ({ customIcon }) => {

    const start = [22.7196, 75.8577];
    const end = [22.75728,75.86855];
// Distance calculate (meters)
    const distance = L.latLng(start).distanceTo(L.latLng(end));

    // Bus speed
    const speed = 50; // meters per second

    // Travel time
    const travelTime = distance / speed;    

    // Convert seconds to milliseconds
    const duration = travelTime * 1000;

    const [busPosition, setBusPosition] = useState(start);
    const [isMoving, setIsMoving] = useState(false);
    const [runAnimation, setRunAnimation] = useState(false);

    useEffect(() => {
        if (!runAnimation) return;

        const startTime = performance.now();
        let animationId;

        function animate(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            const newPosition = getIntermediatePosition(
                start,
                end,
                progress
            );

            setBusPosition(newPosition);

            if (progress < 1) {
                animationId = requestAnimationFrame(animate);
            } else {
                setIsMoving(false);
                setRunAnimation(false);
            }
        }

        setIsMoving(true);
        animationId = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationId);

    }, [runAnimation]);

    function handleStart() {
        if (isMoving) return;

        setBusPosition(start);
        setRunAnimation(true);
    }

    function handleReset() {
        setRunAnimation(false);
        setIsMoving(false);
        setBusPosition(start);
    }

    return (
        <>
            <Marker position={busPosition} icon={customIcon}>
                <Popup>College Bus</Popup>
            </Marker>

            <div style={{
                position: 'absolute',
                top: 70,
                right: 40,
                zIndex: 1000
            }}>
                <button onClick={handleStart} disabled={isMoving}>
                    Start Bus
                </button>

                <button onClick={handleReset}>
                    Reset
                </button>
            </div>
        </>
    );
};

export default SmoothMovingBus;
