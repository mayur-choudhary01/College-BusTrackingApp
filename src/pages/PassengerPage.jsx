import {useState,useEffect} from 'react';
import GpsPractise from '../component/GpsPractise';
import socket from '../socket';

function PassengerPage() {

    const [position,setPosition] = useState(null);
    useEffect(()=>{
        socket.on('bus-location',(data)=>{
            console.log('passanger received',data)
            setPosition([
                data.latitude,
                data.longitude
            ]);
        });

        return ()=>{
            socket.off('bus-location')
        }
    },[])
    return (
        <div>
             <h1>Passenger Live Bus Tracking</h1>
             {position ?(
                <GpsPractise position={position}/>
             ):(
                <p>waiting for GPS Location</p>
             )}

        </div>
    );
}

export default PassengerPage
